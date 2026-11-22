# 03 · Catálogos: disciplinas, linhas de pesquisa e veículos

| | |
|---|---|
| **Itens de origem** | A-17 (catálogo de disciplinas) 🔧 · A-18 (linhas de pesquisa) ✅ · A-19 (veículos com ISSN e classificação) 🔧 · A-20 (item em uso não é removido) ✅ |
| **Base no dev-inicial** | ENT-004 (versão, código oficial, grupo, vigência), ENT-011 (classificação com fonte, data e ciclo), RN-003 (rubricas), 12 (estratos da ficha 2025–2028), ADR-004, Q-003, Q-008 |
| **Percurso** | HP §3 (Disciplina, Linha, Veículo), §4.15 |
| **Depende de** | 00 |
| **Arquivos afetados** | `js/domain.js`/`Domain.gs` (coleções novas), `Store.gs` (criação de abas via `collectionNames_`), `js/ui.js` (esquemas e página), `js/data.js` (exemplos), `tests/catalogs.test.cjs` (novo) |

## 1. Situação na v0.1
Não existem catálogos. `students.line` e `faculty.line` são texto livre. `productions.vehicle` e
`productions.classification` são texto livre; `classificationSource` existe, mas sem regra.

## 2. Modelo de dados (coleções novas no domínio)

Cada coleção nova segue o padrão de `definitions`: estados, campos e obrigatórios. Ela ganha automaticamente uma aba
no Sheets em `initializeProject_`, com o cabeçalho `RECORD_HEADER_`.

### `courses`: disciplinas
- **Estados:** `Ativa`, `Inativa`.
- **Campos:**
  - `code` (texto, código oficial do GURI);
  - `name` (texto);
  - `credits` (número, padrão 4);
  - `group` (rubrica: `Grupo I`, `Grupo II`, `Estágio de docência`, `Seminário`, `Complementar`);
  - `mandatory` (`Sim`/`Não`);
  - `curriculumVersion` (texto, por exemplo `v4`);
  - `effectiveFrom`, `effectiveUntil` (datas);
  - `officialRef` (ato/ementa);
  - `duplicateCodeNote` (texto longo).
- **Obrigatórios:** `code`, `name`, `credits`, `group`, `curriculumVersion`.

### `researchLines`: linhas de pesquisa
- **Estados:** `Ativa`, `Inativa`.
- **Campos:** `name`, `description` (longo), `officialRef`.
- **Obrigatório:** `name`.

### `venues`: veículos
- **Estados:** `Ativo`, `Inativo`.
- **Campos:**
  - `name`;
  - `kind` (`Periódico`, `Evento`, `Editora`);
  - `issns` (lista);
  - `classifications` (lista estruturada, novo tipo de campo `classifications`);
  - `notes` (longo).
- **Obrigatórios:** `name`, `kind`.
- **Cada item de `classifications`:** `{ cycle, stratum, source, sourceDate }`, todos obrigatórios. `sourceDate` é
  uma data ISO.

### Referências nos cadastros existentes
- `students.lineId` e `faculty.lineId` (texto) passam a referenciar `researchLines`. O campo `line` antigo continua
  só para leitura e exibição de registros sem `lineId`.
- `productions.venueId` (opcional) passa a referenciar `venues`.

## 3. Regras de negócio

- **RN2-03.1 · Quem altera.** Só `coordenacao` e `secretaria` criam e alteram catálogos. Todo papel autenticado com
  vínculo acadêmico lê catálogos **ativos**; `administrador` não lê.
- **RN2-03.2 · Unicidade de disciplina.** `code` + `curriculumVersion` é único entre disciplinas `Ativa`. Repetição
  devolve `DUPLICATE` "Já existe disciplina com este código nesta versão curricular.", **exceto** quando
  `duplicateCodeNote` está preenchido. Nesse caso, a gravação é aceita e o registro recebe o selo "Código repetido em
  conferência (Q-003)". O mesmo código em versões curriculares diferentes é permitido.
- **RN2-03.3 · Vigência.** `effectiveUntil`, quando houver, não pode ser anterior a `effectiveFrom`.
- **RN2-03.4 · Unicidade de linha.** O nome é único ignorando acentos, maiúsculas e espaços duplicados: "Engenharia
  de Software" = "engenharia  de software".
- **RN2-03.5 · ISSN.**
  - Normalizar para `0000-000X`: tirar espaços, aceitar sem hífen, `x` minúsculo vira `X`.
  - Validar o dígito verificador (módulo 11). Falha: `INVALID` "ISSN inválido: <valor>".
  - Um mesmo ISSN não pode estar em dois veículos `Ativo`: `DUPLICATE` "O ISSN <valor> já pertence ao veículo
    <nome>."
- **RN2-03.6 · Estratos por ciclo.** O domínio mantém a constante `strataByCycle`:

  | Ciclo | Estratos aceitos | Uso |
  |---|---|---|
  | `2017–2020` | A1–A4, B1–B4, C | Histórico; nunca usado nos indicadores do ciclo vigente |
  | `2025–2028` | A1–A4, L1–L3, CL1, T1–T3 | Ciclo vigente (12) |

  Ciclo desconhecido ou estrato fora da lista do ciclo: `INVALID` "Estrato <x> não existe no ciclo <c>." Não pode haver
  dois itens com o mesmo ciclo no mesmo veículo.
- **RN2-03.7 · Consulta de classificação.** O domínio exporta `classificationFor(venue, cycle)`, que devolve
  `{ stratum, source, sourceDate }` ou `null`. **Nesta etapa a classificação não é copiada automaticamente para a
  produção** (isso é o item X-14, fora do escopo). A função existe para a tela mostrar "Classificação no catálogo:
  A2 (2025–2028, fonte …)".
- **RN2-03.8 · Sem remoção física (A-20).** Não há operação de exclusão de catálogo. Retira-se um item mudando o estado
  para `Inativa`/`Inativo`. O item inativo:
  - continua válido nos registros que já o referenciam;
  - **não pode** ser referenciado em registro novo, nem numa alteração que troque a referência. Nesse caso:
    `INVALID` "Selecione um item ativo do catálogo.";
  - continua aparecendo pelo nome, com "(inativo)", nos registros antigos.
- **RN2-03.9 · Referência válida.** `lineId`, `venueId` e futuras referências a `courses` precisam existir.

## 4. Requisitos

- **RQ-03.1** Criar as coleções `courses`, `researchLines` e `venues` no domínio, com as validações das regras
  RN2-03.2 a RN2-03.6, e garantir que `initializeProject_` crie as abas sem afetar as existentes.
- **RQ-03.2** Implementar o tipo de campo `classifications` em `normalize`: lista de até 10 objetos com as chaves
  exatas `cycle`, `stratum`, `source` e `sourceDate`; qualquer outra chave é recusada.
- **RQ-03.3** Aplicar as permissões de RN2-03.1 em `canRead` e `canWrite`.
- **RQ-03.4** Acrescentar `lineId` em `students` e `faculty` e `venueId` em `productions`, com as validações de
  RN2-03.8 e RN2-03.9.
- **RQ-03.5** Criar a página "Cadastros de apoio" (grupo SISTEMA), com abas Disciplinas, Linhas e Veículos:
  - lista ordenada (disciplinas por código, linhas por nome, veículos por nome);
  - filtro "Mostrar inativos";
  - formulário de criação e edição;
  - para papéis só de leitura, a mesma lista sem botões.
- **RQ-03.6** Nos formulários de discente, docente e produção, os seletores de linha e de veículo listam só itens
  ativos. A produção mostra a classificação do catálogo para o ciclo correspondente ao ano da data da produção.
- **RQ-03.7** Função de migração `backfillResearchLines_` (Apps Script, execução manual pelo editor):
  - cria `researchLines` a partir dos textos distintos de `line` e preenche `lineId` nos registros;
  - é idempotente;
  - grava auditoria com a ação `migration.lines`.
- **RQ-03.8** Atualizar `data.js` com o catálogo de exemplo: 2 linhas, 6 disciplinas (uma obrigatória por grupo) e
  3 veículos (um com ISSN e classificações em dois ciclos).

## 5. Casos de teste (`tests/catalogs.test.cjs`, mais `tests/backend.test.cjs` para as abas)

| ID | Cenário | Esperado | RQ/RN |
|---|---|---|---|
| CT-03.1 | Coordenação cria disciplina válida | Aceita, estado `Ativa` | 03.1 |
| CT-03.2 | Discente ou orientador tenta criar disciplina | `FORBIDDEN` | RN2-03.1 |
| CT-03.3 | Discente lê disciplinas | Recebe só as `Ativa` | RN2-03.1 |
| CT-03.4 | Mesmo código e versão, sem nota | `DUPLICATE` | RN2-03.2 |
| CT-03.5 | Mesmo código e versão, com `duplicateCodeNote` | Aceita e marcada para conferência | RN2-03.2 |
| CT-03.6 | Mesmo código em `v2` e `v4` | Aceita | RN2-03.2 |
| CT-03.7 | Linha "Engenharia de Software" e depois "engenharia  de software" | `DUPLICATE` | RN2-03.4 |
| CT-03.8 | ISSN `0317-8471` e `03178471` | Ambos normalizam para `0317-8471` | RN2-03.5 |
| CT-03.9 | ISSN `0317-8472` (dígito errado) | `INVALID` | RN2-03.5 |
| CT-03.10 | Mesmo ISSN em dois veículos ativos | `DUPLICATE` | RN2-03.5 |
| CT-03.11 | Estrato `B1` no ciclo `2025–2028` | `INVALID` | RN2-03.6 |
| CT-03.12 | Estrato `B1` no ciclo `2017–2020` | Aceito | RN2-03.6 |
| CT-03.13 | Dois itens do ciclo `2025–2028` no mesmo veículo | `INVALID` | RN2-03.6 |
| CT-03.14 | Chave extra em `classifications` | `INVALID` | 03.2 |
| CT-03.15 | `classificationFor(venue, '2025–2028')` com e sem item | Objeto / `null` | RN2-03.7 |
| CT-03.16 | Linha inativada continua referenciada por um discente; o discente é salvo sem trocar a linha | Aceito | RN2-03.8 |
| CT-03.17 | Discente novo com `lineId` inativo | `INVALID` "Selecione um item ativo do catálogo." | RN2-03.8 |
| CT-03.18 | Operação `record.delete` enviada ao serviço | `BAD_REQUEST` "Operação desconhecida." | RN2-03.8 |
| CT-03.19 | `initializeProject_` com abas antigas preenchidas | Cria `courses`, `researchLines` e `venues`; as linhas existentes ficam intactas | 03.1 |
| CT-03.20 | `backfillResearchLines_` executado duas vezes | Mesmo número de linhas; nenhum `lineId` duplicado | 03.7 |
| CT-03.21 | `administrador` lê catálogos | Lista vazia | RN2-03.1 |
