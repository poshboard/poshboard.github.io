# 09 · Pedido de acesso (associação de conta Google a vínculo)

| | |
|---|---|
| **Item de origem** | A-16 (pedido de acesso com fila de aprovação e motivo de recusa visível) 🔧 |
| **Ajuste obrigatório** | O pedido **não cria vínculo**. Ele associa a conta Google a um vínculo já existente e conciliado (ENT-002, ENT-019, conflito C-10) e, só então, cria a autorização em `Access` |
| **Base no dev-inicial** | RF-001, ADR-006, ENT-001, ENT-002, ENT-019, 05, 11, RF-012 |
| **Percurso** | HP §2.2, §4.2, §4.3 |
| **Depende de** | 01 (sessão, reautenticação), 05 (orientação principal) |
| **Arquivos afetados** | `Auth.gs`, `Code.gs`, `Store.gs` (escrita em `Access` no mesmo lote), `js/domain.js`/`Domain.gs` (coleção `accessRequests`), `js/app.js`/`js/ui.js`, `tests/access-request.test.cjs` (novo) |

## 1. Situação na v0.1
Uma conta Google institucional sem linha em `Access` recebe no login `FORBIDDEN` "A conta precisa de uma
autorização individual vigente.". A aba `Access` é preenchida à mão pela equipe de implantação.

## 2. Fluxo proposto

```mermaid
sequenceDiagram
  participant P as Pessoa (conta Google)
  participant S as Serviço
  participant E as Secretaria/Coordenação
  P->>S: login Google (domínio institucional, sem Access)
  S-->>P: sessão pendente (só pedido de acesso)
  P->>S: access.request (perfil, matrícula, mensagem)
  S-->>P: pedido Pendente
  E->>S: lista pedidos, vê vínculo candidato
  E->>S: aprovar (papéis) ou recusar (motivo), com login recente
  S->>S: grava Access + userId no vínculo + pedido + auditoria (um lote)
  P->>S: próxima chamada
  S-->>P: papel efetivo (ou motivo da recusa)
```

## 3. Regras de negócio

- **RN2-09.1 · Sessão pendente.** Uma conta Google que passa na validação de domínio **institucional** (não externa)
  e não tem linha em `Access` recebe uma sessão com `pending: true`, sem papel. Com ela, só são aceitas as operações
  `access.status`, `access.request` e `auth.logout`. Qualquer outra responde `FORBIDDEN` "Seu acesso ainda não foi
  liberado."
- **RN2-09.2 · Quem pode pedir.** Uma conta com linha em `Access` (habilitada ou não) **não** pode pedir:
  `FORBIDDEN` "Esta conta já possui autorização. Procure a secretaria." Uma conta externa também não pode pedir.
- **RN2-09.3 · Dados do pedido** (coleção nova `accessRequests`):
  - **Estados:** `Pendente`, `Aprovada`, `Recusada`, `Cancelada`.
  - **Campos:**
    - `subjectHash`: hash SHA-256 do `sub`. O `sub` em claro não vai para o registro de domínio;
    - `email` e `name` vêm do Google;
    - `profile`: `discente` ou `docente`;
    - `registration`: obrigatória para discente;
    - `lattes` e `orcid`: opcionais, validados como na spec 04;
    - `message`: até 1.000 caracteres, com o aviso "Não inclua dados sensíveis.";
    - `matchedRecordId` e `matchedCollection`: calculados;
    - `decisionRoles`, `decisionReason`, `decidedBy`, `decidedAt`.
- **RN2-09.4 · Um pedido pendente por conta.** Um segundo pedido com outro `Pendente` da mesma conta recebe
  `DUPLICATE` "Você já tem uma solicitação aguardando análise." O limite é de **3 pedidos por conta em 24 horas**;
  acima disso, `BUSY` "Muitas solicitações. Tente novamente amanhã."
- **RN2-09.5 · Vínculo candidato** (calculado no domínio, `matchAccessRequest`):
  - **discente:** um `students` com `registration` igual (sem diferença de espaços e maiúsculas), **sem `userId`**
    e com `status` diferente de `Desligado`. Se o vínculo tiver e-mail, ele precisa ser igual ao e-mail Google;
  - **docente:** um `faculty` com `email` igual ao e-mail Google, `status` `Ativo`, dentro da vigência e sem
    `userId`;
  - sem candidato, o pedido fica `Pendente` com o aviso para a staff: "Vínculo não localizado no cadastro
    conciliado. Importe ou cadastre o vínculo com o ato correspondente antes de aprovar."
- **RN2-09.6 · Aprovação.**
  - Feita por `secretaria` ou `coordenacao`, com **login recente** (operação crítica, spec 01).
  - Só é possível com vínculo candidato. Sem ele: `INVALID` com o aviso acima.
  - Papéis permitidos: `discente` → `['discente']`; `docente` → um subconjunto não vazio de `['docente', 'orientador',
    'coorientador']`.
  - **No mesmo lote** (`persistMutation_` estendido):
    1. acrescenta a linha em `Access`: novo `id`, `sub` (o da sessão do pedido, guardado no cache do serviço, nunca
       no registro de domínio, ver RQ-09.3), e-mail, nome, papéis, `enabled=TRUE`, `startsAt=agora`, `endsAt`
       opcional;
    2. grava `userId` no vínculo candidato;
    3. muda o pedido para `Aprovada`;
    4. grava auditoria e histórico.
- **RN2-09.7 · Recusa.** `decisionReason` é obrigatório (10 a 1.000 caracteres), com o aviso "A pessoa verá este
  texto." Sem ele: `INVALID` "Informe o motivo da recusa: a pessoa verá esse texto."
- **RN2-09.8 · Decisão única.** Um pedido que não está `Pendente` não pode ser decidido de novo: `CONFLICT` "Esta
  solicitação já foi decidida."
- **RN2-09.9 · Cancelamento.** O próprio solicitante pode cancelar o pedido `Pendente`.
- **RN2-09.10 · Visibilidade.**
  - O solicitante vê só os próprios pedidos (por `subjectHash`), inclusive o motivo da recusa.
  - Staff vê todos.
  - Os demais papéis não veem nada.
  - O pedido nunca aparece em `state.get` para outros papéis.
- **RN2-09.11 · Efeito imediato.** Como `authorize_` relê `Access` a cada chamada (RQ-01.1), a próxima chamada da
  pessoa aprovada já resolve o papel. A sessão pendente é promovida sem novo login.

## 4. Requisitos

- **RQ-09.1** Em `userForIdentity_`, criar o caminho que devolve um usuário pendente (`{ pending: true, email,
  name, subjectHash }`), em vez de `FORBIDDEN`, para domínio institucional sem linha em `Access`.
- **RQ-09.2** Criar as operações `access.status` (os pedidos do solicitante), `access.request`, `access.cancel`,
  `access.list` (staff, com filtro por estado e ordenação do mais antigo para o mais novo) e `access.decide` (staff),
  todas com `requestId` e idempotência.
- **RQ-09.3** Guardar o `sub` necessário para a aprovação numa propriedade restrita do serviço, e não no registro de
  domínio: a aba restrita `AccessRequestSubjects` (colunas `subjectHash` e `sub`), criada por `initializeProject_` e
  lida só pelo backend. Ela nunca entra em `state.get`.
- **RQ-09.4** Estender `persistMutation_` (ou um equivalente) para gravar a linha de `Access` e a de
  `AccessRequestSubjects` no **mesmo** `batchUpdate` da decisão.
- **RQ-09.5** Telas:
  - **Pessoa pendente:** "Olá, <nome>. Seu acesso ainda não foi liberado." Abaixo, o estado do pedido:
    - pendente: "Sua solicitação como <perfil> foi enviada em dd/mm/aaaa e aguarda análise.";
    - recusado: o motivo e o formulário para pedir de novo;
    - sem pedido: o formulário "Solicitar acesso".
  - **Staff:** a página "Pedidos de acesso" (grupo GESTÃO DO PROGRAMA), com nome, perfil, e-mail, data, matrícula,
    mensagem e vínculo candidato (nome, matrícula e orientação, ou o aviso de não localizado), e as ações "Aprovar…"
    (escolha de papéis) e "Recusar…" (motivo). Lista vazia: "Nenhuma solicitação pendente."
- **RQ-09.6** A RQ-01.4 ganha o link "Solicitar associação" para contas autorizadas sem vínculo, que leva ao mesmo
  formulário. Nesse caso, a aprovação só grava `userId` no vínculo, sem criar uma nova linha em `Access`.
- **RQ-09.7** A auditoria registra `access.request`, `access.cancel` e `access.decide`. Em `access.request` ficam o
  perfil e a matrícula, mas nunca o `sub` nem o token.

## 5. Casos de teste (`tests/access-request.test.cjs`, com os mocks de `backend.test.cjs`)

| ID | Cenário | Esperado | RQ/RN |
|---|---|---|---|
| CT-09.1 | Login institucional sem `Access` | Sessão pendente; `state.get` responde `FORBIDDEN` "Seu acesso ainda não foi liberado." | RN2-09.1 |
| CT-09.2 | Login externo sem `Access` (opção externa ligada) | `FORBIDDEN`; sem sessão pendente | RN2-09.1, 09.2 |
| CT-09.3 | Pedido de discente com matrícula existente sem `userId` | `Pendente`, com `matchedRecordId` | RN2-09.3, 09.5 |
| CT-09.4 | Matrícula inexistente | `Pendente`, sem candidato; a lista da staff mostra o aviso | RN2-09.5 |
| CT-09.5 | Matrícula de vínculo que já tem `userId` | Sem candidato | RN2-09.5 |
| CT-09.6 | Segundo pedido com um pendente | `DUPLICATE` | RN2-09.4 |
| CT-09.7 | Quarto pedido em 24 horas | `BUSY` | RN2-09.4 |
| CT-09.8 | Conta já presente em `Access` tenta pedir | `FORBIDDEN` | RN2-09.2 |
| CT-09.9 | Aprovação com login recente e candidato | Um `batchUpdate` com `Access`, o vínculo com `userId`, o pedido `Aprovada`, auditoria e histórico | RN2-09.6, RQ-09.4 |
| CT-09.10 | Aprovação 20 min depois do login | `REAUTH_REQUIRED`; nada gravado | RN2-09.6 |
| CT-09.11 | Aprovação sem candidato | `INVALID` | RN2-09.6 |
| CT-09.12 | Aprovação de discente com papel `orientador` | `INVALID` (papel não permitido para o perfil) | RN2-09.6 |
| CT-09.13 | Recusa sem motivo / com motivo | `INVALID` / `Recusada`; o solicitante vê o motivo em `access.status` | RN2-09.7, 09.10 |
| CT-09.14 | Segunda decisão do mesmo pedido | `CONFLICT` | RN2-09.8 |
| CT-09.15 | Depois da aprovação, a pessoa chama `state.get` com a mesma sessão | Recebe o papel `discente` e o próprio vínculo | RN2-09.11 |
| CT-09.16 | Discente comum chama `access.list` | `FORBIDDEN` | RN2-09.10 |
| CT-09.17 | Repetição de `access.decide` com o mesmo `requestId` | Mesmo resultado, sem segunda linha em `Access` | RQ-09.2 |
| CT-09.18 | Auditoria de `access.request` | Contém perfil e matrícula; não contém o `sub` nem o token | RQ-09.7 |
| CT-09.19 | `state.get` de um orientador | Sem `accessRequests` | RN2-09.10 |
| CT-09.20 | Conta autorizada sem vínculo pede associação e é aprovada | Só grava `userId`; nenhuma linha nova em `Access` | RQ-09.6 |
