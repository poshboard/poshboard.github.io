# 04 · Escopo de docente e orientação; dados pessoais do discente

| | |
|---|---|
| **Itens de origem** | A-04 (docente vê só orientandos; discente só o próprio percurso) ✅ · A-05 (discente corrige os próprios dados pessoais e o currículo) ✅ |
| **Base no dev-inicial** | 05 (escopo por papel e vínculo), 11 (acesso horizontal; direitos do titular, correção), RF-012, RF-013, ADR-006 |
| **Percurso** | HP §2.3, §2.4, §4.8 (dados pessoais) |
| **Depende de** | 01 |
| **Arquivos afetados** | `js/domain.js`/`Domain.gs` (`canRead`, `canWrite`, `validate`, `present`), `js/ui.js`, `js/app.js`, `tests/domain.test.cjs`, `tests/backend.test.cjs` |

## 1. Situação na v0.1
- `orientador` lê o dossiê só dos discentes cujo `advisorId` aponta para um docente `Ativo` e dentro da vigência,
  vinculado à conta (`isAdvisor`).
- `coorientador` lê só os escopos delegados de coorientação `Ativa`, com `officialRef` e dentro da janela.
- `docente` não lê discentes; lê o próprio cadastro e as próprias produções.
- `discente` lê o próprio vínculo. A projeção `present` reduz os dados de docentes de terceiros.
- O discente **não grava** a coleção `students`, nem os próprios dados.

## 2. Requisitos

### RQ-04.1 · Escopo de leitura coberto por testes (A-04)
O comportamento atual fica como está e passa a ter testes explícitos, inclusive pelo caminho do serviço
(`state.get`, `record.history`, `evidence.open`), e não só pelo domínio. A regra é: **nenhum papel sem relação
vigente com o discente recebe dados do dossiê, mesmo informando o identificador do registro.**

### RQ-04.2 · Perda imediata de escopo
Quando o docente fica `Inativo`, sai da vigência (`endDate` no passado) ou deixa de ser o `advisorId` do discente,
a próxima chamada já não devolve aquele dossiê (CA-008).

### RQ-04.3 · Campos pessoais do discente (A-05)
Campos novos em `students`:

| Campo | Tipo | Validação |
|---|---|---|
| `socialName` | texto (até 120) | Opcional |
| `phone` | texto | Opcional. Só dígitos, espaços, parênteses, hífen e `+`; entre 10 e 13 dígitos depois da normalização |
| `lattes` | texto | Opcional. `http://` ou `https://lattes.cnpq.br/` seguido de 16 dígitos. Gravado com `https` |
| `orcid` | texto | Opcional. `0000-0000-0000-000X`, com dígito verificador ISO 7064 mod 11-2. Aceita o prefixo `https://orcid.org/`, que é removido |
| `bio` | longo (até 4.000) | Opcional. Resumo do currículo |

### RQ-04.4 · Quem altera os campos pessoais
- **O próprio discente** (papel `discente`, `isOwner`) altera **somente** `socialName`, `phone`, `lattes`, `orcid` e
  `bio` do próprio registro.
- Se a gravação do discente alterar qualquer outro campo, ela é recusada com `FORBIDDEN`: "Você pode alterar só os
  seus dados pessoais e o currículo. Vínculo, prazos e situação são registrados pela secretaria e pela coordenação."
- `secretaria` e `coordenacao` continuam alterando todos os campos, com as regras de ato já existentes (situação e
  orientador exigem `officialRef`).
- `orientador`, `coorientador` e `docente` **não** alteram dados pessoais do discente.
- A regra fica numa função do domínio, `editableFields(user, collection, record, records)`, que devolve a lista de
  campos editáveis. O `validate` compara os campos alterados com essa lista. O frontend usa a mesma função para
  desabilitar os campos.

### RQ-04.5 · Nome exibido
O domínio exporta `displayName(person)` = `socialName` quando preenchido; caso contrário, `name`. Todas as telas que
mostram discentes (listas, dossiê, rótulos de referência em `labelOf`) usam essa função. O nome civil continua
visível só no dossiê, para staff e para o próprio discente, com o rótulo "Nome civil".

### RQ-04.6 · Tela "Meus dados"
Para o papel `discente`, um item de menu "Meus dados" abre um formulário só com os cinco campos editáveis, mais o
quadro somente leitura com nome civil, matrícula, e-mail, ingresso, linha e orientação. Ao salvar com sucesso, a tela
mostra "Dados atualizados.".

### RQ-04.7 · Histórico
A alteração dos dados pessoais segue o fluxo normal (`persistMutation_`): versão, aba `History` e auditoria com
`actorRole: 'discente'`.

## 3. Fora do escopo
Docente editando o próprio cadastro (HP §4.13); alteração de e-mail ou identidade (conflito C-22); árvore de
docentes (X-06).

## 4. Casos de teste

| ID | Cenário | Esperado | RQ |
|---|---|---|---|
| CT-04.1 | `docente` sem relação chama `state.get` | Nenhum discente, plano, tarefa ou solicitação de terceiros | 04.1 |
| CT-04.2 | `docente` chama `record.history` de um discente | `FORBIDDEN` | 04.1 |
| CT-04.3 | `orientador` de outro discente abre uma evidência do dossiê alheio | `FORBIDDEN` | 04.1 |
| CT-04.4 | Discente A lê o vínculo do discente B | `canRead` é `false`; `state.get` não devolve B | 04.1 |
| CT-04.5 | Orientador; depois o docente fica `Inativo` | O dossiê some na chamada seguinte | 04.2 |
| CT-04.6 | Orientador; o `advisorId` muda para outro docente (com ato) | O antigo orientador perde o dossiê; o novo passa a vê-lo | 04.2 |
| CT-04.7 | Discente altera `socialName`, `phone`, `lattes`, `orcid` e `bio` | Aceito; versão incrementada; auditoria com `actorRole: 'discente'` | 04.3, 04.4, 04.7 |
| CT-04.8 | Discente altera `entryDate` (ou `status`, `advisorId`, `registration`, `email`) | `FORBIDDEN` com a mensagem de RQ-04.4 | 04.4 |
| CT-04.9 | Discente altera o próprio dado junto com um campo proibido | Toda a gravação é recusada | 04.4 |
| CT-04.10 | Orientador altera `phone` do orientando | `FORBIDDEN` | 04.4 |
| CT-04.11 | ORCID `0000-0002-1825-0097` / `https://orcid.org/0000-0002-1825-0097` / `0000-0002-1825-0098` | Válido / normalizado sem prefixo / `INVALID` | 04.3 |
| CT-04.12 | Lattes `http://lattes.cnpq.br/1234567890123456` / `https://lattes.cnpq.br/123` | Gravado com `https` / `INVALID` | 04.3 |
| CT-04.13 | Telefone `(55) 99999-0000` / `123` | Aceito / `INVALID` | 04.3 |
| CT-04.14 | `displayName` com e sem `socialName` | Nome social / nome civil | 04.5 |
| CT-04.15 | `editableFields` do discente sobre o próprio registro e sobre registro alheio | Os cinco campos / lista vazia | 04.4 |
