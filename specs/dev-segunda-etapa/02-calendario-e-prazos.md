# 02 · "Hoje" de Brasília, vencimento e soma de meses

| | |
|---|---|
| **Itens de origem** | A-08 ("hoje" de Brasília; prazo vence no dia seguinte) 🔧 · A-09 (soma de meses usando o último dia do mês) 🔧 |
| **Base no dev-inicial** | RN-002 ("calcular prazo… conforme convenção validada"), RN-018 ("datas jurídicas usam calendário local, intervalo e fonte explícitos"), RN-001, Q-004 |
| **Percurso** | HP §5.1, §5.2, §5.7, §10e |
| **Depende de** | 00 |
| **Arquivos afetados** | `js/domain.js`/`Domain.gs`, `js/service.js`, `js/ui.js`, `tests/calendar.test.cjs` (novo) |

## 1. Situação na v0.1
- `domain.today()` subtrai 3 horas fixas de UTC. Funciona hoje porque o Brasil não tem horário de verão desde 2019,
  mas depende dessa premissa. `PPService.today()` já usa `Intl` com `America/Sao_Paulo`.
- `dateInterval(a, b)` calcula a diferença em dias. Não existe soma de meses.
- `derive` considera "Prazo ultrapassado" quando `daysRemaining < 0`, o que já equivale a "vence no dia seguinte".

## 2. Requisitos

### RQ-02.1 · Fonte única do "hoje"
- O domínio exporta `today(now = Date.now())`, que devolve `AAAA-MM-DD` no fuso `America/Sao_Paulo` via
  `Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' })`, e não por deslocamento fixo.
- Todas as regras de prazo usam esse valor ou uma data recebida por parâmetro. `PPService.today` passa a delegar ao
  domínio.
- O teste de igualdade `js/domain.js` = `Domain.gs` continua passando. O runtime V8 do Apps Script tem `Intl` com
  fuso; se a homologação mostrar o contrário, documentar e usar `Utilities.formatDate` só na camada de serviço.

### RQ-02.2 · Funções de calendário puras
O domínio exporta:

| Função | Comportamento |
|---|---|
| `addMonths(isoDate, months)` | Soma meses mantendo o dia. Se o dia não existir no mês de destino, usa o último dia desse mês. Aceita `months` inteiro de −600 a 600; fora disso, `INVALID`. |
| `daysUntil(dueDate, today)` | Dias de `today` até `dueDate` (negativo = atraso). `null` se alguma data for inválida ou vazia. |
| `isOverdue(dueDate, today)` | `true` só quando `today > dueDate`. No próprio dia, `false`. |
| `deadlineStatus(dueDate, today, warnDays)` | `'indeterminado'` (sem data), `'vencido'`, `'proximo'` (`0 ≤ dias ≤ warnDays`) ou `'no_prazo'`. |
| `monthsBetween(start, end)` | `dias ÷ 30,4375`, arredondado a uma casa decimal; `null` se faltar uma das datas. |

### RQ-02.3 · Convenção registrada como regra
- A convenção (vencimento no dia seguinte, último dia do mês, fuso de Brasília) é reconhecida pela regra cujo
  `effect` é `calendario.prazo` (coleção `rules`).
- `derive` devolve `calendarConvention: { status: 'homologada' | 'nao_homologada', ruleId, label }`:
  - com regra `Vigente` aplicável à data: `homologada`, e o rótulo mostra título e versão;
  - sem ela: `nao_homologada`, com o rótulo "Convenção de contagem não homologada (Q-004)".
- O cálculo é o mesmo nos dois casos. Muda só a indicação na tela (spec 06 e spec 11).

### RQ-02.4 · Exibição
- Toda data exibida usa `America/Sao_Paulo` (já é assim em `ui.date`).
- Quantidades usam singular e plural corretos: "1 dia", "2 dias", "1 mês", "2 meses".

## 3. Fora do escopo
Descontar intervalos de trancamento e licença do prazo (RN-002) depende dos processos PROC-017 e PROC-018 e fica
para outra etapa. A função `addMonths` deve ser escrita de forma a aceitar esse desconto depois.

## 4. Casos de teste (`tests/calendar.test.cjs`)

| ID | Entrada | Esperado | RQ |
|---|---|---|---|
| CT-02.1 | `today(Date.parse('2026-11-23T01:30:00Z'))` | `'2026-11-22'` (22h30 em Brasília) | 02.1 |
| CT-02.2 | `today(Date.parse('2026-11-23T03:00:00Z'))` | `'2026-11-23'` | 02.1 |
| CT-02.3 | `isOverdue('2027-03-15', '2027-03-15')` e `isOverdue('2027-03-15', '2027-03-16')` | `false` e `true` | 02.2 |
| CT-02.4 | `daysUntil('2027-03-15', '2027-03-16')` | `-1` | 02.2 |
| CT-02.5 | `addMonths('2024-08-31', 30)` | `'2027-02-28'` (HP §5.7, exemplo 2) | 02.2 |
| CT-02.6 | `addMonths('2024-01-31', 1)` e `addMonths('2025-01-31', 1)` | `'2024-02-29'` e `'2025-02-28'` | 02.2 |
| CT-02.7 | `addMonths('2025-03-15', 24)` | `'2027-03-15'` | 02.2 |
| CT-02.8 | `addMonths('2025-03-31', -1)` | `'2025-02-28'` | 02.2 |
| CT-02.9 | `addMonths('2025-03-15', 601)` / `addMonths('data', 1)` | `INVALID` | 02.2 |
| CT-02.10 | `deadlineStatus('2027-03-15', '2026-12-15', 90)` / `'2026-12-14'` / `'2027-03-16'` / `''` | `proximo` / `no_prazo` / `vencido` / `indeterminado` | 02.2 |
| CT-02.11 | `monthsBetween('2025-03-15', '2027-03-15')` | `24` | 02.2 |
| CT-02.12 | `derive` sem regra `calendario.prazo` vigente | `calendarConvention.status === 'nao_homologada'` | 02.3 |
| CT-02.13 | `derive` com regra `Vigente` de `effect: 'calendario.prazo'` | `homologada`, com `ruleId` | 02.3 |
| CT-02.14 | `js/domain.js` × `Domain.gs` | Arquivos idênticos (teste existente) | 02.1 |
| CT-02.15 | Formatação de quantidades | "1 dia", "3 dias", "1 mês", "4 meses" | 02.4 |
