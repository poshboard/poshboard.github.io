# 08 · Visibilidade da produção confirmada e motivo das alterações da coordenação

| | |
|---|---|
| **Itens de origem** | A-28 (produção visível a todos quando confirmada; em andamento restrita aos envolvidos) 🔧 · A-29 (coordenação informa motivo ao alterar produção de outras pessoas) ✅ |
| **Base no dev-inicial** | 05 (Discente: "rascunhos privados conforme política"; Coordenação: "exceções fundamentadas"), 09 (Produção: em edição → em verificação → confirmada), ENT-011, ENT-012, RF-006, RF-012, 11 (minimização) |
| **Percurso** | HP §4.11 (Quem vê, Quem edita, motivo da coordenação) |
| **Depende de** | 03 (veículo e linha), 04 (`displayName`), 10 (campo `reason` na auditoria; pode ser feito em conjunto) |
| **Arquivos afetados** | `js/domain.js`/`Domain.gs` (`canRead`, `present`, `validate`), `Store.gs` (`saveRecord_`, `auditRecord_`), `js/app.js`/`js/ui.js`, `tests/production.test.cjs` (novo) |

## 1. Situação na v0.1
- Estados de `productions`: `Em edição`, `Em verificação`, `Confirmada` e `Em revisão`. Confirmam a produção o
  orientador vinculado ou a staff, com identificador ou evidência.
- Leitura:
  - discente: as próprias produções e aquelas em que é coautor;
  - orientador: as dos orientandos e as de que é autor;
  - docente: as de que é autor;
  - staff: todas;
  - `capes`: só as confirmadas.
- **Ninguém fora da autoria vê uma produção confirmada de outra pessoa**, exceto staff e `capes`.
- A coordenação altera qualquer produção sem justificativa.

## 2. Regras de negócio

- **RN2-08.1 · Envolvidos.** São envolvidos numa produção:
  - o discente de `studentId` e os de `coauthorStudentIds`;
  - os docentes de `authorIds`;
  - o orientador principal vigente de cada discente autor;
  - os coorientadores com escopo `productions` de cada discente autor.
- **RN2-08.2 · Produção confirmada é visível ao programa.** Uma produção `Confirmada` é lida pelos papéis
  `discente`, `docente`, `orientador`, `coorientador`, `secretaria`, `coordenacao`, `capes` e `egresso`, desde que o
  usuário tenha vínculo resolvido. Quem não é envolvido nem staff recebe uma **projeção pública**:
  - campos: `id`, `version`, `title`, `type`, `date`, `vehicle`/`venueId`, `classification`, `identifier`, `status` e
    os autores (nomes por `displayName`, sem e-mail);
  - excluídos: `description`, `verificationRef`, `officialRef`, `projectId`, `classificationSource` e as evidências;
  - a evidência da produção continua sujeita às regras atuais de `canRead` da coleção `evidence`.
- **RN2-08.3 · Produção não confirmada é restrita.** Nos estados `Em edição`, `Em verificação` e `Em revisão`, a
  produção só é lida pelos envolvidos (RN2-08.1), por staff e por conselho, comissão ou avaliador designados num caso
  que a referencie (regra atual). A tela mostra o aviso: "Produção em andamento: só autores, orientação e coordenação
  veem."
- **RN2-08.4 · Motivo obrigatório da staff (A-29).** Quando um usuário com papel `secretaria` ou `coordenacao` grava
  uma alteração (não a criação) numa produção em que **não** é envolvido, a gravação precisa de `payload.reason`, um
  texto de 10 a 1.000 caracteres:
  - em produção **não confirmada** de outras pessoas (A-29);
  - em produção **`Confirmada`** (retificação), mesmo sendo envolvido. Este caso está alinhado ao princípio de
    preservação do dev-inicial (09).

  Sem motivo: `INVALID` "Informe o motivo da alteração. Ele fica registrado na auditoria."
- **RN2-08.5 · O motivo vai para a auditoria, não para o registro.** `reason` não é campo de `productions`: o serviço
  o grava na linha de auditoria da mutação (`auditRecord_` com `reason`). O domínio exporta
  `requiresChangeReason(user, collection, record, previous, records)`, usado pelo serviço e pelo frontend.

## 3. Requisitos

- **RQ-08.1** Implementar RN2-08.1 como a função `productionParties(production, records, date)`, que devolve os ids
  de usuário envolvidos, e usá-la em `canRead`/`canWrite` no lugar das condições espalhadas atuais.
- **RQ-08.2** Implementar RN2-08.2 em `canRead` e a projeção pública em `present`.
- **RQ-08.3** Manter RN2-08.3: os testes atuais de leitura restrita continuam passando.
- **RQ-08.4** Implementar `requiresChangeReason`. Em `saveRecord_`:
  - quando a função retorna `true`, exigir `payload.reason`;
  - incluir `reason` no registro de auditoria da mutação **principal** (não nos efeitos);
  - o `reason` entra no `digest` de idempotência: a mesma chave com outro motivo resulta em `CONFLICT`.
- **RQ-08.5** Frontend:
  - na lista de produções, a aba "Produção do programa" lista as confirmadas de todos;
  - a aba "Minhas produções" lista as de que a pessoa é envolvida;
  - na edição pela staff, quando `requiresChangeReason` for `true`, aparece o campo obrigatório "Motivo da
    alteração".
- **RQ-08.6** Modo demonstração: `DemoService.save` aceita `reason` e o grava na auditoria simulada.

## 4. Casos de teste (`tests/production.test.cjs` e `tests/backend.test.cjs`)

| ID | Cenário | Esperado | RQ/RN |
|---|---|---|---|
| CT-08.1 | Discente sem relação lê produção `Confirmada` de outro discente | Lê a projeção pública, sem `description` e `verificationRef` | RN2-08.2 |
| CT-08.2 | O mesmo discente lê uma produção `Em verificação` alheia | `canRead` é `false` | RN2-08.3 |
| CT-08.3 | Coorientador com escopo `productions` lê produção em edição do coorientando | Lê a versão completa | RN2-08.1 |
| CT-08.4 | Coorientador sem esse escopo | `false` para a não confirmada; projeção pública para a confirmada | RN2-08.1 |
| CT-08.5 | Docente autor lê a própria produção confirmada | Versão completa | RN2-08.2 |
| CT-08.6 | `administrador` lê produções | `false` | RN2-08.2 |
| CT-08.7 | Evidência de produção confirmada pedida por alguém sem relação | `FORBIDDEN` | RN2-08.2 |
| CT-08.8 | Coordenação altera produção `Em edição` de outra pessoa sem `reason` | `INVALID`; nada gravado | RN2-08.4 |
| CT-08.9 | O mesmo, com `reason` válido | Gravado; a auditoria principal contém `reason`; o registro de `productions` não contém `reason` | RN2-08.4, 08.5 |
| CT-08.10 | Coordenação que é docente autor altera produção não confirmada | Não exige motivo | RN2-08.4 |
| CT-08.11 | Coordenação altera produção `Confirmada` | Exige motivo | RN2-08.4 |
| CT-08.12 | Mesmo `requestId`, com outro `reason` | `CONFLICT` | RQ-08.4 |
| CT-08.13 | `reason` com 5 caracteres ou com mais de 1.000 | `INVALID` | RN2-08.4 |
| CT-08.14 | `requiresChangeReason` para criação nova | `false` | RN2-08.4 |
| CT-08.15 | Testes de leitura de produção da v0.1 | Continuam passando | RQ-08.3 |
