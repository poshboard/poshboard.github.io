# Comparação funcional: dev-inicial × dev-comparacao

> **Fonte da verdade:** [`specs/dev-inicial`](../dev-inicial/) (com [`specs/README.md`](../README.md) e
> [`specs/adr/README.md`](../adr/README.md), que ela referencia).
> **Objeto comparado:** [`specs/dev-comparacao/HISTORIA-DO-PERCURSO.md`](../dev-comparacao/HISTORIA-DO-PERCURSO.md)
> (engenharia reversa do sistema "Percurso", que é o que se quer implementar).
> **Objetivo:** antes de implementar o que está no dev-comparacao, saber o que entra como está, o que entra com
> ajuste, o que não pode entrar porque contraria a fonte da verdade e o que falta.
>
> Data da análise: 22/11/2026.

## 0. Legenda

| Marca | Significado |
|---|---|
| ✅ | **Compatível.** Pode ser implementado como o dev-comparacao descreve. |
| 🔧 | **Compatível com ajuste.** A ideia cabe, mas a regra, o dado ou a autoridade precisa mudar para respeitar o dev-inicial. |
| ⛔ | **Conflito: não pode ser implementado como está.** Contraria uma regra, decisão (ADR) ou fronteira da fonte da verdade. |
| ➕ | **Só no dev-comparacao.** O dev-inicial não trata do assunto, mas também não o proíbe (é uma adição). |
| ➖ | **Só no dev-inicial.** O dev-comparacao não tem; continua sendo exigido pela fonte da verdade. |
| ❓ | **Depende de questão aberta** (Q-xxx do dev-inicial ou pergunta do dev-comparacao). |

Referências: `HP §x` = capítulo do HISTORIA-DO-PERCURSO; `RN`, `RF`, `ENT`, `PROC`, `CA`, `ADR`, `Q` = IDs do dev-inicial.

---

## 1. Natureza dos dois documentos

A diferença mais importante não está numa regra, mas no tipo de documento.

| Aspecto | dev-inicial (fonte da verdade) | dev-comparacao (Percurso) |
|---|---|---|
| O que é | Especificação **proposta**, normativa, rastreada a fontes (regimento v4, Res. 295/2020, INs, atas, ficha CAPES). | Descrição **do que um sistema já em funcionamento faz**, obtida por engenharia reversa. |
| Programa | PPGES, **Mestrado Profissional** em Engenharia de Software, Unipampa Alegrete. Doutorado só com autorização própria. | "Um Programa de Pós-Graduação" com **mestrado e doutorado**. |
| Abrangência | 35 processos (seleção ao pós-doutorado), CAPES/Sucupira, conciliação com GURI/SEI. | Acompanhamento de prazos, orientação, tarefas, produção e troca de coordenação. |
| Modelo de decisão | Pedido → instrução → parecer → **decisão de autoridade competente (Conselho, coordenação, comissão)** → ato (ata/SEI) → efeito → conciliação. | A **coordenação (ou a orientação) registra diretamente** o fato; o sistema calcula o resto. |
| Autoridade dos dados | GURI = vida acadêmica oficial; SEI = atos; Sucupira = CAPES. A aplicação **espelha e concilia**. | O próprio sistema é a fonte: o que se digita nele é o dado. |
| Regras | Versionadas por regime, coorte e vigência; aprovação por segunda pessoa; simulação (RN-001, ADR-004). | Parâmetros únicos, editáveis pela coordenação, valem na hora para todos. |
| Identidade | Conta Google institucional (`sub`), sessão revogável (ADR-006). | E-mail institucional + **senha própria**, códigos de 4 palavras. |
| Plataforma | GitHub Pages + Apps Script + Sheets + Drive (ADR-001/002/003). | Independente de tecnologia (o texto pede reconstrução em Google Workspace). |

**Consequência prática:** o Percurso é um bom **núcleo operacional** (prazos, tarefas, produção, painel,
continuidade da coordenação), mas trata como "registro direto" muita coisa que, na fonte da verdade, é
**efeito de um ato** ou **espelho de um sistema oficial**. Quase todos os conflitos abaixo vêm daí.

---

## 2. Resumo executivo

- **Conflitos que impedem implementar como está (⛔): 22.** Os de maior impacto são:
  1. login com senha própria e códigos de acesso, contra a identidade Google por `sub` (C-01);
  2. doutorado ativo, sendo que o programa é mestrado profissional (C-02);
  3. prazos globais editáveis "na hora", sem regime, coorte ou vigência (C-03);
  4. decisões acadêmicas tomadas pela coordenação sem ato, ata ou Conselho (C-05);
  5. "titulado = defesa aprovada", sendo que defesa e homologação são eventos distintos (C-06);
  6. sucessão da coordenação por código de posse, com sucessor que não precisa ser docente, contra a eleição pelo Conselho entre permanentes (C-16).
- **Adições do Percurso que podem entrar (➕/✅/🔧):** legado de mandato, etapas de publicação de artigo,
  "Minhas pendências", árvore de docentes, perfil do docente, painel com recortes, detalhes por tipo de produção,
  normalização de DOI/ISSN, regras de calendário (último dia do mês, prazo que vence no dia seguinte, "hoje" de Brasília).
- **O que falta no Percurso e continua obrigatório (➖):** dos 7 processos do MVP do dev-inicial (PROC-004, 005,
  007, 008, 016, 020, 024), o Percurso cobre parcialmente 4 e **não tem** crédito por produção (PROC-008), migração de
  regime (PROC-020) e Conselho/pauta/referendo/recurso (PROC-024). Também não tem evidências no Drive,
  conciliação GURI/SEI/Sucupira, saldo por rubrica, papéis de secretaria/conselho/comissão nem CAPES.

---

## 3. Conflitos (⛔): o que o dev-comparacao tem e não poderia ter

Para cada conflito: o que diz cada lado e **como tratar** para que a implementação respeite a fonte da verdade.

### C-01 · Identidade, login e senha própria ⛔
- **dev-inicial:** identidade por `sub` Google, domínio validado, sessão opaca revogável, sem persistência no
  navegador, papéis consultados a cada chamada (ADR-006, RF-001, ENT-001, 10, 11, 14). E-mail é **mutável**;
  a chave é o `sub`.
- **dev-comparacao:** e-mail + senha (8–128 caracteres), troca de senha, código de primeiro acesso e "esqueci a
  senha" de 4 palavras, contador de 5 erros e bloqueio de 15 minutos, mensagem neutra de credencial (HP §2.1,
  §4.2, §4.4, §4.5, §8). A pergunta 9 do próprio HP diz que "vale o comportamento atual (senha)", o que **inverte a
  prioridade** definida aqui.
- **Como tratar:** não implementar senha, troca de senha, código de primeiro acesso nem bloqueio de login. O login
  passa a ser Google Identity Services. Mantêm-se do Percurso: exigência de domínio institucional, papel calculado a
  cada chamada e "conta sem vínculo não vê nada".

### C-02 · Doutorado como nível ativo ⛔
- **dev-inicial:** o PPGES é mestrado profissional. A proposta de doutorado foi aprovada pelo Conselho, mas oferta e
  regras dependem de autorização própria (01, README).
- **dev-comparacao:** mestrado e doutorado com 48 meses, qualificação em 30 meses e 36 créditos (HP §3, §5.2).
- **Como tratar:** só o mestrado fica ativo. O doutorado pode existir como regime **cadastrado e inativo**, sem
  parâmetros aplicados, até haver ato (RN-001).

### C-03 · Parâmetros de prazo e de créditos globais, editáveis "na hora" ⛔
- **dev-inicial:** a regra é um registro declarativo com escopo, fato gerador, vigência e coorte. Exige aprovação da
  parametrização por segunda pessoa, simulação com casos históricos e ativação programada. Fórmulas editáveis não
  podem servir de autoridade (07, RN-001, RF-003, ADR-004, CA-003). Regimes v2 e v4 convivem por discente.
  O prazo de qualificação do v4 ainda está pendente (Q-004); no v2 ele é de 18 meses (RN-009). Os créditos são
  divididos em rubricas (Grupo I, Grupo II, estágio, seminário…) (RN-003).
- **dev-comparacao:** a coordenação altera os meses para concluir, os meses para qualificar e os créditos mínimos,
  e "a mudança vale na hora para todos os discentes" (HP §3, §4.15, §5.6). O prazo de qualificação é de 12 meses e os
  créditos mínimos são um número único (24).
- **Como tratar:** os parâmetros passam a ser **versões de regra por regime/coorte, com vigência**. Uma alteração
  cria uma nova versão, que precisa de aprovação e não reescreve o passado. Os 12 meses de qualificação **não podem ser
  impostos** enquanto Q-004 estiver aberta: o prazo aparece como "indeterminado" ou "a confirmar". Os 24 meses de
  conclusão são compatíveis com o v4 ("12 a 24 meses", RN-002).

### C-04 · Prazo de conclusão sem exclusões; prorrogação em meses livres ⛔
- **dev-inicial:** prazo ordinário desde a data oficial de ingresso, **descontando intervalos de exclusão deferidos**
  (trancamento, licença), sem contar duas vezes, e somando as prorrogações concedidas por ato. O formulário orienta
  até 6 meses por prorrogação e 30 meses no total; essa restrição deve ser validada antes de virar bloqueio (RN-002,
  PROC-016, PROC-017, PROC-018). A decisão registra o **novo limite explícito** e preserva o anterior.
- **dev-comparacao:** prazo = ingresso + meses do nível + soma das prorrogações (1 a 24 meses cada). Não existem
  trancamento nem licença (HP §3, §4.8, §5.2).
- **Como tratar:** a prorrogação passa a ser **efeito de uma decisão** (com nº de ata/SEI) e guarda a nova data-limite
  aprovada, não só "N meses". O cálculo de prazo precisa aceitar intervalos de exclusão, mesmo que no início eles
  sejam lançados à mão. O limite de 1 a 24 meses não vira regra: no máximo, um alerta configurável.

### C-05 · Decisões acadêmicas tomadas diretamente pela coordenação ⛔
- **dev-inicial:** a coordenação faz triagem, designação, ato próprio e propostas ao Conselho; o ato colegiado fica
  ligado a uma ata (05). É preciso separar convocação, parecer, deliberação e efeito oficial; a atribuição técnica não
  autoriza ato acadêmico (11). O fluxo é Rascunho → Protocolado → Em instrução → Apto para pauta → Decidido →
  Conciliação (09, RF-004, PROC-024).
- **dev-comparacao:** a coordenação "pode tudo": concede prorrogação, registra desligamento, troca o orientador
  principal, aprova o vínculo de discente e de docente, define o vínculo do docente, tudo sem ato associado
  (HP §2.6, §4.16).
- **Como tratar:** toda ação desse tipo exige **referência ao ato** (ata, portaria, nº SEI) e a autoridade que
  decidiu. O ideal é que ela nasça de uma solicitação decidida (RF-004). No mínimo, a tela do Percurso ganha os campos
  "ato/SEI", "instância que decidiu" e "data do ato", e a ação fica bloqueada sem eles.

### C-06 · "Titulado" igual a "defesa aprovada" ⛔
- **dev-inicial:** o resultado da banca e a homologação são **eventos distintos** (RN-012). A defesa aprovada abre
  prazo de correções (até 60 dias, RN-013), versão final, depósito, homologação da dissertação e do título, e só
  então o diploma (PROC-015, 09 · Banca). A situação oficial "titulado" muda por evento gerador (RN-021).
- **dev-comparacao:** defesa aprovada (com ou sem ressalvas) já significa **titulado**. O tempo de titulação é
  contado até a data da defesa (HP §4.8, §5.3).
- **Como tratar:** defesa aprovada leva à etapa "em correção" (ou "concluinte"). "Titulado" só depois do registro da
  homologação do título. O indicador "tempo até a titulação" precisa declarar qual data usa (GER-004: "definição por
  ciclo").

### C-07 · Situação oficial derivada só de registros locais ⛔ (parcial)
- **dev-inicial:** quatro eixos independentes: **situação oficial** (regular, **trancado**, desligado, titulado),
  **etapa** acadêmica, **prazo** (ordinário, prorrogado, indeterminado) e **risco**. Cada eixo muda pelo seu evento
  gerador. A falta de dados gera situação **indeterminada**, e o indicador de risco **não dispara sanção** (RN-018,
  RN-021).
- **dev-comparacao:** vínculo ativo/titulado/desligado calculado a partir dos registros; "em dia" quando não há
  alerta; não existe "trancado" nem "indeterminado" (HP §3, §5.3).
- **Como tratar:** manter a ideia de que a situação **é calculada e nunca digitada**, porque ela é compatível com as
  "projeções reconstruíveis" (08). Mas a situação oficial deve vir de evento oficial ou de ato, e o modelo precisa ter
  "trancado" e "indeterminado". O selo "em dia" não pode aparecer quando faltam dados.

### C-08 · "Desfazer desligamento" ⛔
- **dev-inicial:** o desligamento vem de um gatilho documentado, seguido de contraditório/recurso e de ato. A
  readmissão é **um novo evento**, que mantém o vínculo anterior e a decisão, com datas próprias. Toda reabertura
  guarda a versão anterior (PROC-019, RN-015, RN-022, 09).
- **dev-comparacao:** a coordenação registra data e motivo do desligamento, e "Desfazer desligamento devolve o discente
  ao estado anterior" (HP §4.8).
- **Como tratar:** separar **retificação** (corrigir um lançamento errado, com motivo e auditoria, sem apagar) de
  **readmissão** (novo ato). Nenhum dos dois pode apagar o histórico.

### C-09 · Orientação e coorientação sem ato, com coorientador de poderes plenos ⛔
- **dev-inicial:** a orientação é atribuída pelo Conselho no ingresso, com aceite prévio. A coorientação é **proposta
  pelo orientador**, com justificativa, titulação, instituição e ata. O coorientador só atua no que lhe foi
  **expressamente delegado**. A troca de orientação vem de proposta, aceite, Conselho e ato, e os vínculos são
  encerrados e abertos na mesma operação (RN-008, PROC-005, 05, RN-025).
- **dev-comparacao:**
  - o docente que cadastra um discente **vira orientador principal automaticamente**, sem aprovação (HP §4.6);
  - orientador e coorientador têm **os mesmos poderes** (HP §2.5);
  - o **coorientador também pode incluir e encerrar coorientações** (HP §4.7);
  - a coordenação troca o orientador principal sem ato (HP §4.7).
- **Como tratar:** orientação e coorientação só ficam vigentes com ato (ata). O coorientador recebe um **escopo
  delegado** (por padrão, ver e acompanhar), não poderes plenos. Só o orientador **propõe** coorientação. Mantêm-se do
  Percurso: histórico nunca apagado e perda de acesso imediata do orientador anterior (coerente com CA-008).

### C-10 · Vínculo de discente criado sem fonte oficial ⛔
- **dev-inicial:** o vínculo tem chave "matrícula oficial + curso", e uma pessoa pode ter **vários vínculos
  históricos** (ENT-002). Candidato aprovado só vira vínculo **depois da confirmação no GURI** (ENT-019). No MVP,
  vínculo e currículo são importados de fonte autorizada (F1, RF-011).
- **dev-comparacao:** o vínculo nasce por autodeclaração (matrícula, nível, ingresso, orientador) aprovada pela
  coordenação, ou por cadastro direto do docente "sem precisar de aprovação". Cada pessoa tem um único perfil de
  discente (HP §3, §4.2, §4.3, §4.6).
- **Como tratar:** o "pedido de acesso" vira **pedido para associar a identidade Google a um vínculo** importado ou
  conferido com o GURI. Um vínculo criado à mão fica marcado como "não conciliado". O modelo precisa aceitar vários
  vínculos por pessoa (por exemplo, um egresso que volta).

### C-11 · Disciplinas cursadas e créditos lançados pela orientação ⛔
- **dev-inicial:** o GURI é a fonte oficial da vida acadêmica (01). O saldo é **por rubrica**, com alocação de
  excesso (RN-003). O aproveitamento exige decisão do Conselho e tem limites (RN-004, PROC-006). Cada lançamento de
  crédito tem origem, decisão e estado de conciliação (ENT-008), e o dossiê distingue "saldo confirmado" de "saldo
  aprovado pendente" (CA-002).
- **dev-comparacao:** orientador e coorientador lançam disciplina, semestre, situação ("aproveitada" incluída) e
  conceito. Créditos concluídos = soma das cumpridas, comparada a um mínimo único (HP §4.8).
- **Como tratar:** disciplina cursada é **espelho** do GURI, importado ou lançado como "não conciliado". "Aproveitada"
  só com decisão associada. O saldo é exibido por rubrica. A orientação pode **ver** e **sinalizar divergência**, mas
  não é autoridade do lançamento.

### C-12 · Plano de trabalho sem versão e sem coedição ⛔
- **dev-inicial:** rascunho **conjunto** (discente e orientador) → anuência → protocolo → aprovação ou ajustes. Uma
  única versão formal vigente; as revisões preservam o plano julgado (RN-007, PROC-004, ENT-009, 09 · Plano, CA-005).
- **dev-comparacao:** só a orientação ou a coordenação edita. O discente apenas vê. A "data de aprovação" é um campo
  livre, e as edições sobrescrevem o plano (HP §4.8).
- **Como tratar:** permitir que o discente coedite o rascunho, versionar o plano e registrar a aprovação como evento
  (com ata quando houver). A pré-seleção de disciplinas obrigatórias e a soma de créditos do Percurso continuam
  valendo.

### C-13 · Qualificação e defesa registradas sem instrução da banca ⛔ (parcial)
- **dev-inicial:** pedido de banca com 20 dias de antecedência. A defesa exige créditos, seminário como apresentador,
  estágio ou dispensa, proficiência, qualificação e produção (RN-010). Composição mínima: 3 doutores, pelo menos 1
  externo; o orientador preside e o coorientador é consultivo (RN-012). Estados: pendente de documentos →
  elegibilidade conferida → designada → realizada → parecer. Cancelamento e remarcação não apagam a composição
  anterior (09). Reprovação na qualificação: novo exame conforme o regime (RN-009).
- **dev-comparacao:** registro direto. A única pré-condição de uma defesa aprovada é ter qualificação aprovada. Não há
  conferência de composição nem de requisitos. Reprovação não tem efeito nem limite de tentativas (HP §4.8, pergunta
  13).
- **Como tratar:** manter a estrutura de banca do Percurso (membro docente ou externo, papéis, orientador como
  presidente, sugestão da banca da qualificação), acrescentando **titulação** de cada membro, **checklist de
  requisitos** (pelo menos como alerta), **estados** da banca e a regra de novo exame por regime.

### C-14 · Tarefas: exclusão no lugar de cancelamento; conclusão sem validação ⛔
- **dev-inicial:** estados a fazer, em andamento, em revisão, concluída, **bloqueada/cancelada com motivo**. A entrega
  só fica concluída **depois da validação do responsável configurado**. Tarefas têm vários responsáveis, prioridade,
  evidência, Kanban acessível e lista alternativa (RF-005, ENT-010, 09, 13, CA-005).
- **dev-comparacao:** na prática, só "aberta" e "concluída". Cancelar = **excluir**. O discente conclui qualquer
  subtarefa sem validação. Um responsável por tarefa, sem prioridade, sem anexo (HP §4.10, pergunta 3).
- **Como tratar:** cancelamento com motivo, sem excluir. Exclusão física só para rascunho recém-criado por engano.
  Validação configurável por tipo (por exemplo, etapa "Revisão da orientação" só concluída pelo orientador).
  Acrescentar prioridade, vários responsáveis e evidência. A regra "subtarefa de um nível só" é compatível e mais
  restritiva que "sem ciclos".

### C-15 · Produção: escala Qualis, verificação, deduplicação e exclusão ⛔
- **dev-inicial:**
  - identificador canônico **por tipo** (DOI, ISBN, registro, URI); sem identificador, revisão por título, veículo,
    ano e autoria (ENT-011);
  - identificador exato **sugere associação**; semelhança leva a **revisão** (RN-006, CA-006);
  - estados: em edição → **em verificação** → confirmada; orientador ou operador confirma (09, PROC-007);
  - classificação **com versão, fonte e ciclo**; estratos da ficha 2025–2028: A1–A4, **L1–L3, CL1, T1–T3**, com pesos
    (12);
  - autoria com **vínculo à época**, contribuição e intenção de uso (ENT-012);
  - correções por nova versão ou estorno, nunca por exclusão (RN-006).
- **dev-comparacao:** Qualis **A1…A4, B1…B4, C** herdado do veículo pelo ISSN, sem versão nem ciclo. DOI repetido é
  **erro que bloqueia** ("edite a existente"). Produção "publicada" fica visível a todos assim que é registrada, sem
  verificação. Quem registrou, docente autor ou coordenação pode **apagar** (HP §3, §4.11).
- **Como tratar:**
  - trocar a escala de estratos pela da ficha vigente, com classificação versionada por ciclo (B1–B4/C só como dado
    histórico);
  - DOI repetido vira "esta produção já existe: associar-se como autor", fluxo compatível com o comportamento do
    Percurso, só que com outra mensagem;
  - criar o estado "em verificação" antes de "confirmada";
  - trocar a exclusão por retificação ou arquivamento;
  - registrar o vínculo do autor na data da produção.

### C-16 · Sucessão da coordenação por código de posse ⛔
- **dev-inicial:** o Conselho elege o Coordenador e o **Substituto** por voto secreto **entre docentes permanentes
  elegíveis**. Atas e portarias instruem designações. O início e o fim do mandato **se aplicam às permissões**
  (PROC-034). A substituição tem vigência (05). O administrador técnico não tem poder acadêmico (05).
- **dev-comparacao:**
  - quem ocupa a coordenação "**não precisa ser docente**", e o sucessor indicado também não (HP §2.6, §4.18);
  - a posse acontece com um código de 4 palavras entregue pelo titular; o novo mandato vai de **hoje a hoje + 24
    meses**, sem portaria (HP §4.18, §5.5);
  - "**O mandato nunca termina sozinho**": depois do fim previsto, o acesso continua ("pendente de sucessão")
    (HP §3, §4.17);
  - emergência: o **ocupante do outro cargo indica** o sucessor (HP §4.19);
  - o primeiro mandato é registrado pela equipe técnica, fora das telas (HP §4.1).
- **Como tratar:**
  - o ocupante precisa ser **docente permanente** com mandato apoiado em portaria ou ata (nº e datas);
  - as datas do mandato vêm do ato, não de "hoje + 24 meses";
  - depois do fim previsto, o acesso cai ou passa a uma **prorrogação formal** registrada (❓ decidir com a coordenação;
    o padrão da fonte da verdade é "início/fim aplicados às permissões");
  - o código de posse pode continuar como **mecanismo de transferência segura** dentro do sistema, mas só valida a
    posse de quem já foi designado por ato, e não substitui a designação;
  - a emergência segue a regra de substituição do regimento (o substituto assume), e não a indicação de um terceiro;
  - o bootstrap pela equipe técnica precisa registrar o ato que designou a pessoa.
  - O **legado** continua (ver §5).

### C-17 · Papel efetivo escolhido automaticamente ⛔
- **dev-inicial:** quem tem vários papéis **escolhe o papel efetivo**, e o contexto fica registrado. A auditoria usa o
  papel selecionado (05, CA-001, 13 "troca controlada de papel").
- **dev-comparacao:** prioridade fixa: coordenação → docente → discente → pendente. Quem é docente e discente ao mesmo
  tempo **perde o acesso pela tela ao próprio percurso de discente** (HP §2, §10e, pergunta 4).
- **Como tratar:** seletor de papel ativo na sessão, com a auditoria gravando o papel escolhido. Isso resolve a
  pergunta 4 do HP.

### C-18 · Auditoria sem registro de leitura e com retenção indefinida ⛔
- **dev-inicial:** rastrear mutações **e leituras restritas** (RF-012). Auditoria de fatos e de leitura sensível, com
  revisão periódica por autoridade independente. Retenção pela **tabela de temporalidade**, com legal hold e descarte
  autorizado (11, ENT-018).
- **dev-comparacao:** "Leituras comuns não são registradas". Retenção "indefinidamente". Não há tela de consulta
  (HP §7).
- **Como tratar:** manter o registro só de acréscimo e na mesma operação da mudança (compatível com ADR-002).
  Acrescentar o registro de leitura de dados restritos (percurso de terceiros, saúde, artigo em andamento), uma tela
  ou exportação para revisão e retenção por classe (Q-009). O dev-inicial também observa que um editor privilegiado da
  planilha pode alterar a trilha (10), então é preciso espelhar instantâneos.

### C-19 · Aviso de privacidade com retenção indefinida e hospedagem nos EUA ⛔
- **dev-inicial:** antes de usar dados reais, a Unipampa aprova o inventário, a base legal por operação, as
  transferências e o aviso ao titular, e o encarregado avalia a necessidade de RIPD (11, Q-009). Retenção pela
  temporalidade institucional.
- **dev-comparacao:** o aviso diz "guarda por tempo indeterminado" e "hospedagem nos Estados Unidos (art. 33)", com
  texto ainda em validação (HP §4.20, §8, pergunta 10).
- **Como tratar:** manter **a funcionalidade** (aviso acessível sem login, orientação de citar só o nº SEI) e
  **reescrever o conteúdo** depois da validação Q-009, já considerando o Google Workspace institucional.

### C-20 · Árvore de docentes expõe a situação de terceiros ⛔ / ❓
- **dev-inicial:** o discente vê dados de terceiros conforme a **regra de divulgação**. O padrão é acesso mínimo, e
  informação sensível fica oculta do painel geral (05, 11, CA-009).
- **dev-comparacao:** qualquer pessoa com perfil (inclusive discentes) vê todos os docentes, os orientandos de cada um
  e o vínculo deles (**Ativo/Titulado/Desligado**), com o filtro "Todos" (HP §4.13).
- **Como tratar:** a árvore pode existir, mas para discentes mostra só os orientandos **ativos**, sem o vínculo, até
  haver regra de divulgação aprovada. "Desligado" não aparece para quem não tem relação com o discente.

### C-21 · Exclusões físicas de fatos acadêmicos ⛔
- **dev-inicial:** versões imutáveis (ENT-006). Reabertura guarda a versão anterior; cancelamento e remarcação não
  apagam (09). Correção por estorno ou novo ato (RN-006).
- **dev-comparacao:** remove prorrogação, remove disciplina cursada, apaga produção, exclui tarefa, exclui discente
  "sem registros" e remove docente "sem orientandos" (HP §4.8, §4.10, §4.11, §4.13).
- **Como tratar:** fatos acadêmicos (prorrogação, disciplina, qualificação, defesa, produção confirmada) são corrigidos
  por **retificação com motivo**, nunca apagados. Excluir um cadastro criado por engano e ainda sem nenhum fato
  (discente, docente, rascunho) pode ser mantido.

### C-22 · Orientação e coordenação trocam o e-mail que serve de login ⛔
- **dev-inicial:** a identidade é o `sub` Google, e o e-mail é mutável e verificado pelo provedor (ADR-006, ENT-001).
- **dev-comparacao:** "Trocar o e-mail troca o login", e a orientação pode fazer isso (HP §4.8).
- **Como tratar:** a orientação não altera identidade. A associação entre conta Google e pessoa é administrada (pela
  secretaria ou coordenação, com auditoria). O e-mail é só um dado de contato ou de verificação.

---

## 4. Compatíveis com ajuste (🔧) e compatíveis (✅)

| # | Funcionalidade no dev-comparacao | Marca | Base no dev-inicial | Ajuste necessário |
|---|---|---|---|---|
| A-01 | Papel recalculado a cada clique a partir dos fatos (HP §2) | ✅ | ADR-006 ("papéis consultados a cada chamada") | Com o seletor de papel de C-17. |
| A-02 | Só e-mail `@unipampa.edu.br` (HP §3) | ✅ | 11 (validar domínio) | Validar pelo domínio da conta Google, não por um texto digitado. |
| A-03 | Conta sem vínculo não vê nada (HP §2.2, §8) | ✅ | 05, 11 (acesso mínimo) | — |
| A-04 | Docente vê só orientandos; discente só o próprio percurso (HP §2.3, §2.4) | ✅ | 05 | Coorientador só com escopo delegado (C-09). |
| A-05 | Discente corrige os próprios dados pessoais e currículo (HP §2.3) | ✅ | 11 (direitos do titular, correção) | — |
| A-06 | Revalidação da coordenação (30 dias/8 h) e login recente de 15 min para ação crítica (HP §2.6, §5.5) | 🔧 | ADR-006 (sessão revogável), 11 (TTL) | Fazer por reautenticação Google (prompt de login), não por senha. Valores como parâmetros. |
| A-07 | Sessão de no máximo 30 dias e expiração após 7 dias sem uso (HP §4.5) | 🔧 | 10 ("sessão opaca… perda de cache exige nova autenticação") | Compatível como TTL. Conferir os limites com o CacheService (máximo de 6 h por entrada), o que provavelmente encurta a sessão. |
| A-08 | "Hoje" no horário de Brasília; prazo vence no dia seguinte (HP §5.1) | 🔧 | RN-018 ("calendário local, intervalo e fonte explícitos"), RN-002 ("convenção validada") | Registrar a convenção como regra versionada e validar com a secretaria (Q-004). |
| A-09 | Somar meses usando o último dia do mês quando necessário (HP §5.2) | 🔧 | RN-002 | Mesma observação de A-08. Ótimo como caso de aceitação. |
| A-10 | Situação calculada, nunca digitada (HP §3) | 🔧 | 08 (projeções reconstruíveis), RN-021 | Ver C-07: os eixos e o "indeterminado". |
| A-11 | Alertas: prazo vencido, qualificação atrasada, prazo próximo (90 d) (HP §5.3) | 🔧 | GER-001, RN-018 | Marcar como **GER** (gerencial), com denominador e data de corte. Não gera sanção. Depende de C-03 e C-04. |
| A-12 | Pendências em frases curtas (HP §5.3) | ✅ | RF-002, RF-009 (pendências explicáveis) | Mostrar a origem da pendência (regra, versão). |
| A-13 | Histórico de orientações nunca apagado (HP §3) | ✅ | ENT-003, CA-008 | — |
| A-14 | Docente com orientandos é inativado, não excluído (HP §3) | ✅ | ENT-003 (histórico de categoria) | — |
| A-15 | Discente com percurso não é excluído (HP §4.8) | ✅ | 09, ENT-006 | — |
| A-16 | Pedido de acesso com fila de aprovação e motivo de recusa visível (HP §4.2, §4.3) | 🔧 | RF-001, ENT-019 | Vira pedido para associar identidade a vínculo (C-10). |
| A-17 | Catálogo de disciplinas (código, nome, créditos, obrigatória) (HP §4.15) | 🔧 | ENT-004 (versão, código oficial, **grupo**, vigência), RN-003 | Acrescentar grupo/rubrica e versão curricular. Usar o código oficial do GURI. Q-003 (código AL5130 repetido). |
| A-18 | Catálogo de linhas de pesquisa (HP §4.15) | ✅ | ENT-002 (linhaId) | — |
| A-19 | Catálogo de veículos com ISSN e Qualis (HP §4.15) | 🔧 | ENT-011, 12 | Estratos da ficha vigente, com ciclo e fonte (C-15). |
| A-20 | Item em uso não pode ser removido (HP §4.15) | ✅ | 09 | Preferir inativar com vigência. |
| A-21 | Banca com membros internos ou externos (nome, instituição, papel) (HP §4.8) | 🔧 | RN-012, PROC-026, ENT-014 | Acrescentar titulação. O externo é uma pessoa reutilizável (PROC-026). |
| A-22 | Tema vem do título da defesa se não houver outro (HP §4.8) | ✅ | — | — |
| A-23 | Auditoria só de acréscimo, gravada na mesma operação da mudança (HP §7, §10c) | ✅ | ADR-002, ENT-018 | Acrescentar leituras restritas (C-18). |
| A-24 | Nunca registrar senhas ou códigos (HP §7) | ✅ | 11 (nenhuma credencial em logs) | — |
| A-25 | Motivos de prorrogação e desligamento citam só o nº SEI (HP §4.20, §8) | ✅ | 11 (evidência sensível segregada), ENT-013 | — |
| A-26 | Painel da coordenação e do docente (HP §4.14) | 🔧 | 12 (GER-001, GER-004), RF-010 | Marcar como GER, documentar denominador e corte, separar do portal CAPES. |
| A-27 | Lista de discentes com filtros e ordenação por urgência (HP §4.9) | ✅ | 13 (filtros por risco), RF-009 | Paginação (requisito de qualidade, 06). |
| A-28 | Produção visível a todos quando publicada; artigo em andamento restrito aos envolvidos (HP §4.11) | 🔧 | 05 (rascunhos privados conforme política) | "Visível a todos" só depois do estado "confirmada" (C-15). |
| A-29 | Coordenação precisa informar motivo para alterar artigo em andamento de outras pessoas (HP §4.11) | ✅ | 05 ("exceções fundamentadas") | — |
| A-30 | Importadores dos sistemas antigos (SAGA, Poshboard), hoje congelados (HP §9) | 🔧 | 14 (migração: inventário, ID legado, staging, conflitos lado a lado, aprovação da secretaria) | Ao retomar, seguir o processo de migração do 14. A fonte prioritária do vínculo é o GURI. |

---

## 5. Só no dev-comparacao (➕): adições que podem ser implementadas

Funcionalidades que o dev-inicial não descreve, mas também não proíbe. Podem ser implementadas respeitando os
ajustes indicados.

| # | Funcionalidade | Onde (HP) | Observação para encaixar na fonte da verdade |
|---|---|---|---|
| X-01 | **Legado de mandato** (pré-preenchido com as pendências do dia, itens de 4 tipos, finalizar, "não entregue", "marcar como lido") | §4.17 | Combina com PROC-034 ("continuidade administrativa"). Adotar. Itens de "acesso" **sem senha**, como já está no HP. |
| X-02 | **Aviso de fim de mandato** (60 dias antes e depois do fim) | §4.17, §5.5 | Adotar, com as datas do ato (C-16). |
| X-03 | **Código de posse** de 4 palavras, uso único, 5 tentativas e bloqueio | §4.18 | Só como **confirmação de posse** de quem já foi designado por ato (C-16). Corrigir o horário do bloqueio para Brasília (pergunta 6 do HP). |
| X-04 | **Etapas de publicação de artigo** (modelo de 8 etapas, responsáveis sugeridos, "Nova submissão" com sufixo) | §4.12 | Combina com RF-005 (tarefas, marcos) e RF-006. Ajuste: concluir "Publicado" leva a produção para **"em verificação"**, não direto para publicada/confirmada (C-15). |
| X-05 | **Minhas pendências** (lista pessoal ordenada por vencimento) | §4.10 | Adotar. Combina com o "acompanhar pendências" do 01. |
| X-06 | **Árvore de docentes e discentes** | §4.13 | Adotar com a restrição de C-20. |
| X-07 | **Perfil público do docente** com produção resumida por tipo e estrato | §4.13 | Combina com o módulo "Gestão docente" (13). Estratos conforme C-15. |
| X-08 | **Recortes do painel** (vencidos, qualificação atrasada, próximos, titulados, desligados) e **resumo por orientador** | §4.14 | Adotar como GER. "Por orientador" pode servir à capacidade docente (12: até 8 orientandos simultâneos, justificativa acima de 12). |
| X-09 | **Tempo até a titulação** (média, mediana, dentro do prazo) | §4.14 | GER-004. Depende da definição de "titulado" (C-06). |
| X-10 | **Produção dos últimos 5 anos** e **entradas/saídas por ano** | §4.14 | GER. Não substitui os recortes CAPES (4N/M), que têm regra própria (12). |
| X-11 | **Detalhes por tipo de produção** (software: repositório e licença; registro INPI; patente; participação em evento; startup: CNPJ e incubadora; prêmio: concedido por) | §4.11 | Ajuda CAPES-007/010/011 e PROC-028. Adotar e acrescentar ISBN e identificador por tipo (ENT-011). |
| X-12 | **Autor correspondente** e ordem dos autores | §4.11 | Combina com ENT-012 (posição, contribuição). |
| X-13 | **Normalização** de DOI (sem prefixo, sem diferença de maiúsculas) e de ISSN (0000-0000) | §4.11 | Adotar. Serve à deduplicação de RN-006. |
| X-14 | **Qualis herdado pelo ISSN** | §4.11 | Adotar com classificação versionada por ciclo (C-15). |
| X-15 | **Disciplinas "fora do plano"** e "por cursar", com "●" | §4.8 | Adotar sobre os dados espelhados do GURI (C-11). |
| X-16 | **Obrigatórias pré-marcadas** ao abrir o plano, com total de créditos | §4.8 | Adotar, por versão curricular. |
| X-17 | **Prorrogação mostra o efeito antes de confirmar** | §4.8 | Adotar. Combina com "explicar prazo" (RF-003). |
| X-18 | **Etiquetas de prazo das tarefas** (vencida, próxima, no prazo, sem prazo) e **pior prazo / progresso** da tarefa-mãe | §4.10, §5.4 | Adotar. O progresso deve ignorar as canceladas (C-14). |
| X-19 | **Aviso de privacidade** acessível sem login | §4.20 | A funcionalidade fica; o texto é refeito (C-19). |
| X-20 | **Coleta OpenAlex** (congelada) | §9 | O dev-inicial não prevê; a fonte esperada é Lattes/GoPG (12). Manter congelada. Se voltar, entra como "sugestão para revisão", nunca como produção confirmada (RN-006). |
| X-21 | **Exemplos com datas e casos-limite** | §5.7, §10e | Transformar em casos de aceitação (no formato do 15). |

---

## 6. Só no dev-inicial (➖): o que o dev-comparacao não tem

### 6.1 Processos sem equivalente no Percurso

| Processo | Prioridade no dev-inicial | Situação no Percurso |
|---|---|---|
| PROC-004 Plano de estudos e trabalho | **MVP** | Parcial: registro simples, sem versão nem aprovação (C-12). |
| PROC-005 Orientação, troca e coorientação | **MVP** | Parcial: sem ato nem aceite (C-09). |
| PROC-007 Produção | **MVP** | Parcial: sem verificação nem evidência (C-15). |
| PROC-008 Crédito por produção | **MVP** | **Ausente.** |
| PROC-016 Prorrogação | **MVP** | Parcial: sem pedido, parecer nem ato (C-04). |
| PROC-020 Migração de regime curricular | **MVP** | **Ausente** (não há noção de regime v2/v4). |
| PROC-024 Conselho, comissões, pauta, referendo e recurso | **MVP** | **Ausente.** |
| PROC-003, 006, 009, 010, 011, 012, 013, 014, 015, 017, 018, 019, 021, 026 | P1 | 012/014/019 parciais (registro direto). Os demais estão ausentes: matrícula, aproveitamento, estágio de docência, seminário, proficiência, validação da produção para defesa, depósito/homologação/diploma, trancamento, licenças, credenciamento, colaborador externo. |
| PROC-001, 002, 022, 023, 025, 027, 028, 029, 031, 034 | P2 | Ausentes, exceto 034 (mandatos), coberto de forma conflitante (C-16). Também ausentes: seleção, bolsas, auxílios, oferta, egressos, projetos/impacto, autoavaliação/coleta, revisão normativa. |
| PROC-030, 032, 033, 035 | P3 | Ausentes. |

### 6.2 Capacidades transversais ausentes

| # | Capacidade | Referência |
|---|---|---|
| L-01 | **Motor de regras versionado** (regime, coorte, vigência, simulação, aprovação por segunda pessoa) | RN-001, RF-003, ADR-004, 07 |
| L-02 | **Protocolo genérico** (solicitação com itens, diligência, parecer, decisão por item, referendo, recurso, ciência) | RF-004, ENT-005, ENT-006, 09 |
| L-03 | **Evidências** no Shared Drive com ACL por caso, quarentena e checksum | ENT-013, ADR-003, 08, 11 |
| L-04 | **Saldo de créditos por rubrica** e lançamentos com conciliação | RN-003, ENT-008, CA-002 |
| L-05 | **Papéis**: secretaria, conselheiro, comissão, avaliador externo, operador CAPES, administrador técnico, egresso | 05 |
| L-06 | **Integração e conciliação** com GURI, SEI e Sucupira (arquivos, staging, recibos) | ADR-005, 14, RF-011 |
| L-07 | **Notificações** por Gmail/Calendar via outbox (o HP só tem "lembretes por e-mail" como planejado) | 14 |
| L-08 | **CAPES/Sucupira**: indicadores, recortes 4N/M, anexos, instantâneos de fechamento, exportação com finalidade | 12, ENT-017, RF-010, ADR-007 |
| L-09 | **Concorrência e idempotência** (recordVersion, chave idempotente, LockService, outbox) | 08, ADR-002, CA-012 |
| L-10 | **Cópias de segurança e restauração** com RPO/RTO medidos (no HP é só planejado e tem "risco alto") | 10 (Continuidade), 11, 16 |
| L-11 | **Acessibilidade** WCAG 2.2 AA, 360 px, teclado, Kanban com lista equivalente | 13, CA-013 |
| L-12 | **Identidade visual oficial** do PPGES (marca, Inter, paleta #05429D/#FE7B16…) | 13, SRC-015 |
| L-13 | **Vários vínculos históricos** por pessoa e **versão curricular** do vínculo | ENT-002 |
| L-14 | **Capacidade docente** (até 2 novos orientandos/ano sem experiência, ≤ 8 simultâneos, justificativa acima de 12) e categoria por ano (PPJ/PPS) | 12 |
| L-15 | **Ocorrências**: trancamento, licenças, exercícios domiciliares, abono, com intervalos que afetam o prazo | RN-022, RN-024, PROC-017, PROC-018 |
| L-16 | **Ambiente de homologação**, dados sintéticos e testes de carga e cota | 06, 10, 15, 16 |
| L-17 | **Auditoria de leitura sensível** e revisão periódica | RF-012, 11 |

---

## 7. Respostas que a fonte da verdade já dá às perguntas abertas do dev-comparacao

| Pergunta do HP (§11) | Resposta pelo dev-inicial |
|---|---|
| 1. Tela da auditoria? | **Sim**, há revisão periódica por autoridade independente (11). Mais o registro de leitura (C-18). |
| 2. Alerta de tarefas configurável na tela? | Livre (é política do produto). Se for parâmetro, versionar como regra (L-01). |
| 3. Estados "em andamento" e "cancelada" das tarefas? | **Devem existir**: a fazer, em andamento, em revisão, concluída, bloqueada/cancelada com motivo (09, C-14). |
| 4. Pessoa que é docente e discente | **Seletor de papel efetivo** (05, C-17). |
| 5. Troca de senha encerra outras conexões? | Não se aplica: sem senha própria (C-01). Revogação de sessão continua prevista (11). |
| 6. Horário do bloqueio em UTC | Usar o calendário local (RN-018): Brasília. |
| 7. Encerrar conexões de terceiros e exportações? | Exportações **sim**, por finalidade e papel, com log (RF-010, 11). Revogar sessão faz parte do controle de acesso (11). |
| 8. Limpeza de conexões antigas | Retenção por classe, conforme a temporalidade (11, Q-009). |
| 9. Login com Google × senha própria | **Login com Google** (ADR-006). Inverte a conclusão do HP (C-01). |
| 10. Base legal, retenção, transferência internacional | Q-009: aprovação institucional antes de dados reais (C-19). |
| 11. Emergência dupla (titular e vice indisponíveis) | Segue o regimento/Res. 295 (Conselho designa); a aplicação só registra o ato (PROC-034). |
| 12. Cópias de segurança | **Obrigatórias** antes da operação real (10, L-10). |
| 13. Reprovação na qualificação | Novo exame conforme o regime (RN-009: v2 prevê até 30 dias). Prazo do v4 pendente (Q-004). |

---

## 8. Matriz de adoção por capítulo do dev-comparacao

Guia rápido para a implementação, capítulo a capítulo.

| HP | Tema | Decisão | Itens |
|---|---|---|---|
| §2 | Elenco e prioridade de papéis | 🔧 | A-01, C-17, C-09, C-16 |
| §3 | Mundo do programa (entidades) | 🔧 | C-02, C-03, C-10, C-15, L-13 |
| §4.1 | Primeiro coordenador (bootstrap) | 🔧 | C-16 (registrar ato) |
| §4.2 | Criar conta e pedir acesso | ⛔ / 🔧 | C-01 (sem senha), A-16, C-10 |
| §4.3 | Aprovação de pedidos | 🔧 | A-16, C-05 |
| §4.4 | Código de primeiro acesso / senha esquecida | ⛔ | C-01 (desnecessário com Google) |
| §4.5 | Entrar, sair, senha, sessão | ⛔ / 🔧 | C-01, A-06, A-07 |
| §4.6 | Cadastro de discente pelo orientador | ⛔ | C-09, C-10 |
| §4.7 | Orientação e coorientação | ⛔ | C-09, C-05 |
| §4.8 | Vida do discente (plano, disciplinas, qualificação, prorrogação, tema, defesa, desligamento, exclusão, dados pessoais) | ⛔ / 🔧 | C-04, C-06, C-08, C-11, C-12, C-13, C-21, C-22, X-15–X-17 |
| §4.9 | Lista de discentes | ✅ | A-27 |
| §4.10 | Tarefas e subtarefas | 🔧 | C-14, X-05, X-18 |
| §4.11 | Produções | 🔧 | C-15, A-28, A-29, X-11–X-14 |
| §4.12 | Caminho do artigo até a publicação | ➕ 🔧 | X-04 |
| §4.13 | Árvore e perfil do docente | ➕ 🔧 | C-20, X-06, X-07 |
| §4.14 | Painel | ➕ 🔧 | A-26, X-08–X-10 |
| §4.15 | Cadastros de apoio | 🔧 | C-03, A-17–A-20 |
| §4.16 | Coordenação no dia a dia | 🔧 | C-05 |
| §4.17 | Fim do mandato e legado | ➕ ✅ | X-01, X-02 |
| §4.18 | Indicação do sucessor e posse | ⛔ | C-16, X-03 |
| §4.19 | Indicação de emergência | ⛔ | C-16 |
| §4.20 | Privacidade | 🔧 | C-19, X-19 |
| §5 | Relógio: prazos, situações, alertas | 🔧 | A-08–A-11, C-03, C-04, C-06, C-07 |
| §6 | Mapa de permissões | 🔧 | Revisar linha a linha à luz de C-05, C-09, C-16, C-17, C-20 e L-05 |
| §7 | Registro de atividades | 🔧 | A-23, C-18 |
| §8 | Privacidade e confiança | 🔧 | C-01, C-19, C-20 |
| §9 | Congelado e planejado | ➕ | X-20, A-30, L-07, L-10 |

---

## 9. O que decidir antes de começar a implementar

1. **Escopo do primeiro incremento.** O MVP do dev-inicial (F1) exige crédito por produção, Conselho/pauta e
   migração de regime, que o Percurso não tem. Implementar o Percurso "ajustado" é um incremento **diferente** do F1.
   Decidir se o primeiro incremento será (a) o núcleo do Percurso ajustado aos conflitos acima, ou (b) o F1 do
   dev-inicial, reaproveitando partes do Percurso.
2. **Regime e prazos** (Q-001, Q-004): sem eles, prazo de qualificação e créditos ficam "indeterminados" (C-03).
3. **Mandato vencido** (C-16): ao passar do fim previsto, o acesso cai ou há prorrogação formal?
4. **Regra de divulgação** da árvore de docentes e discentes (C-20).
5. **Autoridade dos lançamentos** de disciplinas e créditos enquanto não houver importação do GURI (C-11): manual
   com o selo "não conciliado", ou nada?
6. **Validação de tarefas**: quais tipos exigem validação e por quem (C-14).
7. **Escala de estratos** para a produção já existente com B1–B4/C (C-15): mantida como histórico, sem uso nos
   indicadores?
8. **Privacidade e retenção** (Q-009): pré-requisito para qualquer dado real (C-18, C-19).
