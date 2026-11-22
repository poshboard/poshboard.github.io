# 10 · Auditoria de leitura, consulta e exportação; higiene de dados

| | |
|---|---|
| **Itens de origem** | A-23 (auditoria só de acréscimo, na mesma operação) ✅ + leitura restrita · A-24 (nunca registrar senhas, tokens ou códigos) ✅ · A-25 (motivos citam só o nº SEI) ✅ |
| **Base no dev-inicial** | RF-012 (rastrear mutações e leituras restritas), ENT-018, ADR-002, 11 (tokens e segredos; evidência sensível; alteração de trilha; revisão periódica; CSV neutraliza fórmulas), CA-001, CA-012, Q-009 |
| **Percurso** | HP §7, §4.20, §8 |
| **Depende de** | 01 (reautenticação para exportar) |
| **Arquivos afetados** | `Store.gs` (`auditRecord_`, `appendAudit_`, `recordHistory_`, `visibleState_`), `Code.gs` (operações novas), `Evidence.gs`, `js/domain.js`/`Domain.gs` (funções puras), `js/app.js`/`js/ui.js` (tela de auditoria e avisos), `tests/audit.test.cjs` (novo) |

## 1. Situação na v0.1
- Toda mutação grava a auditoria **no mesmo `batchUpdate`** (`persistMutation_`). A aba `audit` só recebe acréscimos
  pela aplicação.
- A auditoria guarda ator, papel, ação, coleção, registro, versões e `requestId`. O antes e o depois ficam na aba
  `History`.
- Leitura auditada: só `evidence.open` (`appendAudit_`).
- `state.get` para `coordenacao` e `administrador` devolve as últimas 500 linhas de auditoria. Não há filtro,
  paginação nem exportação.

## 2. Requisitos

### RQ-10.1 · Auditoria de mutação (A-23) preservada e enriquecida
- Mantém o mesmo lote da mutação.
- Acrescenta ao registro de auditoria:
  - `changedFields`: os **nomes** dos campos alterados em relação à versão anterior, nunca os valores;
  - `reason`, quando houver (spec 08);
  - `origin`: `app`, `migration` ou `import`.

### RQ-10.2 · Auditoria de leitura restrita
Gravam uma linha de auditoria de leitura (ação `read.*`, via `appendAudit_`, fora do lote de mutação):

| Leitura | Ação |
|---|---|
| `record.history` (versões anteriores) | `read.history`, com coleção e registro |
| `evidence.open` (já existe) | `evidence.open` |
| `state.get` que devolve itens protegidos (solicitações e eventos `privateRequest`, evidências `Restrita`) | `read.sensitive`, **uma linha por chamada**, com a quantidade por coleção e os ids (até 50) |
| `audit.query` e `audit.export` | `read.audit` / `audit.export` |

- Se a gravação da auditoria de leitura falhar, a leitura também falha, com `SERVICE_ERROR`, para que nenhuma leitura
  sensível fique sem rastro.
- Leituras comuns (o próprio dossiê, listas sem item protegido) **não** são auditadas, para não inflar a trilha.

### RQ-10.3 · Consulta da auditoria
- Operação `audit.query` para `coordenacao` e `administrador`:
  - filtros: período (`from`/`to`), `actor`, `actorRole`, `collection`, `recordId` e `action`;
  - página de 100, ordenada do mais recente para o mais antigo, com cursor (`beforeRow`).
- Nova página "Auditoria" (grupo SISTEMA), que substitui a lista fixa de 500. Mostra data/hora em Brasília, ator,
  papel, ação, coleção, registro, campos alterados e motivo.
- O `state.get` deixa de carregar as 500 linhas (`readAudit_`), porque a tela passa a usar `audit.query`.

### RQ-10.4 · Exportação da auditoria
- Operação `audit.export` (crítica, exige login recente, spec 01): gera CSV dos filtros atuais, até 10.000 linhas.
- **Neutralização de fórmulas:** toda célula que começa com `=`, `+`, `-`, `@`, tabulação ou retorno de carro recebe
  o prefixo `'`. Função pura `csvCell(value)` no domínio.
- Separador `;`, UTF-8 com BOM, cabeçalho em português.
- Cada exportação gera a linha `audit.export`, com os filtros e a quantidade.

### RQ-10.5 · Higiene: nada de segredo na trilha (A-24)
- Função pura `stripSecrets(object)` no domínio. Remove, em qualquer profundidade, as chaves exatas `session`,
  `token`, `id_token`, `access_token`, `refresh_token`, `code`, `challenge`, `client_secret`, `password` e `senha`.
- Ela vale **só** para cargas de autenticação e de requisição. Os registros de domínio não usam essas chaves. O campo
  `code` da disciplina fica em `courses`, que não passa por `stripSecrets`.
- Garantir que `auditRecord_`, `appendAudit_` e a aba `History` nunca recebem o payload bruto de `auth.*`.
- Em erro, os logs (`console.error`) continuam só com o id de correlação.
- Login e logout ganham auditoria (`auth.login`, `auth.logout`), com `actor` e `role`, **sem** sessão, código ou
  desafio.

### RQ-10.6 · Motivos citam só o número SEI (A-25)
- Campo novo `seiRef` nas solicitações. Formato aceito: `NNNNN.NNNNNN/AAAA-DD` (cinco dígitos, ponto, seis dígitos,
  barra, ano, hífen, dois dígitos). Opcional; em formato inválido: `INVALID` "Número SEI em formato inválido."
- Em `reason`, `description` e `opinion` das solicitações de prorrogação, desligamento, trancamento e licença
  (`PROC-016`, `PROC-017`, `PROC-018`, `PROC-019`), a tela mostra o texto de ajuda: "Cite apenas o número do
  processo SEI. Não inclua dados de saúde ou outros dados sensíveis."
- A função pura `sensitiveTermsIn(text)` devolve os termos encontrados de uma lista fixa (`cid`, `diagnóstico`,
  `doença`, `laudo`, `gravidez`, `gestação`, `depressão`, `ansiedade`, `internação`, `atestado médico`, `hiv`,
  `câncer`), sem diferença de acento ou maiúscula, só como palavras inteiras.
- Se houver termo, o frontend pede confirmação antes de salvar: "O texto parece conter dado sensível (<termos>).
  Prefira citar só o número SEI. Deseja revisar?" **Não bloqueia** a gravação (aviso, não regra).

### RQ-10.7 · Retenção (Q-009)
Nesta etapa não há expurgo. A propriedade `PPGES_AUDIT_RETENTION` existe só como informação (padrão
`pendente-Q-009`) e é exibida no rodapé da página de auditoria. Implementar descarte é proibido até Q-009 ser
decidida.

## 3. Casos de teste (`tests/audit.test.cjs` e `tests/backend.test.cjs`)

| ID | Cenário | Esperado | RQ |
|---|---|---|---|
| CT-10.1 | Mutação de plano alterando `title` e `description` | A auditoria tem `changedFields: ['description','title']` e nenhum valor dos campos | 10.1 |
| CT-10.2 | Falha simulada do `batchUpdate` | Nem registro nem auditoria gravados | 10.1 |
| CT-10.3 | `record.history` pela secretaria | Linha `read.history` | 10.2 |
| CT-10.4 | `state.get` com acesso sensível e 2 solicitações PROC-018 | Uma linha `read.sensitive` com quantidade 2 | 10.2 |
| CT-10.5 | `state.get` sem item protegido | Nenhuma auditoria de leitura | 10.2 |
| CT-10.6 | Falha ao gravar `read.sensitive` | `state.get` responde `SERVICE_ERROR` | 10.2 |
| CT-10.7 | `audit.query` com o filtro `collection=students`, página 1 e página 2 | 100 itens, depois o resto; ordem decrescente | 10.3 |
| CT-10.8 | `audit.query` por discente ou secretaria | `FORBIDDEN` | 10.3 |
| CT-10.9 | `audit.export` 20 min depois do login | `REAUTH_REQUIRED` | 10.4 |
| CT-10.10 | `csvCell('=SOMA(A1)')`, `csvCell('-2')`, `csvCell('texto')` | `'=SOMA(A1)` / `'-2` / `texto` | 10.4 |
| CT-10.11 | Exportação | Linha `audit.export` com filtros e quantidade | 10.4 |
| CT-10.12 | Login e logout completos; varredura de todas as abas simuladas | Nenhuma célula contém o valor do código OAuth, do desafio, da sessão ou do segredo | 10.5 |
| CT-10.13 | `stripSecrets({ a: { token: 'x', code: 'y' }, b: 1 })` | `{ a: {}, b: 1 }` | 10.5 |
| CT-10.14 | Disciplina com `code: 'AL5130'` salva | `code` preservado (`stripSecrets` não é aplicado a domínio) | 10.5 |
| CT-10.15 | `seiRef` `23100.012345/2026-11` / `12345` | Aceito / `INVALID` | 10.6 |
| CT-10.16 | `sensitiveTermsIn('Afastamento por Depressão, CID F32')` | `['cid','depressão']`; `sensitiveTermsIn('ocidental')` → `[]` | 10.6 |
| CT-10.17 | Gravação com termo sensível | Aceita pelo domínio (aviso só no frontend) | 10.6 |
| CT-10.18 | Nenhuma operação de serviço altera ou remove linhas da aba `audit` | Verificado nos mocks: só `appendCells` em `audit` | 10.1 |
