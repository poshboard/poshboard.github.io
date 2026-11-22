# 06 · Situação calculada em eixos, alertas gerenciais e pendências

| | |
|---|---|
| **Itens de origem** | A-10 (situação calculada, nunca digitada) 🔧 · A-11 (alertas de prazo vencido, qualificação atrasada e prazo próximo) 🔧 · A-12 (pendências em frases curtas) ✅ |
| **Base no dev-inicial** | RN-021 (eixos: situação oficial, etapa, prazo, risco), RN-018 (falta de dados = indeterminado; risco não dispara sanção), RN-001, RN-002, RF-002, RF-009, GER-001, 08 (projeções reconstruíveis), CA-009 |
| **Percurso** | HP §3 (Situação do discente), §5.3, §5.7 |
| **Depende de** | 02 (calendário), 05 (orientação e docente inativo), 07 (resultado de qualificação e defesa; tema) |
| **Arquivos afetados** | `js/domain.js`/`Domain.gs` (`derive`, coleção `rules`), `js/ui.js`/`js/app.js` (dossiê e etiquetas), `tests/situation.test.cjs` (novo); ajuste de testes existentes de `derive` |

## 1. Situação na v0.1
- `students.status` (`Em matrícula`, `Regular`, `Trancado`, `Concluinte`, `Titulado`, `Desligado`) é **gravado** e
  exige `officialRef` para `Trancado`, `Desligado` e `Titulado`.
- `derive().dossiers[]` devolve `state` com um rótulo único: "Prazo indeterminado", "Prazo ultrapassado", "Prazo
  próximo" (≤ 30 dias fixos) ou "Em acompanhamento".
- `students.dueDate` é o prazo registrado. A prorrogação deferida o atualiza, com `dueDateRef` (efeito da decisão
  `PROC-016`).
- Não existe prazo de qualificação, etapa calculada, nem pendências em frase.

## 2. Princípios
1. **A situação oficial é gravada por ato ou importação** (RN-021). Ela não é inferida.
2. **Tudo o mais é calculado a cada leitura**: etapa, prazo, risco e pendências. Nada disso é gravado.
3. **Faltou dado, aparece "indeterminado"** (RN-018). Nunca se mostra "em dia" por omissão.
4. Os alertas são **indicadores gerenciais (GER)**: não disparam sanção nem mudam a situação.

## 3. Parâmetros versionados (coleção `rules`)

A coleção `rules` ganha os campos numéricos `months` e `days` (tipo `amount`), usados pelos efeitos:

| `effect` | Campo usado | Significado | Sem regra vigente |
|---|---|---|---|
| `prazo.conclusao` | `months` | Meses do ingresso até o prazo ordinário | Usa só `students.dueDate`; sem ele, "indeterminado" |
| `prazo.qualificacao` | `months` | Meses do ingresso até o prazo de qualificação | Prazo de qualificação "indeterminado" (Q-004) |
| `alerta.prazo` | `days` | Antecedência do alerta "prazo próximo" | 90 dias, com o rótulo "padrão do sistema" |
| `calendario.prazo` | — | Convenção de contagem (spec 02) | "não homologada" |

- **Regra aplicável:** `status: 'Vigente'`; `effectiveFrom ≤ data de referência ≤ effectiveUntil` (vazio =
  aberto); `cohort` vazio ou igual a `students.cohort`.
- **Data de referência:** para os prazos, `students.entryDate`; para o alerta, a data atual.
- A validação de regras já impede regras vigentes sobrepostas para o mesmo `effect` e coorte (`checkRule`).
  `months` é obrigatório para os efeitos `prazo.*` e `days` para `alerta.prazo`, sempre inteiros e maiores que zero.

## 4. Requisitos

### RQ-06.1 · Eixos do dossiê
`derive().dossiers[]` passa a devolver, para cada discente visível:

```text
{
  studentId,
  officialStatus: { value, ref, hasProof },
  stage: { code, label },
  deadline: { dueDate, kind, source, daysRemaining, qualificationDue, qualificationKind },
  risk: { alerts: [...], onTrack },
  pendencies: [{ code, text, source }],
  monthsEnrolled,
  convention              // da spec 02
}
```

- `officialStatus.value` = `students.status`. `hasProof` = existe `officialRef` (ou o status é `Em matrícula` ou
  `Regular` com origem importada).
- Os campos atuais (`daysRemaining`, `state`, `risk`) continuam existindo **só enquanto a tela da v0.1 depender
  deles**. O teste antigo que usa `risk` como "≤ 30 dias" deve ser atualizado para a nova regra (90 dias padrão ou
  regra vigente).

### RQ-06.2 · Etapa (`stage`)
Considera só eventos não cancelados e, para Qualificação e Defesa, o `result` (spec 07). A primeira condição
verdadeira define a etapa:

| Ordem | Condição | `code` | Rótulo |
|---|---|---|---|
| 1 | `status` = `Desligado` | `desligado` | Desligado |
| 2 | `status` = `Titulado` | `titulado` | Titulado |
| 3 | `status` = `Trancado` | `trancado` | Trancado |
| 4 | Defesa `Confirmado` com resultado aprovado | `em_correcao` | Em correção/homologação |
| 5 | Defesa com resultado `Agendada` | `defesa_agendada` | Defesa agendada |
| 6 | Qualificação vigente (RN2-07.8) aprovada | `qualificado` | Qualificado |
| 7 | Plano `Aprovado` | `cursando` | Cursando, com plano aprovado |
| 8 | Nenhuma das anteriores | `ingressante` | Ingressante, sem plano aprovado |

### RQ-06.3 · Prazo (`deadline`)
- `dueDate`:
  - `students.dueDate`, se houver; `kind` = `prorrogado` quando `dueDateRef` existe, senão `registrado`; `source` =
    `dueDateRef` ou `officialRef`;
  - sem ele, `addMonths(entryDate, rule.months)` da regra `prazo.conclusao` aplicável; `kind` = `calculado`;
    `source` = "Regra <título> <versão>";
  - sem nenhum dos dois: `kind` = `indeterminado`.
- `qualificationDue`: `addMonths(entryDate, months)` da regra `prazo.qualificacao` aplicável. Prorrogações **não**
  mudam esse prazo. Sem regra, `qualificationKind` = `indeterminado`.
- `daysRemaining` = `daysUntil(dueDate, hoje)`.

### RQ-06.4 · Alertas (`risk`)
Calculados **só** quando `officialStatus.value` é `Em matrícula`, `Regular` ou `Concluinte`. Para os demais status,
`alerts` fica vazio e `onTrack` é `null`.

| Código | Condição |
|---|---|
| `PRAZO_VENCIDO` | `isOverdue(dueDate, hoje)` |
| `QUALIFICACAO_ATRASADA` | Sem qualificação vigente aprovada, com `qualificationDue` conhecido e `isOverdue(qualificationDue, hoje)` |
| `PRAZO_PROXIMO` | Não vencido e `0 ≤ daysRemaining ≤ antecedência` (regra `alerta.prazo`, ou 90) |
| `DADOS_INCOMPLETOS` | `deadline.kind` = `indeterminado`, ou `qualificationKind` = `indeterminado` sem qualificação aprovada |

`onTrack`:
- `true` quando não há `PRAZO_VENCIDO`, nem `QUALIFICACAO_ATRASADA`, nem `DADOS_INCOMPLETOS`;
- `false` quando há `PRAZO_VENCIDO` ou `QUALIFICACAO_ATRASADA`;
- `null` (indeterminado) quando só há `DADOS_INCOMPLETOS`.

Um discente pode estar ao mesmo tempo `onTrack = true` e com `PRAZO_PROXIMO`.

### RQ-06.5 · Pendências (`pendencies`)
Frases curtas, **só para status ativo** (como em RQ-06.4), cada uma com `code`, `text` e `source` (origem
explicável, RF-002), nesta ordem:

| Código | Texto | `source` |
|---|---|---|
| `PRAZO_VENCIDO` | "Prazo de conclusão vencido há N dia(s)" | Fonte do prazo |
| `PRAZO_PROXIMO` | "Prazo de conclusão em N dia(s)" | Fonte do prazo e da antecedência |
| `QUALIFICACAO_ATRASADA` | "Qualificação atrasada desde dd/mm/aaaa" | Regra `prazo.qualificacao` |
| `QUALIFICACAO_REPROVADA` | Ver RQ-07.5 | Evento da qualificação |
| `SEM_PLANO` | "Sem plano de trabalho aprovado" | — |
| `TEMA_NAO_REGISTRADO` | "Tema da dissertação não registrado" (qualificado e `themeOf` = `null`) | — |
| `ORIENTADOR_INATIVO` | "Orientador(a) principal inativo(a): designação pendente" | `orientationsWithInactiveFaculty` (spec 05) |
| `SITUACAO_SEM_COMPROVANTE` | "Situação acadêmica sem comprovante oficial" (`hasProof` = `false`) | — |
| `DADOS_INCOMPLETOS` | "Prazo indeterminado: falta <data de ingresso / prazo registrado / regra de prazo>" | — |

A quantidade usa o singular ou plural correto (spec 02, RQ-02.4).

### RQ-06.6 · Meses no programa
`monthsEnrolled` = `monthsBetween(entryDate, fim)`, onde `fim` é a data atual para ativos ou a data do ato de
titulação ou desligamento (`graduationDate`, ou a data do evento oficial), quando houver. Sem `entryDate`: `null`.

### RQ-06.7 · Exibição
- O topo do dossiê mostra a etiqueta da situação oficial, a etapa e as etiquetas de alerta ("Prazo vencido",
  "Qualificação atrasada", "Prazo nos próximos dias", "Dados incompletos" ou "Em dia"), seguidas da lista de
  pendências.
- Todo alerta tem o selo **GER** e o tooltip "Indicador gerencial. Não altera a situação acadêmica."
- A convenção de contagem (spec 02) aparece ao lado do prazo.
- Uma pendência sensível nunca expõe o motivo de licença ou de saúde (CA-009): os textos acima não incluem motivos.

## 5. Casos de teste (`tests/situation.test.cjs`, data fixa)

Exemplos derivados de HP §5.7, com as regras `prazo.conclusao` = 24 meses, `prazo.qualificacao` = 12 meses e
`alerta.prazo` = 90 dias, vigentes para a coorte do teste.

| ID | Cenário | Esperado | RQ |
|---|---|---|---|
| CT-06.1 | Ingresso 2025-03-15, sem `dueDate`, regra de 24 meses; hoje 2026-11-22 | `dueDate` 2027-03-15, `kind: calculado`, `daysRemaining` 113, sem `PRAZO_PROXIMO` | 06.3, 06.4 |
| CT-06.2 | O mesmo, hoje 2026-12-15 | `PRAZO_PROXIMO`; pendência "Prazo de conclusão em 90 dias" | 06.4, 06.5 |
| CT-06.3 | O mesmo, hoje 2027-03-15 / 2027-03-16 | Sem vencimento / `PRAZO_VENCIDO` e "vencido há 1 dia" | 06.4, 06.5 |
| CT-06.4 | Sem qualificação, regra de 12 meses, hoje 2026-03-16 | `QUALIFICACAO_ATRASADA`; "Qualificação atrasada desde 15/03/2026" | 06.4, 06.5 |
| CT-06.5 | Sem regra `prazo.qualificacao` | `qualificationKind: indeterminado`; `DADOS_INCOMPLETOS`; `onTrack: null` | 06.3, 06.4 |
| CT-06.6 | `dueDate` registrado com `dueDateRef` (prorrogação) | `kind: prorrogado`; `source` = referência do ato | 06.3 |
| CT-06.7 | A prorrogação não muda o prazo de qualificação | `qualificationDue` igual ao caso sem prorrogação | 06.3 |
| CT-06.8 | Status `Titulado` com prazo vencido | `alerts` vazio, `onTrack: null`, sem pendências | 06.4, 06.5 |
| CT-06.9 | Status `Desligado` / `Trancado` | Etapa correspondente; sem alertas | 06.2, 06.4 |
| CT-06.10 | Defesa aprovada confirmada, status `Regular` | Etapa `em_correcao` (não titulado) | 06.2 |
| CT-06.11 | Defesa `Agendada` | Etapa `defesa_agendada` | 06.2 |
| CT-06.12 | Plano aprovado, sem qualificação | Etapa `cursando` | 06.2 |
| CT-06.13 | Nada registrado | Etapa `ingressante`; pendência `SEM_PLANO` | 06.2, 06.5 |
| CT-06.14 | Qualificado, sem tema e sem defesa | `TEMA_NAO_REGISTRADO` | 06.5 |
| CT-06.15 | Orientador principal inativo | `ORIENTADOR_INATIVO` | 06.5 |
| CT-06.16 | `Regular` sem `officialRef` e sem origem importada | `SITUACAO_SEM_COMPROVANTE` | 06.5 |
| CT-06.17 | Regra `alerta.prazo` de 60 dias vigente | O limite de "próximo" passa a 60 | 06.4 |
| CT-06.18 | Duas regras vigentes de coortes diferentes | Cada discente usa a da sua coorte | 3 |
| CT-06.19 | Regra `prazo.conclusao` sem `months` | `INVALID` | 3 |
| CT-06.20 | `monthsEnrolled` de 2025-03-15 até 2026-11-22 | `20.3` | 06.6 |
| CT-06.21 | Orientador chama `derive` | Só dossiês dos próprios orientandos | 06.1 |
| CT-06.22 | Pendência de discente com licença (PROC-018) registrada | Nenhum texto menciona a licença ou o motivo | 06.7 |
| CT-06.23 | Testes antigos de `derive` | Atualizados e passando com a nova regra | 06.1 |
