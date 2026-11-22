# 12 · Importação dos sistemas antigos (SAGA, Poshboard)

| | |
|---|---|
| **Item de origem** | A-30 (importadores dos sistemas antigos, hoje congelados no Percurso) 🔧 |
| **Ajuste obrigatório** | Seguir o processo de migração do dev-inicial (inventário, ID legado, staging, conflitos lado a lado, aprovação da secretaria). A fonte prioritária de vínculo continua sendo o GURI. **Não** converter "prazo final antigo" em prorrogação (conflito C-04) |
| **Base no dev-inicial** | 14 (migração), RF-011, ADR-005, ENT-002, ENT-011, RN-006, CA-011, 16 (dados sintéticos até aprovação) |
| **Percurso** | HP §9 (Congelado: importadores SAGA e Poshboard) |
| **Depende de** | 03 (catálogos), 05 (orientação principal), 10 (auditoria com `origin: 'import'`) |
| **Arquivos afetados** | `js/imports.js`, um arquivo novo `js/import-maps.js`, `Store.gs`/`Code.gs` (operação de promoção), `js/app.js`, `tests/imports.test.cjs`, `tests/legacy-import.test.cjs` (novo) |

## 1. Situação na v0.1
`js/imports.js` faz o staging de CSV para `students` (extrato de conferência) e `credits`:
- valida os cabeçalhos contra uma lista fechada;
- aceita decimal brasileiro;
- identifica duplicatas dentro do arquivo;
- preserva a versão do vínculo que será atualizado.

Não existe importação de SAGA ou Poshboard, nem fila de conflitos.

## 2. Premissa
Os layouts dos extratos SAGA e Poshboard **ainda não foram fornecidos**. Por isso, o importador funciona com
**mapas declarativos** (`js/import-maps.js`), um por fonte e entidade. Cada mapa diz qual coluna de origem vai para
qual campo de destino e qual transformação aplicar. Quando os layouts reais chegarem, só o mapa muda, e os testes
desta spec continuam valendo com mapas sintéticos.

## 3. Regras de negócio

- **RN2-12.1 · Ambiente.** A importação legada só é habilitada com a propriedade `PPGES_ALLOW_LEGACY_IMPORT=true`.
  O padrão é `false`, e o recomendado é ligar só em homologação. Desligada, as operações respondem `FORBIDDEN`
  "Importação legada desabilitada neste ambiente."
- **RN2-12.2 · Quem.**
  - `secretaria` e `coordenacao` carregam o arquivo e veem o staging.
  - **Só `secretaria` promove** os dados (14: "aprovação da secretaria precede a promoção de dados oficiais").
- **RN2-12.3 · Entidades cobertas:** `students` (discentes), `faculty` (docentes), `researchLines`, `courses`,
  `venues` e `productions`. Plano, qualificação, defesa e desligamento antigos entram **só como observação
  histórica** (`legacyNotes` no vínculo), sem criar eventos nem mudar a situação, porque esses fatos exigem ato
  (conflitos C-06, C-08 e C-13).
- **RN2-12.4 · Identidade de origem.** Cada linha em staging tem `source` (`SAGA` ou `Poshboard`), `legacyId`,
  `fileHash` e `rowNumber`. A chave de idempotência é `source + entidade + legacyId`. Reimportar a mesma chave com o
  mesmo conteúdo não cria nada; com conteúdo diferente, gera um conflito (RN2-12.6).
- **RN2-12.5 · Casamento com registros existentes:**
  - discente, por `registration`;
  - docente, por `email`;
  - linha, por nome normalizado (RN2-03.4);
  - disciplina, por `code` + `curriculumVersion`;
  - veículo, por ISSN normalizado;
  - produção, por identificador canônico (`productionIdentifier`, DOI sem prefixo).

  Cada linha vira uma ação: **criar** (sem par), **igual** (par idêntico nos campos mapeados) ou **conflito** (par
  com diferença).
- **RN2-12.6 · Conflitos lado a lado.**
  - Um conflito mostra, campo a campo, o valor atual e o valor de origem.
  - A secretaria escolhe por campo entre "manter o atual" e "usar a origem". **O padrão é manter o atual.**
  - Campos protegidos **nunca** são sobrescritos pela importação: `status`, `officialRef`, `dueDate`, `dueDateRef`,
    `advisorId`, `userId` e, em produções, o estado `Confirmada`.
- **RN2-12.7 · O que a promoção cria:**
  - discentes novos com `status: 'Em matrícula'`, `officialRef` vazio e `origin: 'legado:<fonte>'`. O dossiê mostra
    a pendência `SITUACAO_SEM_COMPROVANTE` até a conciliação com o GURI;
  - `legacyDueDate` (campo informativo novo) com o prazo final do sistema antigo. **Não** preenche `dueDate` nem cria
    prorrogação. O dossiê mostra "Prazo no sistema antigo: dd/mm/aaaa (a conciliar)";
  - orientador indicado no legado: gravado em `legacyAdvisorName`, sem `advisorId`. A designação exige ato (spec 05);
  - produções novas no estado `Em verificação`, nunca `Confirmada`, com a classificação antiga guardada no veículo
    como item do ciclo correspondente (por exemplo, `2017–2020`, fonte "Legado <fonte>");
  - docentes novos como `Em análise`, sem categoria, quando a origem não tiver ato.
- **RN2-12.8 · Lote e auditoria.**
  - A promoção grava em lotes de até 200 registros por `batchUpdate`, cada lote atômico e com `requestId` próprio
    derivado (`<operação>:<lote>`), para poder ser retomada.
  - Cada registro criado ou alterado recebe auditoria com `origin: 'import'`, `source` e `legacyId`.
  - Um relatório final mostra criados, iguais, conflitos resolvidos, conflitos pendentes e linhas rejeitadas, com o
    motivo de cada rejeição.
- **RN2-12.9 · Dados reais.** Até Q-009 ser decidida, só se importam arquivos sintéticos ou anonimizados. A tela de
  envio exige marcar "Confirmo que o arquivo é de homologação e não contém dados pessoais reais sem autorização."

## 4. Requisitos

- **RQ-12.1** `js/import-maps.js` com o formato de mapa `{ source, entity, columns: { origem: destino },
  transforms: { campo: 'data-br' | 'issn' | 'doi' | 'trim' | 'upper' | 'decimal-br' }, mandatory: [...] }` e mapas
  **sintéticos** de exemplo para SAGA e Poshboard (discentes e produções).
- **RQ-12.2** Estender `PPImports.stage` com a função `stageLegacy(map, csv, records, user)`, que devolve linhas com
  ação (`criar`, `igual`, `conflito`, `rejeitada`), diferenças por campo e motivo de rejeição. É **pura**, sem efeito.
- **RQ-12.3** Operação de serviço `import.promote` (só secretaria, com o ambiente habilitado), que recebe as linhas
  do staging e as escolhas por campo e aplica RN2-12.6 a RN2-12.8, revalidando tudo no backend: o staging do cliente
  nunca é confiável.
- **RQ-12.4** Tela "Importação legada" (grupo SISTEMA):
  1. escolher a fonte e a entidade;
  2. enviar o arquivo e marcar a confirmação de RN2-12.9;
  3. ver o staging com abas por ação;
  4. resolver conflitos por campo;
  5. promover;
  6. ver o relatório final.
- **RQ-12.5** A importação existente (extrato GURI de discentes e de créditos) continua igual, e os testes atuais
  continuam passando.

## 5. Casos de teste (`tests/legacy-import.test.cjs` e `tests/backend.test.cjs`)

| ID | Cenário | Esperado | RQ/RN |
|---|---|---|---|
| CT-12.1 | `PPGES_ALLOW_LEGACY_IMPORT` ausente | `import.promote` responde `FORBIDDEN` | RN2-12.1 |
| CT-12.2 | Coordenação promove | `FORBIDDEN`; a secretaria consegue | RN2-12.2 |
| CT-12.3 | CSV com coluna fora do mapa ou sem coluna obrigatória | Staging rejeitado, com a coluna indicada | RQ-12.2 |
| CT-12.4 | Discente novo do SAGA | Ação `criar`; na promoção, `status: 'Em matrícula'`, sem `officialRef`, com `origin: 'legado:SAGA'` | RN2-12.5, 12.7 |
| CT-12.5 | Prazo final antigo `31/08/2026` | `legacyDueDate: '2026-08-31'`; `dueDate` vazio; nenhuma solicitação PROC-016 criada | RN2-12.7 |
| CT-12.6 | Orientador antigo | `legacyAdvisorName` preenchido; sem `advisorId`; sem orientação principal | RN2-12.7 |
| CT-12.7 | Matrícula existente com nome diferente | Ação `conflito` com `name` atual × origem; o padrão mantém o atual | RN2-12.6 |
| CT-12.8 | Conflito em `status` ou `advisorId` | O campo não é oferecido para sobrescrita | RN2-12.6 |
| CT-12.9 | Mesmo arquivo reimportado depois da promoção | Todas as linhas `igual`; nada criado | RN2-12.4 |
| CT-12.10 | Produção com DOI `https://doi.org/10.1/ABC` e existente `10.1/abc` | Casam (`igual` ou `conflito`), sem duplicar | RN2-12.5 |
| CT-12.11 | Produção nova | Estado `Em verificação`; classificação antiga registrada no veículo para o ciclo `2017–2020` | RN2-12.7 |
| CT-12.12 | 450 linhas promovidas | 3 lotes; falha simulada no lote 2 grava só o lote 1; repetir retoma sem duplicar | RN2-12.8 |
| CT-12.13 | Auditoria da promoção | Cada registro com `origin: 'import'`, `source` e `legacyId` | RN2-12.8 |
| CT-12.14 | Staging adulterado no cliente (ação `criar` para matrícula existente) | O backend recalcula e trata como conflito | RQ-12.3 |
| CT-12.15 | Promoção sem marcar a confirmação de dados | `INVALID` | RN2-12.9 |
| CT-12.16 | Plano, qualificação ou defesa no legado | Gravados só em `legacyNotes`; nenhum evento nem plano criado | RN2-12.3 |
| CT-12.17 | Testes de `imports.test.cjs` da v0.1 | Continuam passando | RQ-12.5 |
