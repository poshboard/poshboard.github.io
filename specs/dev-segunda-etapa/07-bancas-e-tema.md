# 07 · Banca estruturada (qualificação e defesa) e tema do trabalho

| | |
|---|---|
| **Itens de origem** | A-21 (banca com membros internos ou externos: nome, instituição e papel) 🔧 · A-22 (tema vem do título da defesa) ✅ |
| **Base no dev-inicial** | RN-009, RN-010, RN-012 (no mínimo 3 doutores e ao menos 1 externo; mestres admitidos no profissional; orientador preside), ENT-014, PROC-012, PROC-014, PROC-026, 09 (Banca: cancelamento e remarcação não apagam), CA-007 ("composição incompatível sinalizada") |
| **Percurso** | HP §4.8 (qualificação, tema, defesa) |
| **Depende de** | 03 (catálogo de docentes e linhas), 05 (orientação principal) |
| **Arquivos afetados** | `js/domain.js`/`Domain.gs` (eventos e alunos), `js/ui.js`/`js/app.js` (formulário de banca), `tests/committee.test.cjs` (novo) |

## 1. Situação na v0.1
- A coleção `events` (marcos acadêmicos) tem os estados `Planejado`, `Em instrução`, `Confirmado` e `Cancelado`; os
  campos `type`, `date`, `officialRef`, `relatedEventId` e `participantType`; e `description` livre para a composição.
- Não há resultado estruturado (aprovado ou reprovado), nem banca estruturada, nem tema.
- As solicitações `PROC-012` e `PROC-014` guardam a composição proposta como texto (`committee`).
- Gravam eventos: coordenação e secretaria.

## 2. Modelo de dados

Campos novos em `events`, usados quando `type` é `Qualificação` ou `Defesa`:

| Campo | Tipo | Regra |
|---|---|---|
| `result` | escolha: `Agendada`, `Aprovado`, `Aprovado com ressalvas`, `Reprovado` | Obrigatório para esses tipos. Padrão `Agendada` |
| `workTitle` | texto (até 500) | Obrigatório para esses tipos |
| `committee` | lista estruturada (novo tipo `committee`), até 12 membros | Ver RN2-07.1 |
| `committeeNote` | longo | Justificativa quando a presidência não é do orientador ou quando há outra exceção |
| `committeeWarnings` | lista (calculada pelo domínio, nunca vinda da entrada) | Ver RN2-07.3 |

Cada membro de `committee`:
`{ facultyId?, name, institution, degree: 'Doutorado'|'Mestrado'|'Outro', role: 'Presidente'|'Membro interno'|'Membro externo'|'Suplente' }`.

Campo novo em `students`: `theme` (texto, até 500), o tema da dissertação.

## 3. Regras de negócio

- **RN2-07.1 · Membro.**
  - Com `facultyId`: o docente precisa existir, e `name` e `institution` são preenchidos a partir do cadastro (o que
    vier na entrada é ignorado).
  - Sem `facultyId`: `name` e `institution` são obrigatórios. Mensagem: "Informe nome e instituição de cada membro
    externo."
  - Docente repetido na mesma banca: `INVALID` "O(a) docente já está na banca."
- **RN2-07.2 · Presidência.**
  - Exatamente um `Presidente`: `INVALID` "A banca precisa de um(a) presidente."
  - Se o presidente não for o orientador principal vigente na data do evento, `committeeNote` é obrigatório. Mensagem:
    "Justifique a presidência por docente que não é o(a) orientador(a)."
- **RN2-07.3 · Conferência de composição (sinaliza, não bloqueia).** O domínio calcula `committeeWarnings`, sem
  contar os suplentes:
  - `MENOS_DE_TRES_TITULARES`: menos de 3 membros titulares;
  - `MENOS_DE_TRES_DOUTORES`: menos de 3 titulares com `degree: 'Doutorado'`. O texto lembra que mestres são
    admitidos no profissional mediante a norma aplicável;
  - `SEM_MEMBRO_EXTERNO`: nenhum `Membro externo`, nem docente de outra instituição.

  Os avisos aparecem no formulário e no dossiê como "Composição a conferir: …" e não impedem a gravação, porque a
  composição exigida depende do regime e de Q-007.
- **RN2-07.4 · Datas.**
  - A data do evento não pode ser anterior ao `entryDate` do discente: "A data não pode ser anterior ao ingresso."
  - Defesa não pode ter data anterior à da qualificação aprovada mais recente: "A defesa não pode ser anterior à
    qualificação."
- **RN2-07.5 · Defesa aprovada exige qualificação aprovada.** Uma `Defesa` com `result` `Aprovado` ou `Aprovado com
  ressalvas` exige uma `Qualificação` `Confirmado`, com resultado aprovado, para o mesmo discente. Mensagem:
  "Registre a qualificação aprovada antes de uma defesa aprovada."
- **RN2-07.6 · Resultado não titula.** Registrar defesa aprovada **não altera** `students.status`. A titulação continua
  exigindo ato e `officialRef` (conflito C-06). O dossiê mostra a etapa "Em correção/homologação" (spec 06).
- **RN2-07.7 · Evento confirmado é preservado.**
  - Num evento `Confirmado`, não podem mudar `date`, `result`, `committee`, `workTitle` nem `studentId`. Mensagem:
    "O evento confirmado está preservado. Registre um novo evento vinculado."
  - Para remarcar ou corrigir: cancelar o evento anterior (`Cancelado`, com `description` de motivo) e criar um novo
    com `relatedEventId` apontando para ele.
  - Resultado diferente de `Agendada` exige `officialRef` (ata) para o estado `Confirmado`, como já acontece com
    eventos confirmados.
- **RN2-07.8 · Qualificação mais recente.** Entre várias qualificações não canceladas, vale a mais recente pela data.
  Uma `Reprovado` mais recente que uma aprovação não acontece na prática, mas, se acontecer, vale a mais recente.
- **RN2-07.9 · Tema (A-22).**
  - O domínio exporta `themeOf(student, events)`: devolve `{ text: student.theme, source: 'registrado' }` quando há
    `theme`; senão, o `workTitle` da defesa mais recente não cancelada, com `source: 'título da defesa'`; senão,
    `null`.
  - `theme` é gravado por coordenação e secretaria. O discente vê, mas não edita.

## 4. Requisitos

- **RQ-07.1** Implementar os campos, o tipo `committee` em `normalize` e as regras RN2-07.1 a RN2-07.8 no `validate`
  de `events`.
- **RQ-07.2** Implementar `committeeWarnings` como saída calculada: o valor recebido na entrada é descartado.
- **RQ-07.3** Formulário de banca:
  - lista de membros com botão "Adicionar membro";
  - para cada membro, seletor "Docente do programa" ou "Membro externo";
  - papel e titulação;
  - o orientador principal entra preenchido como `Presidente`;
  - ao criar uma `Defesa`, a tela **sugere** a banca da última qualificação aprovada, com o resultado `Agendada`. A
    sugestão é só no frontend e pode ser alterada.
- **RQ-07.4** Implementar `themeOf` e mostrar o tema no dossiê, com a origem ("registrado" ou "do título da defesa").
- **RQ-07.5** Pendência `QUALIFICACAO_REPROVADA` (consumida pela spec 06): quando a qualificação mais recente é
  `Reprovado`, "Qualificação reprovada em dd/mm/aaaa: novo exame conforme o regime aplicável." (RN-009).
- **RQ-07.6** Atualizar `data.js` com uma qualificação aprovada e uma defesa agendada, com bancas completas.

## 5. Casos de teste (`tests/committee.test.cjs`)

| ID | Cenário | Esperado | RQ/RN |
|---|---|---|---|
| CT-07.1 | Banca com presidente (orientador), 1 interno e 1 externo doutor | Aceita, sem avisos | RN2-07.1–07.3 |
| CT-07.2 | Membro com `facultyId` e nome diferente na entrada | Nome do cadastro prevalece | RN2-07.1 |
| CT-07.3 | Externo sem instituição | `INVALID` | RN2-07.1 |
| CT-07.4 | Mesmo docente duas vezes | `INVALID` | RN2-07.1 |
| CT-07.5 | Sem presidente, ou com dois | `INVALID` | RN2-07.2 |
| CT-07.6 | Presidente não é o orientador e não há `committeeNote` | `INVALID`; com nota, aceito | RN2-07.2 |
| CT-07.7 | 2 titulares e 1 suplente | Aviso `MENOS_DE_TRES_TITULARES`; gravação aceita | RN2-07.3 |
| CT-07.8 | 3 titulares, um com mestrado | Aviso `MENOS_DE_TRES_DOUTORES` | RN2-07.3 |
| CT-07.9 | Sem externo | Aviso `SEM_MEMBRO_EXTERNO` | RN2-07.3 |
| CT-07.10 | `committeeWarnings` falsos enviados na entrada | Descartados e recalculados | RQ-07.2 |
| CT-07.11 | Qualificação antes do ingresso | `INVALID` | RN2-07.4 |
| CT-07.12 | Defesa com data anterior à qualificação aprovada | `INVALID` | RN2-07.4 |
| CT-07.13 | Defesa `Aprovado` sem qualificação aprovada confirmada | `INVALID` | RN2-07.5 |
| CT-07.14 | Defesa aprovada registrada | `students.status` inalterado; nenhum efeito em `students` | RN2-07.6 |
| CT-07.15 | Alterar `result` de evento `Confirmado` | `INVALID` | RN2-07.7 |
| CT-07.16 | Cancelar e criar novo evento com `relatedEventId` | Os dois preservados; o novo é válido | RN2-07.7 |
| CT-07.17 | Resultado `Aprovado` para `Confirmado` sem `officialRef` | `INVALID` | RN2-07.7 |
| CT-07.18 | Duas qualificações (reprovada em março, aprovada em junho) | A vigente é a de junho | RN2-07.8 |
| CT-07.19 | `themeOf` com `theme`; sem `theme` e com defesa; sem nada | Registrado / título da defesa / `null` | RN2-07.9 |
| CT-07.20 | Discente tenta gravar `theme` | `FORBIDDEN` (combina com RQ-04.4) | RN2-07.9 |
| CT-07.21 | Orientador grava evento de banca | `FORBIDDEN` (a proposta segue por solicitação PROC-012/014) | 1 |
| CT-07.22 | Última qualificação reprovada | A pendência `QUALIFICACAO_REPROVADA` é gerada | RQ-07.5 |
