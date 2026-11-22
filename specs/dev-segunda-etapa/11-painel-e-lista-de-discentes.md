# 11 · Painel gerencial e lista de discentes

| | |
|---|---|
| **Itens de origem** | A-26 (painel da coordenação e do docente) 🔧 · A-27 (lista de discentes com filtros e ordenação por urgência) ✅ |
| **Base no dev-inicial** | 12 (GER-001, GER-004; marcar GER na interface e documentar denominador e data de corte), RF-009, RF-010, 06 (paginação em listas operacionais), 13 (filtros por risco; WCAG; 360 px), RN-018 |
| **Percurso** | HP §4.9, §4.14 |
| **Depende de** | 06 (eixos, alertas e pendências), 05 (orientação principal), 04 (`displayName`) |
| **Arquivos afetados** | `js/domain.js`/`Domain.gs` (`derive` e funções de lista), `js/ui.js` (`overview` e tabela de discentes), `js/app.js`, `tests/dashboard.test.cjs` (novo) |

## 1. Situação na v0.1
- A "Visão geral" (`UI.overview`) mostra contagens de `derive().counts`, entre elas `risks` (≤ 30 dias).
- A página "Discentes" é uma tabela genérica de coleção, com busca textual e paginação (`tablePage`). Não há filtro
  por situação ou orientação, nem ordenação por urgência.
- A página "Indicadores e CAPES" mostra a projeção `capes`.

## 2. Requisitos

### RQ-11.1 · Indicadores gerenciais do painel (A-26)
`derive()` passa a devolver `management.indicators[]`, cada um no formato
`{ id, label, value, denominator, cutoffDate, method, filter }`, calculado sobre o **escopo visível** do usuário:

| `id` | Rótulo | `value` | `denominator` | `filter` |
|---|---|---|---|---|
| `GER-001.1` | Discentes ativos | Status `Em matrícula`, `Regular` ou `Concluinte` | Todos os vínculos visíveis | `ativos` |
| `GER-001.2` | Em dia | `onTrack === true` | Ativos | `em_dia` |
| `GER-001.3` | Prazo vencido | Alerta `PRAZO_VENCIDO` | Ativos | `prazo_vencido` |
| `GER-001.4` | Qualificação atrasada | Alerta `QUALIFICACAO_ATRASADA` | Ativos | `qualificacao_atrasada` |
| `GER-001.5` | Prazo nos próximos dias | Alerta `PRAZO_PROXIMO` | Ativos | `prazo_proximo` |
| `GER-001.6` | Dados incompletos | Alerta `DADOS_INCOMPLETOS` | Ativos | `dados_incompletos` |
| `GER-001.7` | Orientação com docente inativo | Pendência `ORIENTADOR_INATIVO` | Ativos | `orientador_inativo` |

- `cutoffDate` é a data de referência do cálculo ("hoje" em Brasília ou a data informada).
- `method` é um texto curto, por exemplo: "Contagem de vínculos ativos com alerta de prazo vencido, conforme spec 06.
  Indicador gerencial."
- A manchete do painel é montada desses valores: "N discentes ativos. X em dia, Y com prazo vencido e Z com
  qualificação atrasada." Quando há `DADOS_INCOMPLETOS`, acrescenta "W com dados incompletos."

### RQ-11.2 · Resumo por orientador (staff)
- `management.byAdvisor[]` (só para `coordenacao` e `secretaria`): para cada docente com orientação principal ativa,
  os campos `ativos`, `em dia`, `prazo vencido`, `qualificação atrasada` e `dados incompletos`.
- Conta **só a orientação principal**.
- Ordem: mais casos de prazo vencido primeiro, depois mais ativos, depois o nome.
- O campo `workload` da v0.1 continua até a tela migrar.

### RQ-11.3 · Escopo do painel
- `coordenacao` e `secretaria`: todo o programa.
- `orientador`: só os próprios orientandos (escopo do `derive`). O resumo por orientador não aparece.
- `coorientador`: só os discentes com coorientação ativa e escopo `plans`.
- `discente`, `docente` sem orientação, `capes`, `egresso` e `administrador`: o painel gerencial não aparece. A
  "Visão geral" desses papéis continua como na v0.1.

### RQ-11.4 · Apresentação GER
- Cada cartão mostra o selo **GER**, o valor e, em texto menor, "de <denominador> · em dd/mm/aaaa".
- O texto explicativo do método fica no tooltip ou no "i" acessível por teclado.
- Os cartões **clicáveis** levam à lista de discentes com o `filter` correspondente aplicado (RQ-11.5).
- O painel gerencial fica separado de "Indicadores e CAPES": nenhum indicador GER aparece na página CAPES, e o
  contrário também vale.

### RQ-11.5 · Lista de discentes (A-27)
O domínio (ou um módulo puro testável) exporta `listStudents(dossiers, records, criteria, user)`, que devolve
`{ items, total, page, pages }`.

**Critérios:**

| Critério | Valores |
|---|---|
| `query` | Busca por nome (inclusive o nome social), nome civil ou matrícula, sem diferença de acento ou maiúscula |
| `situation` | `todos` (padrão), `ativos`, `em_dia`, `prazo_vencido`, `qualificacao_atrasada`, `prazo_proximo`, `dados_incompletos`, `orientador_inativo`, `trancados`, `titulados`, `desligados` |
| `advisorId` | Orientação principal **ou** coorientação ativa do docente |
| `cohort` | Coorte |
| `lineId` | Linha (spec 03) |
| `page` | Página, 25 itens por página |

**Ordenação padrão:**
1. prazo vencido, do mais atrasado ao menos atrasado;
2. depois, os demais ativos, por menos dias até o prazo;
3. depois, os ativos com prazo indeterminado;
4. depois, os não ativos (trancados, titulados, desligados);
5. desempate por `displayName` (ordem alfabética em português, `localeCompare('pt-BR')`).

**Cada item contém:** nome exibido, nível/coorte e matrícula, orientação principal, etapa, prazo (data e dias),
etiquetas de alerta e a primeira pendência.

**Lista vazia:** "Nenhum discente com esses filtros."

**Estado na URL:** os filtros ficam no hash (`#students?situation=prazo_vencido&page=2`), para que o recorte do painel
possa ser compartilhado e o botão Voltar funcione.

### RQ-11.6 · Acessibilidade
- A tabela tem cabeçalhos `th` com `scope`.
- A ordenação ativa é anunciada por `aria-sort`.
- As etiquetas de alerta têm texto, e não só cor.
- Com 360 px de largura, a tabela vira uma lista de cartões, sem rolagem horizontal da página.

## 3. Casos de teste (`tests/dashboard.test.cjs`, data fixa)

Fixture com 8 discentes: 2 vencidos (−40 e −3 dias), 1 próximo (20 dias), 2 em dia, 1 indeterminado, 1 titulado e
1 trancado. Dois orientadores, um coorientador e uma coorte.

| ID | Cenário | Esperado | RQ |
|---|---|---|---|
| CT-11.1 | Indicadores da coordenação | Ativos 6, em dia 3, vencido 2, próximo 1, dados incompletos 1; denominador 6 | 11.1 |
| CT-11.2 | Todo indicador tem `denominator`, `cutoffDate` e `method` | Nenhum campo vazio | 11.1, 11.4 |
| CT-11.3 | Manchete | "6 discentes ativos. 3 em dia, 2 com prazo vencido e 0 com qualificação atrasada. 1 com dados incompletos." | 11.1 |
| CT-11.4 | Orientador A chama `derive` | Indicadores só dos orientandos de A; sem `byAdvisor` | 11.3 |
| CT-11.5 | Discente chama `derive` | Sem `management` | 11.3 |
| CT-11.6 | `byAdvisor` | Ordem: mais vencidos primeiro; conta só a orientação principal | 11.2 |
| CT-11.7 | `listStudents` sem critérios | Ordem: −40, −3, 20 dias, em dia (por dias), indeterminado, trancado/titulado | 11.5 |
| CT-11.8 | `situation=prazo_vencido` | 2 itens | 11.5 |
| CT-11.9 | `advisorId` de quem só é coorientador de um discente | Esse discente aparece | 11.5 |
| CT-11.10 | `query='joao'` para "João"; `query` com a matrícula | Encontra os dois | 11.5 |
| CT-11.11 | `query` com o nome civil de quem tem nome social | Encontra; o item exibe o nome social | 11.5 |
| CT-11.12 | 30 discentes, `page=2` | 5 itens, `pages: 2` | 11.5 |
| CT-11.13 | Filtro sem resultado | `items: []`; a tela mostra "Nenhum discente com esses filtros." | 11.5 |
| CT-11.14 | Hash `#students?situation=prazo_vencido` | Critério reconstruído a partir da URL (função pura `parseListHash`) | 11.5 |
| CT-11.15 | Indicadores CAPES (`derive().capes`) | Sem nenhum `id` começando por `GER` | 11.4 |
| CT-11.16 | Empate de dias | Desempate alfabético em pt-BR ("Álvaro" antes de "Bruno") | 11.5 |
