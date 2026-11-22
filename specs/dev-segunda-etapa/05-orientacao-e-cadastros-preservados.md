# 05 · Histórico de orientação, inativação de docente e preservação do discente

| | |
|---|---|
| **Itens de origem** | A-13 (histórico de orientações nunca apagado) ✅ · A-14 (docente com orientandos é inativado, não excluído) ✅ · A-15 (discente com percurso não é excluído) ✅ |
| **Base no dev-inicial** | ENT-003 (orientação com vigência e ato; histórico de categoria), PROC-005, RN-008, RN-025, CA-008, 09 (guardar versão anterior), ENT-006 |
| **Percurso** | HP §3 (Orientação, Docente, Discente), §4.7, §4.13 |
| **Depende de** | 01 |
| **Arquivos afetados** | `js/domain.js`/`Domain.gs` (`validate`, `effects`, `checkCoorientation`), `Store.gs` (`EFFECT_COLLECTIONS_`, migração), `js/ui.js`/`js/app.js` (dossiê), `tests/domain.test.cjs`, `tests/backend.test.cjs` |

## 1. Situação na v0.1
- O orientador principal é o campo `students.advisorId`. Trocá-lo exige uma nova `officialRef`. O valor anterior só
  fica na aba `History`, que apenas coordenação e secretaria consultam.
- A coleção `orientations` guarda **só coorientações** (estados `Planejada`, `Ativa`, `Encerrada`, com escopos e ato).
- `faculty.status` (`Ativo`, `Inativo`, `Em análise`) e `category` exigem uma nova `officialRef` para mudar.
- Não existe operação de exclusão na API. Isso já atende parcialmente A-14 e A-15, mas sem teste.

## 2. Requisitos

### RQ-05.1 · Orientação principal como registro histórico (A-13)
- A coleção `orientations` ganha o campo `kind`, com os valores `Coorientação` (padrão; registros antigos sem `kind`
  contam como coorientação) e `Orientação principal`.
- `checkCoorientation` passa a se chamar `checkOrientation`:
  - mantém as regras atuais para `Coorientação`;
  - para `Orientação principal`, ignora `scopes`, que precisam ficar vazios.
- **Invariante:** um discente tem no máximo **uma** `Orientação principal` `Ativa` em qualquer data. Violação:
  `DUPLICATE` "O discente já tem orientação principal ativa nesse período."
- Um registro de `Orientação principal` só é criado ou encerrado pelos efeitos de RQ-05.2. A gravação direta pelo
  usuário é recusada com `FORBIDDEN` "A orientação principal acompanha o cadastro do discente."

### RQ-05.2 · Efeitos da designação e da troca
`effects` passa a tratar `collection === 'students'` (e `orientations` entra em `EFFECT_COLLECTIONS_`):
- **Discente criado com `advisorId`:** cria `Orientação principal` `Ativa`, com `startDate` = `advisorSince`
  (campo novo de `students`, data) ou `entryDate`, e `officialRef` = `students.officialRef`.
- **`advisorId` alterado:** na mesma gravação,
  1. encerra a principal ativa anterior (`status: Encerrada`, `endDate` = `advisorSince` informado,
     `terminationRef` = nova `officialRef`);
  2. cria a nova principal `Ativa` a partir de `advisorSince`;
  3. **se o novo orientador tinha coorientação `Ativa`** com esse discente, encerra a coorientação com a mesma data e
     referência.
- `advisorSince` passa a ser obrigatório sempre que `advisorId` for definido ou alterado, e não pode ser anterior a
  `entryDate`. Mensagem: "Informe a data de início da orientação, igual ou posterior ao ingresso."
- O novo `advisorId` precisa apontar para um docente `Ativo` dentro da vigência. Caso contrário: `INVALID`
  "Selecione um docente ativo."
- Todos os efeitos são gravados **no mesmo lote** da alteração do discente, com auditoria e histórico (ADR-002).

### RQ-05.3 · Histórico visível no dossiê
O dossiê do discente ganha o quadro "Histórico de orientação": todas as orientações (principal e coorientações),
inclusive as encerradas, com tipo, docente, início, fim e ato. Quem vê:
- o próprio discente;
- o orientador principal atual;
- coordenação e secretaria;
- um coorientador ativo com escopo `plans`.

Docentes antigos **não** veem o histórico depois de encerrada a relação (RQ-04.2).

### RQ-05.4 · Migração da v0.1
Função `backfillPrincipalOrientations_` (Apps Script, execução manual pelo editor):
- para cada discente com `advisorId` e sem orientação principal, cria o registro `Ativa` com
  `startDate = advisorSince || entryDate`, `officialRef = students.officialRef || 'Migração v0.1 – ato a conciliar'`
  e `needsReconciliation: true` (campo novo de `orientations`);
- é idempotente e audita com a ação `migration.orientations`.

### RQ-05.5 · Docente inativado, nunca excluído (A-14)
- Continua sem operação de exclusão.
- `faculty.status = Inativo` passa a exigir também `endDate`. Mensagem: "Informe a data de fim da atuação."
- Docente `Inativo` (ou fora da vigência) **não pode** receber nova orientação principal nem coorientação `Ativa`.
- As orientações já existentes de um docente inativado **não são encerradas automaticamente**: a designação de
  substituto depende do Conselho (RN-025). O domínio expõe `orientationsWithInactiveFaculty(records, date)`, usada
  pela pendência `ORIENTADOR_INATIVO` (spec 06) e pelo painel (spec 11).

### RQ-05.6 · Discente preservado (A-15)
- Continua sem operação de exclusão.
- `students.registration` e `entryDate` alterados por staff exigem uma nova `officialRef` (correção de cadastro),
  como já acontece com `status`. Mensagem: "Informe a referência que justifica a correção do cadastro."
- O cadastro criado por engano é tratado em outra etapa. Esta etapa **não** cria exclusão.

## 3. Casos de teste

| ID | Cenário | Esperado | RQ |
|---|---|---|---|
| CT-05.1 | Staff cria discente com `advisorId` e `advisorSince` | Lote contém o discente e uma `Orientação principal` `Ativa` | 05.1, 05.2 |
| CT-05.2 | Staff troca `advisorId` com nova referência | Principal anterior `Encerrada` (fim e `terminationRef`); nova principal `Ativa`; tudo no mesmo `batchUpdate` | 05.2 |
| CT-05.3 | Novo orientador era coorientador ativo | Coorientação encerrada na mesma gravação | 05.2 |
| CT-05.4 | Troca sem `advisorSince`, ou com data anterior ao ingresso | `INVALID` | 05.2 |
| CT-05.5 | Troca para docente `Inativo` | `INVALID` "Selecione um docente ativo." | 05.2, 05.5 |
| CT-05.6 | Usuário grava diretamente uma `Orientação principal` | `FORBIDDEN` | 05.1 |
| CT-05.7 | Duas principais ativas sobrepostas (estado forçado na fixture) | A validação seguinte acusa `DUPLICATE` | 05.1 |
| CT-05.8 | Antigo orientador depois da troca | Não lê dossiê nem histórico; o novo lê os dois | 05.3 |
| CT-05.9 | Discente vê o próprio histórico, com as orientações encerradas | Visível | 05.3 |
| CT-05.10 | Coorientação antiga sem `kind` | Tratada como `Coorientação`; as regras atuais continuam valendo | 05.1 |
| CT-05.11 | `backfillPrincipalOrientations_` duas vezes | Uma principal por discente; `needsReconciliation: true` | 05.4 |
| CT-05.12 | Inativar docente sem `endDate` | `INVALID` | 05.5 |
| CT-05.13 | Coorientação `Ativa` nova com docente inativo | `INVALID` | 05.5 |
| CT-05.14 | Inativar um docente que tem orientandos | Aceito; as orientações continuam `Ativa`; `orientationsWithInactiveFaculty` lista os casos | 05.5 |
| CT-05.15 | Alterar `registration` sem nova `officialRef` | `INVALID` | 05.6 |
| CT-05.16 | Operação de exclusão enviada ao serviço | `BAD_REQUEST` | 05.5, 05.6 |
