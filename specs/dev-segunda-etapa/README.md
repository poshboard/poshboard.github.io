# Segunda etapa: especificações de desenvolvimento

Esta pasta especifica o que precisa ser desenvolvido para trazer ao SIGA PPGES as funcionalidades do Percurso
classificadas como **✅ compatíveis** e **🔧 compatíveis com ajuste** no tópico 4 de
[`dev-comparada/COMPARACAO-FUNCIONAL.md`](../dev-comparada/COMPARACAO-FUNCIONAL.md) (itens **A-01 a A-30**).

- **Fonte da verdade:** [`dev-inicial`](../dev-inicial/) e as ADRs em [`adr`](../adr/README.md). Em qualquer
  divergência, vale o dev-inicial.
- **Ponto de partida:** o código da versão 0.1 (commit `02d75ae`): `js/domain.js` (idêntico a
  `google-apps-script/Domain.gs`), `google-apps-script/*.gs`, `js/*.js` e `tests/*.test.cjs`.
- **Fora do escopo desta etapa:** os conflitos ⛔ (C-01 a C-22), as adições ➕ (X-01 a X-21) e as lacunas ➖. Eles só
  aparecem aqui quando um item A-xx depende deles. Nesse caso, a dependência é citada e não implementada.

> **Regra obrigatória:** nenhum requisito desta pasta está pronto sem os testes automatizados descritos na própria
> spec, todos passando em `node --test`. Veja [00-diretrizes-de-desenvolvimento-e-testes.md](00-diretrizes-de-desenvolvimento-e-testes.md).

## Documentos

| Spec | Tema | Itens A-xx | Onda |
|---|---|---|---|
| [00](00-diretrizes-de-desenvolvimento-e-testes.md) | Diretrizes de desenvolvimento, testes e Definição de Pronto | Todos | 0 |
| [01](01-identidade-sessao-e-papeis.md) | Identidade, domínio, sessão, papel ativo e reautenticação | A-01, A-02, A-03, A-06, A-07 | 1 |
| [02](02-calendario-e-prazos.md) | "Hoje" de Brasília, vencimento e soma de meses | A-08, A-09 | 1 |
| [03](03-catalogos.md) | Disciplinas, linhas de pesquisa, veículos e Qualis | A-17, A-18, A-19, A-20 | 1 |
| [04](04-escopo-de-docentes-e-dados-pessoais.md) | Escopo de docente e orientação; dados pessoais do discente | A-04, A-05 | 2 |
| [05](05-orientacao-e-cadastros-preservados.md) | Histórico de orientação; inativação de docente; preservação do discente | A-13, A-14, A-15 | 2 |
| [06](06-situacao-alertas-e-pendencias.md) | Situação calculada em eixos, alertas gerenciais e pendências | A-10, A-11, A-12 | 3 |
| [07](07-bancas-e-tema.md) | Banca estruturada e tema do trabalho | A-21, A-22 | 2 |
| [08](08-producao-visibilidade-e-motivo.md) | Visibilidade da produção confirmada e motivo das alterações da coordenação | A-28, A-29 | 3 |
| [09](09-pedido-de-acesso.md) | Pedido de acesso (associação de conta a vínculo) | A-16 | 3 |
| [10](10-auditoria-e-privacidade.md) | Auditoria de leitura, consulta, exportação e higiene de dados | A-23, A-24, A-25 | 3 |
| [11](11-painel-e-lista-de-discentes.md) | Painel gerencial e lista de discentes | A-26, A-27 | 4 |
| [12](12-importacao-legada.md) | Importação dos sistemas antigos (SAGA, Poshboard) | A-30 | 4 |

## Ordem de implementação (ondas)

As ondas seguem as dependências: uma spec só começa quando as specs de que ela depende estão prontas, com testes.

```mermaid
flowchart LR
  S00[00 Diretrizes] --> S01[01 Identidade]
  S00 --> S02[02 Calendário]
  S00 --> S03[03 Catálogos]
  S01 --> S04[04 Escopo e dados pessoais]
  S01 --> S05[05 Orientação]
  S03 --> S07[07 Bancas e tema]
  S05 --> S07
  S02 --> S06[06 Situação e alertas]
  S05 --> S06
  S07 --> S06
  S03 --> S08[08 Produção]
  S04 --> S08
  S10 --> S08
  S01 --> S09[09 Pedido de acesso]
  S05 --> S09
  S01 --> S10[10 Auditoria]
  S06 --> S11[11 Painel e lista]
  S04 --> S11
  S03 --> S12[12 Importação legada]
  S05 --> S12
  S10 --> S12
```

| Onda | Specs | Resultado ao final da onda |
|---|---|---|
| 0 | 00 | Diretrizes acordadas |
| 1 | 01, 02, 03 | Sessão e reautenticação, calendário e catálogos, todos com testes |
| 2 | 04, 05, 07 | Dados pessoais, histórico de orientação e bancas estruturadas |
| 3 | 06, 08, 09, 10 | Situação em eixos, produção do programa, pedido de acesso e auditoria completa |
| 4 | 11, 12 | Painel GER, lista de discentes e importação legada |

Dentro de uma onda, as specs podem ser feitas em paralelo. A 08 pode começar junto com a 10, desde que o campo
`reason` da auditoria seja combinado entre as duas.

## Rastreabilidade: item de origem → spec

| A-xx | Spec | A-xx | Spec | A-xx | Spec |
|---|---|---|---|---|---|
| A-01 | 01 | A-11 | 06 | A-21 | 07 |
| A-02 | 01 | A-12 | 06 | A-22 | 07 |
| A-03 | 01 | A-13 | 05 | A-23 | 10 |
| A-04 | 04 | A-14 | 05 | A-24 | 10 |
| A-05 | 04 | A-15 | 05 | A-25 | 10 |
| A-06 | 01 | A-16 | 09 | A-26 | 11 |
| A-07 | 01 | A-17 | 03 | A-27 | 11 |
| A-08 | 02 | A-18 | 03 | A-28 | 08 |
| A-09 | 02 | A-19 | 03 | A-29 | 08 |
| A-10 | 06 | A-20 | 03 | A-30 | 12 |

## O que já existe na v0.1 e só ganha testes ou ajustes pequenos

A-01 (revalidação a cada chamada), A-02 (domínio), A-03 (conta sem vínculo), A-04 (escopo do orientador), A-14 e
A-15 (sem exclusão) e A-23 (auditoria no mesmo lote) já funcionam no código atual. Para eles, as specs pedem
principalmente **testes que hoje faltam** e pequenos ajustes de regra. Os demais itens são desenvolvimento novo.

## Convenções destas specs

- **Identificadores.** `RQ-<spec>.<n>` para requisitos, `RN2-<spec>.<n>` para regras de negócio desta etapa e
  `CT-<spec>.<n>` para casos de teste. Os IDs são permanentes: um item removido fica marcado como "retirado" e o
  número não é reaproveitado.
- **Linguagem.** "Deve" indica obrigação; "pode" indica opção da implementação.
- **Rastreabilidade.** Cada spec cita o item A-xx de origem, os IDs do dev-inicial (RN, RF, ENT, PROC, CA, ADR) e,
  quando houver, o capítulo do Percurso (`HP §x`).
- **Mensagens.** Os textos citados entre aspas são os que aparecem na tela. Podem receber revisão de redação, mas
  sem mudar o sentido.
- **Dados de teste.** Sempre sintéticos (domínio `exemplo.invalid` ou `universidade.example`), como já fazem os
  testes da v0.1.

## Questões que bloqueiam partes desta etapa

| Questão | Bloqueia | Enquanto pendente |
|---|---|---|
| Q-001 / Q-004: regime, prazo de qualificação do v4 e convenção de contagem | 02, 06 | O prazo que depende da regra aparece como "indeterminado" e a convenção é exibida como "não homologada". |
| Q-003: catálogo e código AL5130 repetido | 03 | O catálogo aceita uma versão curricular e sinaliza códigos repetidos. |
| Q-008: estratos e ciclo da classificação | 03, 08 | A classificação é guardada com ciclo e fonte e não entra em cálculo automático. |
| Q-009: retenção, logs e dados sensíveis | 10 | Só dados sintéticos; a retenção é configurada, mas não executada. |
| Formato dos extratos SAGA e Poshboard | 12 | O importador tem um mapeamento configurável e roda apenas em homologação. |
