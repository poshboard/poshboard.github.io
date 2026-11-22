# 01 · Identidade, domínio, sessão, papel ativo e reautenticação

| | |
|---|---|
| **Itens de origem** | A-01 (papel recalculado a cada chamada) ✅ · A-02 (domínio institucional) ✅ · A-03 (conta sem vínculo não vê nada) ✅ · A-06 (login recente para ação crítica) 🔧 · A-07 (limites de sessão) 🔧 |
| **Base no dev-inicial** | ADR-006, RF-001, ENT-001, 05, 10 (sessão em CacheService), 11 (tokens e segredos, acesso horizontal), CA-001 |
| **Percurso** | HP §2, §2.6, §4.5, §5.5, §8 |
| **Depende de** | 00 |
| **Arquivos afetados** | `google-apps-script/Auth.gs`, `Code.gs`, `js/service.js`, `js/app.js`, `js/domain.js`/`Domain.gs`, `tests/backend.test.cjs` |

## 1. Situação na v0.1

- O login usa Google Identity Services (fluxo de código), com desafio de uso único, troca do código no servidor e
  validação de `iss`, `aud`, `exp`, `sub` e `email_verified` (`completeAuth_`, `trustedIdentity_`).
- `authorize_` relê a aba `Access` a cada chamada: papéis, `enabled`, `startsAt` e `endsAt`. Isso **já atende A-01**.
- `selectRole_` troca o papel ativo entre os papéis autorizados da conta.
- Domínio: `PPGES_ALLOWED_DOMAINS` exige que **o domínio do e-mail e o `hd`** estejam na lista. Contas externas só
  entram com `PPGES_ALLOW_EXTERNAL_GOOGLE=true` e apenas nos papéis `avaliador`, `coorientador` e `egresso`. Isso
  **já atende A-02**.
- Sessão: `SESSION_SECONDS_ = 1800` com **expiração absoluta** de 30 minutos a partir do login, sem renovação por uso
  e sem registro da hora da autenticação.
- Não existe exigência de login recente para nenhuma operação.
- Conta Google válida sem linha em `Access` recebe `FORBIDDEN` no login (a spec 09 trata disso).

## 2. Decisões desta etapa

1. **Não adotar 30 dias / 7 dias do Percurso.** O CacheService limita cada entrada a 6 horas (21.600 s), e a ADR-006
   proíbe persistir sessão no navegador. A sessão passa a ter **inatividade deslizante** e **limite absoluto**
   configuráveis, sempre até 6 horas. A regra de revalidação da coordenação "30 dias / 8 horas" fica coberta por esse
   limite e não ganha um mecanismo próprio.
2. **Login recente para ações críticas** (15 minutos por padrão) usando nova autenticação Google, não senha.
   Limitação conhecida: se a sessão Google do navegador estiver ativa, a reautenticação pode não pedir a senha de
   novo. Ela confirma a conta, mas não garante que a senha foi redigitada. A homologação (Q-010) deve avaliar o uso
   de `prompt`/`max_age`.

## 3. Requisitos

### RQ-01.1 · Revalidação a cada chamada (A-01)
Toda operação autenticada (`state.get`, `record.save`, `record.history`, `evidence.*` e as operações novas desta
etapa) deve resolver o usuário por `userForIdentity_` no momento da chamada. Uma alteração na aba `Access` (papel
removido, `enabled=FALSE`, `endsAt` vencido) vale **na chamada seguinte**, sem novo login.

### RQ-01.2 · Papel ativo registrado
O papel ativo da sessão é o informado em `selectRole_`. Toda linha de auditoria grava `actorRole` igual ao papel
ativo (CA-001). Um papel que deixou de existir para a conta faz a chamada falhar com `FORBIDDEN` "O papel solicitado
está inativo." e não pode ser trocado silenciosamente por outro.

### RQ-01.3 · Domínio institucional (A-02)
Mantém o comportamento atual e o cobre com testes:
- conta com e-mail e `hd` no domínio autorizado é aceita;
- conta com e-mail no domínio, mas sem `hd` ou com `hd` diferente, é recusada quando a conta externa está desligada;
- conta externa, com a opção ligada, só recebe os papéis `avaliador`, `coorientador` e `egresso`; os demais papéis da
  linha são ignorados.

### RQ-01.4 · Conta sem vínculo não vê dados (A-03)
Uma conta autorizada em `Access` cujo papel exige vínculo (`discente`, `orientador`, `coorientador`, `docente`,
`egresso`), mas que não está ligada a nenhum registro (`students.userId`/`email` ou `faculty.userId`/`email`), deve
receber em `state.get` coleções acadêmicas vazias. Isso já acontece pelo `canRead`; aqui o comportamento passa a ter
teste. O frontend mostra:
"Sua conta está autorizada, mas ainda não foi associada a um vínculo do programa. Procure a secretaria."
(a spec 09 acrescenta o link para o pedido de acesso).

### RQ-01.5 · Sessão com inatividade deslizante e limite absoluto (A-07)
- Propriedades novas, com padrão e limites:

  | Propriedade | Padrão | Mínimo | Máximo |
  |---|---|---|---|
  | `PPGES_SESSION_IDLE_SECONDS` | 1800 | 300 | 21600 |
  | `PPGES_SESSION_MAX_SECONDS` | 21600 | 900 | 21600 |

  Um valor fora dos limites deve falhar em `initializeProject_` com `NOT_CONFIGURED`.
- A sessão em cache passa a guardar `authenticatedAt`, `lastSeenAt` e `expiresAt`, onde `expiresAt` é o limite
  absoluto (`authenticatedAt + MAX`).
- Toda chamada autenticada válida atualiza `lastSeenAt` e regrava a entrada com TTL =
  `min(IDLE, expiresAt − agora)`.
- Uma sessão sem uso por mais de `IDLE` segundos, ou depois de `expiresAt`, responde `UNAUTHENTICATED` "Sua sessão
  expirou. Entre novamente."
- `selectRole_` não altera `authenticatedAt` nem `expiresAt`.

### RQ-01.6 · Login recente para ações críticas (A-06)
- O domínio exporta `criticalOperation({ operation, collection, record, previous })`, que retorna `true` quando a
  ação é crítica. Nesta etapa, são críticas:
  1. a decisão (transição para `Decidido`) de solicitações `PROC-016` (prorrogação), `PROC-019` (desligamento) e
     `PROC-005` (orientação);
  2. a alteração de `students.advisorId` (troca de orientador principal);
  3. a alteração de `faculty.status` ou `faculty.category`;
  4. a mudança de `rules.status` para `Vigente`;
  5. a decisão de pedido de acesso (spec 09);
  6. a exportação da auditoria (spec 10).
- Propriedade `PPGES_RECENT_AUTH_SECONDS` (padrão 900, mínimo 300, máximo 3600).
- Uma operação crítica com `agora − authenticatedAt > PPGES_RECENT_AUTH_SECONDS` é recusada **antes de qualquer
  gravação**, com o novo código `REAUTH_REQUIRED` e a mensagem: "Esta ação exige login recente. Confirme sua conta
  Google e repita a operação."
- A recusa não consome o `requestId`: depois de reautenticar, o frontend repete a operação com a **mesma chave**, e
  ela é processada uma única vez.

### RQ-01.7 · Reautenticação sem perder o contexto
- `auth.complete` aceita `payload.reauth === true` junto com a sessão atual. A identidade (`sub`) precisa ser a
  mesma da sessão; se não for, a resposta é `FORBIDDEN` "Entre com a mesma conta da sessão atual." e a sessão antiga
  continua válida.
- Na reautenticação bem-sucedida, a sessão nova mantém o papel ativo, recebe novos `authenticatedAt`/`expiresAt`, e a
  sessão anterior é invalidada.
- Frontend: ao receber `REAUTH_REQUIRED`, abre o fluxo Google, conclui com `reauth: true` e repete a operação
  pendente com o mesmo `requestId`. Se a pessoa desistir, a tela mostra "A operação não foi realizada." e preserva o
  formulário.

### RQ-01.8 · Saída
`auth.logout` remove a sessão. A próxima chamada com o mesmo token recebe `UNAUTHENTICATED`. A saída fica registrada
na auditoria (`auth.logout`) sem guardar o token (ver spec 10, A-24).

### RQ-01.9 · Modo de demonstração
O `DemoService` simula `REAUTH_REQUIRED` só quando a opção "Simular login antigo" do menu de perfil estiver marcada,
para permitir testar o fluxo sem Google.

## 4. Mensagens

| Código | Mensagem |
|---|---|
| `UNAUTHENTICATED` | "Sua sessão expirou. Entre novamente." |
| `FORBIDDEN` | "O papel solicitado está inativo." / "A conta está fora dos domínios autorizados." / "Entre com a mesma conta da sessão atual." |
| `REAUTH_REQUIRED` (novo) | "Esta ação exige login recente. Confirme sua conta Google e repita a operação." |

## 5. Fora do escopo
Senha própria, códigos de primeiro acesso e bloqueio por tentativas (conflito C-01), segundo fator e encerramento
de sessões de outras pessoas.

## 6. Casos de teste

Arquivo principal: `tests/backend.test.cjs`, usando o relógio simulado do contexto `vm` (substituir `Date.now`).

| ID | Dado / Quando | Então | RQ |
|---|---|---|---|
| CT-01.1 | Sessão válida; a linha `Access` perde o papel `orientador` entre duas chamadas | A segunda chamada com papel `orientador` recebe `FORBIDDEN` | 01.1, 01.2 |
| CT-01.2 | `enabled` passa a `FALSE` | A próxima chamada recebe `FORBIDDEN` | 01.1 |
| CT-01.3 | `endsAt` fica no passado durante a sessão | A próxima chamada recebe `FORBIDDEN` | 01.1 |
| CT-01.4 | `record.save` com papel ativo `orientador` | A auditoria grava `actorRole: 'orientador'` | 01.2 |
| CT-01.5 | Token com e-mail institucional e sem `hd` | Login recusado ("fora dos domínios autorizados") | 01.3 |
| CT-01.6 | Conta externa com a opção ligada e `roles = coordenacao,egresso` | Usuário recebe só `egresso` | 01.3 |
| CT-01.7 | Papel `discente` sem `students` vinculado | `state.get` devolve `students`, `plans`, `tasks`, `requests` e `productions` vazios | 01.4 |
| CT-01.8 | Chamadas a cada 20 min com `IDLE=1800` | A sessão continua válida até `MAX` | 01.5 |
| CT-01.9 | 31 min sem uso com `IDLE=1800` | `UNAUTHENTICATED` | 01.5 |
| CT-01.10 | Uso contínuo além de `MAX` | `UNAUTHENTICATED` no primeiro uso depois de `expiresAt` | 01.5 |
| CT-01.11 | `PPGES_SESSION_MAX_SECONDS=30000` | `initializeProject_` falha com `NOT_CONFIGURED` | 01.5 |
| CT-01.12 | Troca de orientador principal 20 min depois do login | `REAUTH_REQUIRED`; nenhuma linha gravada em nenhuma aba | 01.6 |
| CT-01.13 | Mesma operação depois de `auth.complete` com `reauth` | Gravada uma vez; repetir o mesmo `requestId` devolve `replayed: true` | 01.6, 01.7 |
| CT-01.14 | Reautenticação com outro `sub` | `FORBIDDEN`; a sessão original continua válida | 01.7 |
| CT-01.15 | Operação não crítica (salvar tarefa) 50 min depois do login, com uso contínuo | Aceita sem reautenticação | 01.6 |
| CT-01.16 | `criticalOperation` para cada uma das 6 categorias e para 3 operações comuns | `true` nas 6 e `false` nas 3 (`tests/domain.test.cjs`) | 01.6 |
| CT-01.17 | Logout e reuso do token | `UNAUTHENTICATED`; auditoria `auth.logout` sem o token | 01.8 |
| CT-01.18 | `selectRole_` depois de 10 min | `authenticatedAt` não muda (a ação crítica no minuto 16 exige reautenticação) | 01.5, 01.6 |
