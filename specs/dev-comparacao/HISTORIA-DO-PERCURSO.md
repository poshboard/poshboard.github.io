# A história do Percurso

> Especificação funcional narrativa, obtida por engenharia reversa do sistema em funcionamento (novembro de 2026).
> Serve de base para reconstruir o Percurso em outra plataforma. Todos os nomes de pessoas são fictícios.
>
> Legenda: `🧊 Congelado` = existe, mas está parado de propósito · `📝 Só planejado` = registrado em plano,
> sem funcionamento · `⚠️ Não confirmado` / `⚠️ Divergência` = ponto para a coordenação validar.

---

## 1. Prólogo — o problema que o Percurso resolve

Um Programa de Pós-Graduação vive de prazos. Cada mestrando tem 24 meses para defender; cada doutorando, 48.
No meio do caminho há plano de trabalho, disciplinas, créditos, qualificação, prorrogações, bancas, artigos
submetidos e reprovados, e uma coordenação que troca a cada dois anos. Antes do Percurso, essas informações
viviam espalhadas em sistemas antigos, planilhas e na memória de quem coordenava. Quando a coordenação mudava,
boa parte desse conhecimento ia embora junto.

O Percurso promete quatro coisas:

1. **Saber, a qualquer momento, quem está em dia e quem está atrasado.** Sem ninguém digitar "atrasado": o
   sistema calcula a situação de cada discente a partir dos fatos (data de ingresso, nível, prorrogações,
   qualificação, defesa) e da data de hoje.
2. **Acompanhar o trabalho de orientação.** Tarefas e subtarefas com responsável e prazo, inclusive o caminho
   de um artigo do rascunho até a publicação.
3. **Registrar a produção do programa** (artigos, livros, software, patentes, prêmios, startups…), com
   coautoria entre docentes e discentes e o estrato Qualis do veículo.
4. **Passar a coordenação adiante sem perder nada.** Um "legado" escrito por quem sai e um código de posse
   para quem entra.

Tudo isso com um cuidado constante: cada pessoa vê o mínimo de que precisa, e toda alteração importante fica
registrada com autor, data e o que mudou.

---

## 2. O elenco — quem vive nesta história

O sistema não guarda um "papel" fixo para cada pessoa. A cada clique, ele olha os fatos (essa pessoa tem
mandato de coordenação? É docente ativo? É discente?) e decide o que ela pode fazer naquele momento. Se um
mandato termina ou um docente é inativado, o acesso muda na hora.

A ordem de prioridade é: **coordenação** (se o acesso de coordenação estiver válido) → **docente** → **discente**
→ **pessoa aguardando aprovação**.

### 2.1 Visitante (sem conta ou sem ter entrado)

- **Quem é:** qualquer pessoa que abre o endereço do sistema.
- **O que vê:** a tela de entrada, com três caminhos: *Entrar*, *Criar conta (discente ou docente)* e
  *Primeiro acesso ou esqueci a senha*. Também vê o **Aviso de privacidade**, que abre sem login.
- **O que pode fazer:** criar uma conta (com ou sem pedido de acesso), entrar, definir a senha com um código
  recebido da coordenação.
- **O que nunca pode:** ver qualquer dado do programa.

### 2.2 Pessoa aguardando aprovação ("pendente")

- **Quem é:** alguém que já tem conta (e-mail institucional e senha), mas ainda não tem perfil aprovado de
  docente ou de discente.
- **O que vê ao entrar:** "Olá, Fulano. Seu acesso ainda não foi liberado." Abaixo, a situação do pedido:
  - pedido pendente → "Sua solicitação de acesso como discente foi enviada em 03/11/2026 e aguarda a
    coordenação";
  - pedido recusado → o motivo da recusa e o formulário para pedir de novo;
  - nenhum pedido → o formulário "Solicitar acesso".
  Se houver um cargo de coordenação esperando por ela (indicação de sucessão), vê também o quadro
  **Assumir cargo**.
- **O que pode fazer:** pedir acesso, acompanhar o pedido, trocar a senha, assumir um cargo com código de posse.
- **O que nunca pode:** ver dados de discentes, docentes, produções ou cadastros.

### 2.3 Discente

- **Quem é:** mestrando ou doutorando com perfil aprovado (cadastrado por um docente, pela coordenação, ou com
  pedido aprovado).
- **O que vê ao entrar:** **Meu percurso**, a página com a própria linha do tempo, prazos, pendências,
  disciplinas, qualificação, defesa, tarefas e dados pessoais. Menu: *Meu percurso · Pendências · Docentes e
  discentes · Minha produção · Senha · Sair*.
- **O que pode fazer:**
  - ver os próprios prazos e a própria situação;
  - alterar **só** os próprios dados pessoais e currículo: nome, nome social, telefone, Lattes, ORCID e resumo;
  - registrar e editar produções das quais é autor;
  - criar tarefas de **artigo em publicação** e subtarefas de **revisão** e de **envio final**; concluir
    subtarefas do próprio contexto; mexer no prazo e no responsável só do que ele mesmo criou;
  - ver a árvore de docentes e discentes e o perfil público de qualquer docente.
- **O que nunca pode:** alterar matrícula, nível, data de ingresso, linha, tema, plano, disciplinas,
  qualificação, defesa, prorrogações ou desligamento; ver o percurso de outro discente; ver o painel do programa.

### 2.4 Docente

- **Quem é:** professor do programa com perfil aprovado e **ativo**. Tem um vínculo: permanente, colaborador ou
  visitante.
- **O que vê ao entrar:** o **Painel**, restrito aos próprios orientandos. Menu: *Painel · Pendências · Docentes
  e discentes · Discentes · Docentes · Produção · Cadastros · Senha · Sair*.
- **O que pode fazer:**
  - cadastrar um discente (e se tornar automaticamente o orientador principal);
  - ver a lista de discentes, limitada aos que orienta ou coorienta hoje;
  - editar o próprio cadastro (nome, linha, Lattes, ORCID, resumo);
  - registrar produções das quais é autor (ou em que um orientando é autor);
  - ver cadastros de apoio (prazos, disciplinas, linhas, veículos) sem poder alterá-los.
- **O que nunca pode:** ver prazos ou detalhes de discentes que não orienta (nem clicando na árvore); alterar o
  próprio vínculo, situação (ativo/inativo) ou e-mail; conceder prorrogação; registrar desligamento; trocar o
  orientador principal; aprovar pedidos de acesso.
- **Se for inativado:** perde imediatamente o papel de docente.

### 2.5 Orientador e coorientador

Não são cadastros separados: são **docentes com uma relação vigente** com um discente. Cada discente tem
exatamente **um orientador principal** e **quantos coorientadores** forem necessários. Para o sistema, orientador
e coorientador vigentes têm os **mesmos poderes** sobre aquele discente:

- ver todo o percurso e os prazos;
- editar dados pessoais, dados do vínculo (e-mail, matrícula, nível, ingresso, linha, tema), plano de trabalho,
  disciplinas cursadas, qualificação e defesa;
- incluir e encerrar coorientações;
- criar e gerir todas as tarefas do discente.

Só a coordenação troca o orientador principal.

### 2.6 Coordenador e vice-coordenador

- **Quem é:** a pessoa que ocupa um dos dois cargos de coordenação. Os dois cargos têm **exatamente as mesmas
  permissões**, que são as máximas do sistema. Quem ocupa o cargo **não precisa ser docente**; se for, as
  permissões se somam.
- **O que vê ao entrar:** o Painel do programa inteiro, com dois itens a mais no menu: **Solicitações** e
  **Coordenação**. No topo da tela podem aparecer avisos de fim de mandato ou de revalidação.
- **Condição para exercer a coordenação:** ter feito login há **no máximo 30 dias** e ter usado o sistema nas
  **últimas 8 horas**. Fora disso, a pessoa continua no sistema com o papel que tiver (docente, por exemplo),
  e um aviso pede: "Para usar as funções de coordenação, confirme o seu acesso entrando de novo (revalidação a
  cada 30 dias ou após 8 horas sem uso)". Depois que a coordenação é suspensa nessa conexão, ela só volta com
  um novo login.
- **Ações críticas** exigem login feito nos **últimos 15 minutos**: indicar sucessor, alterar os prazos do
  programa, trocar o orientador principal e gerar código de primeiro acesso.
- **O que pode fazer:** tudo (detalhado nos capítulos e no mapa de permissões).
- **O que nunca pode:** indicar o sucessor do **outro** cargo (salvo em emergência); ocupar os dois cargos ao
  mesmo tempo; alterar o legado depois de finalizado.

---

## 3. O mundo do programa — as coisas que o sistema conhece

**Programa.** Existe um só. O sistema lembra: nome, sigla, quantos dias antes do prazo de conclusão o discente
passa a aparecer como "prazo próximo" (padrão 90), quantos dias antes do prazo uma tarefa fica "próxima"
(padrão 7) e, para cada nível, os meses para concluir, os meses para qualificar e os créditos mínimos.
Valores padrão: mestrado 24 meses / qualificar em 12 / 24 créditos; doutorado 48 meses / qualificar em 30 /
36 créditos. Só a coordenação altera, com login recente. A mudança vale na hora para todos os discentes.

**Pessoa.** A identidade única de alguém: nome, nome social (quando houver, é o nome exibido), e-mail
institucional (que é o login), telefone opcional, senha (guardada de forma irreversível), data do último login,
contador de tentativas erradas e bloqueio temporário. Uma pessoa pode ter perfil de docente, de discente,
ambos, ou nenhum. Nasce no cadastro pela tela de entrada, no cadastro feito pela equipe (sem senha) ou ao
assumir um cargo.

**E-mail institucional.** Sempre em minúsculas e terminando **exatamente** em `@unipampa.edu.br`. Qualquer outro
endereço é recusado com "Use um e-mail institucional @unipampa.edu.br.". Não pode haver duas pessoas com o
mesmo e-mail.

**Docente.** Perfil de uma pessoa: vínculo (permanente, colaborador, visitante), linha de pesquisa, Lattes,
ORCID, resumo do currículo e se está ativo. Nasce pela aprovação de um pedido ou pelo cadastro direto da
coordenação. Não é apagado se tiver orientandos: é **inativado**.

**Discente.** Perfil de uma pessoa: matrícula (única no programa), nível (mestrado/doutorado), data de ingresso,
linha de pesquisa, tema da dissertação/tese, currículo (Lattes, ORCID, resumo) e todo o percurso. Nasce
cadastrado por um docente, pela coordenação ou pela aprovação de um pedido. Só pode ser excluído se não tiver
nenhum registro de percurso; caso contrário, é **desligado**.

**Orientação.** O vínculo entre discente e docente, do tipo *orientador* ou *coorientador*, com data de início e,
quando termina, data de fim. O histórico nunca é apagado: a página do discente mostra todas as orientações,
inclusive as encerradas.

**Percurso.** A vida acadêmica do discente em três momentos:
- **Entrada:** ingresso, orientação e plano de trabalho (título do projeto, resumo, disciplinas planejadas,
  data de aprovação do plano).
- **Meio:** disciplinas cursadas (semestre, situação, conceito), qualificação (data, título, banca, resultado,
  observação), prorrogações (meses, motivo, data de concessão) e produções.
- **Fim:** tema, defesa (mesma estrutura da qualificação), tempo de titulação ou desligamento (data e motivo).

**Situação do discente.** **Nunca é digitada nem guardada.** É recalculada toda vez que alguém olha (capítulo 5).
Tem quatro faces: o *vínculo* (ativo, titulado, desligado), a *fase* (ingressante sem plano, cursando,
qualificado, defesa agendada, titulado, desligado), os *alertas* (prazo vencido, qualificação atrasada, prazo
próximo, em dia) e a lista de *pendências* em frases curtas.

**Prorrogação.** Acréscimo de 1 a 24 meses ao prazo de conclusão, com motivo obrigatório e data de concessão.
Só a coordenação concede e remove. Várias prorrogações se somam.

**Desligamento.** Data e motivo. Tira o discente das contagens de ativos e atrasados. Pode ser desfeito pela
coordenação.

**Disciplina (catálogo).** Código, nome, créditos e se é obrigatória. Mantida pela coordenação.

**Linha de pesquisa (catálogo).** Nome (e descrição). Mantida pela coordenação.

**Veículo (catálogo).** Periódico, evento ou editora: nome, um ou mais ISSN e estrato Qualis (A1…A4, B1…B4, C).
Produções com o mesmo ISSN herdam o estrato automaticamente.

**Produção.** Qualquer resultado acadêmico: artigo em periódico, artigo em evento, livro, capítulo de livro,
software, registro de software, patente, participação em evento, startup, prêmio ou outro. Guarda: tipo,
título, situação da publicação (publicada, em andamento, abandonada — a escolha só aparece para artigos), ano,
data, DOI (único), link, veículo e Qualis, detalhes próprios de cada tipo e a lista ordenada de autores
(do programa ou externos, com a marca de "autor correspondente"). Guarda também quem a registrou.

**Artigo em publicação.** Uma produção do tipo artigo marcada como *em andamento*. Ao nascer, ganha uma tarefa
"Publicar: <título>" com 8 etapas (capítulo 4.12).

**Tarefa e subtarefa.** Unidade de acompanhamento: tipo, título, descrição, prazo, responsável, situação
(aberta ou concluída na prática), quem criou, quem concluiu e quando. Pertence a um discente ou a um artigo.
Tarefas-mãe têm subtarefas de **um nível só**: subtarefa não tem subtarefa.
- Tipos de tarefa-mãe: artigo em publicação, defesa, revisão de artigo, banca, outra.
- Tipos de subtarefa: revisão, envio final, etapa (só nasce do modelo de artigo), outra.

**Árvore de docentes.** Uma visão de todos os docentes com seus orientandos (nome, nível e vínculo), igual para
todos os papéis.

**Cargo.** Coordenador ou vice-coordenador. Cada cargo tem uma duração de mandato (24 meses).

**Mandato.** A ocupação de um cargo por uma pessoa: início, fim previsto, data de encerramento e motivo.
Estados calculados: *futuro*, *vigente* (até o fim previsto), *pendente de sucessão* (passou do fim previsto e
ninguém assumiu; o acesso continua) e *encerrado* (o sucessor tomou posse). **O mandato nunca termina sozinho.**
Num mesmo cargo os mandatos não se sobrepõem, e a mesma pessoa não ocupa os dois cargos.

**Legado.** O que um mandato deixa para o próximo: observações livres e uma lista de itens (pendência, acesso,
prazo ou observação), cada um com descrição, prazo opcional e marca de resolvido. Guarda também quando foi
finalizado, se ficou "não entregue" (emergência) e quando o sucessor o leu.

**Indicação de sucessão e código de posse.** O e-mail do sucessor indicado, o código (guardado de forma
irreversível), a validade, se é de emergência e o motivo, tentativas erradas, bloqueio, quando foi usada ou
cancelada.

**Código de acesso (primeiro acesso / senha esquecida).** Código de 4 palavras gerado pela coordenação para uma
pessoa definir a senha. Vale 7 dias, uma vez só.

**Solicitação de acesso.** Pedido de quem criou a conta: perfil desejado (docente ou discente), nome, Lattes,
ORCID, mensagem para a coordenação e, no caso de discente, matrícula, nível, data de ingresso, orientador
pretendido e linha. Situações: pendente, aprovada, rejeitada (com motivo). Guarda quem decidiu e quando.
Só pode haver **um pedido pendente por pessoa**.

**Registro de atividades (auditoria).** O livro onde fica escrito quem fez o quê, quando, com qual papel, e o
antes e o depois do que mudou (capítulo 7). Nada nele pode ser alterado ou apagado.

---

## 4. Capítulos — os fluxos, do primeiro acesso ao fim do mandato

### 4.1 O primeiro coordenador do sistema

*No dia em que o Percurso foi ligado, não havia ninguém lá dentro. A equipe técnica registrou o mandato da
professora Carla Menezes como coordenadora e o do professor Diego Farias como vice, de 01/01/2026 a 31/12/2027.*

**Quem participa:** a equipe que administra o sistema; os dois primeiros ocupantes.
**Quando acontece:** uma única vez por cargo, na implantação.

**Como funciona, passo a passo**
1. A equipe informa e-mail, cargo, início e fim previsto do mandato, fora das telas do sistema.
2. Se a pessoa ainda não existe, ela é criada (sem senha).
3. O sistema gera um **código de primeiro acesso** de 4 palavras e o mostra à equipe, que o entrega pessoalmente.
4. A pessoa usa *Primeiro acesso* na tela de entrada, define a senha e entra já como coordenação.

**Regras e exceções**
- Só funciona para um cargo que **nunca** teve mandato. Depois disso, a troca é sempre pela sucessão com código
  de posse. Mensagem: "O cargo … já tem histórico de mandatos; a troca é pela transferência de cargo."
- O fim previsto precisa ser depois do início.
- O registro entra na auditoria com o motivo "Primeiro mandato registrado no sistema (bootstrap)".

---

### 4.2 Chegada: criar conta e pedir acesso

*Lucas Andrade acabou de ser aprovado no mestrado. Abriu o Percurso, clicou em "Criar conta (discente ou
docente)", preencheu nome, e-mail institucional e senha, marcou "Discente", informou matrícula, nível, data de
ingresso, escolheu a professora Ana Ribeiro como orientadora e enviou.*

**Quem participa:** o visitante.
**Quando acontece:** quando a pessoa ainda não tem conta.

**Como funciona, passo a passo**
1. A pessoa informa **nome completo**, **e-mail institucional**, **senha** e a confirmação da senha.
2. Escolhe "Você é: Discente" ou "Docente".
   - Discente: **matrícula**, **nível** (mestrado/doutorado), **data de ingresso**, **orientador(a)** (lista dos
     docentes ativos) e linha de pesquisa (opcional, "a definir").
   - Ambos: endereço do Lattes, ORCID e "Mensagem para a coordenação" (com o alerta "Não inclua dados sensíveis").
3. Alternativa: marcar "**Só criar a conta, sem pedir acesso**" (usado por quem recebeu um código de posse).
4. Ao enviar, a conta é criada, o pedido (se houver) fica pendente e a pessoa **já entra logada**, como pendente.

**Regras e exceções**
- Senha: de 8 a 128 caracteres, não pode ser só espaços. As duas senhas digitadas precisam conferir.
- E-mail que já tem conta com senha: "Já existe uma conta com este e-mail. Entre com a sua senha; se a
  esqueceu, peça à coordenação um código de acesso."
- E-mail já cadastrado pela equipe, mas sem senha: "Este e-mail já está cadastrado no programa. Peça à
  coordenação um código de primeiro acesso e use a opção “Primeiro acesso”."
- Pedido de discente sem algum dado obrigatório: "Para pedir acesso como discente, informe: matrícula, nível, …".
- Orientador precisa ser docente ativo; linha precisa existir; matrícula não pode estar em uso ("Já existe
  discente com a matrícula X. Procure a coordenação.").
- Em pedido de docente, os campos de discente são descartados.
- Quem já tem perfil de docente ou de discente não pode pedir acesso.
- Só um pedido pendente por pessoa: "Você já tem uma solicitação aguardando a coordenação."
- A conta nova **não vê nada** até a coordenação decidir. Não há confirmação por e-mail.

**O que o sistema registra sozinho:** criação da conta, criação da solicitação (com os dados pedidos) e o login.

---

### 4.3 Aprovação ou recusa pela coordenação

*Na segunda-feira, a coordenadora Carla abriu "Solicitações". Viu o pedido de Lucas, conferiu a matrícula,
manteve Ana como orientadora, escolheu a linha "Sistemas Inteligentes" e clicou em Aprovar.*

**Quem participa:** coordenação.
**Quando acontece:** sempre que há pedidos pendentes.

**Como funciona, passo a passo**
1. A tela lista os pedidos pendentes, do mais antigo para o mais novo: nome, selo Discente/Docente, e-mail, data
   do pedido, dados informados, mensagem, Lattes e ORCID.
2. **Aprovar discente:** a coordenação confirma ou troca o orientador e a linha. O sistema cria o perfil de
   discente com a orientação escolhida (o orientador vira orientador principal, com início hoje).
3. **Aprovar docente:** a coordenação escolhe o vínculo (permanente, colaborador, visitante) e a linha.
4. **Recusar:** "Recusar…" abre o campo "Motivo da recusa" (obrigatório, com o aviso "A pessoa verá este texto.").
5. Na próxima vez que a pessoa abrir o sistema, já entra com o novo papel, ou vê o motivo da recusa e pode
   pedir de novo.

**Regras e exceções**
- Pedido já decidido não pode ser decidido de novo: "Esta solicitação já foi decidida."
- Recusa sem motivo é bloqueada: "Informe o motivo da rejeição: a pessoa verá esse texto."
- Sem pedidos: "Nenhuma solicitação pendente."

**O que o sistema registra:** quem decidiu, quando, a decisão e o motivo; a criação do perfil.

---

### 4.4 Primeiro acesso e senha esquecida (código de acesso)

*O professor Bruno Teixeira foi cadastrado direto pela coordenação e nunca teve senha. Carla foi em
"Solicitações → Primeiro acesso ou senha esquecida", digitou o e-mail dele e recebeu o código "lontra caneca
farol uva", que entregou pessoalmente.*

**Quem participa:** coordenação (gera o código); a pessoa (usa o código).
**Quando acontece:** pessoa cadastrada pela equipe (docente ou discente) que ainda não tem senha, ou quem
esqueceu a senha. **Não existe recuperação de senha por e-mail.**

**Como funciona, passo a passo**
1. A coordenação (com login nos últimos 15 minutos) informa o e-mail da pessoa.
2. O sistema gera um código de **4 palavras** e o mostra **uma única vez**, com o nome, o e-mail e a validade.
   Aviso: "Entregue pessoalmente. Ele não será mostrado de novo."
3. A pessoa abre *Primeiro acesso ou esqueci a senha*, informa e-mail, código, nova senha e confirmação, e clica
   em "Definir senha e entrar". Já entra logada.

**Regras e exceções**
- Validade: **7 dias**. Uso único. Gerar um novo código cancela o anterior.
- O código pode ser digitado com maiúsculas, hífens ou espaços a mais: o sistema ignora essas diferenças.
- E-mail sem cadastro: "Nenhuma pessoa cadastrada com este e-mail. Cadastre o(a) docente ou discente antes, ou
  peça que a pessoa crie a conta pela tela de cadastro."
- Código errado, vencido ou e-mail errado: sempre a mesma mensagem: "E-mail ou código de acesso incorretos (ou
  o código venceu). Peça um novo à coordenação."
- Erros no código **somam no mesmo contador** do login: 5 erros seguidos bloqueiam por 15 minutos.

**O que o sistema registra:** a geração do código (por quem e para quem, nunca o código) e a definição da senha.

---

### 4.5 Entrar, sair, trocar senha e ficar desconectado

*Rafael Moura entrou numa terça às 9h. Esqueceu a aba aberta por uma semana inteira. Quando voltou, o
sistema pediu que entrasse de novo.*

**Como funciona**
- **Entrar:** e-mail institucional e senha.
- **Sair:** o botão "Sair" encerra a conexão daquele aparelho.
- **Trocar senha** (menu "Senha"): senha atual, nova senha e confirmação. Mensagem de sucesso: "Senha trocada."
  Senha atual errada: "A senha atual não confere."

**Regras de tempo**
- Uma conexão vale no máximo **30 dias** desde o login.
- Sem nenhum uso por **7 dias**, a conexão expira.
- Para as funções de coordenação: no máximo 30 dias desde o login **e** uso nas últimas **8 horas**.
- Para ações críticas: login nos últimos **15 minutos**.

**Proteções**
- Erro de e-mail ou de senha recebe sempre a mesma mensagem — "E-mail ou senha incorretos." — e leva o mesmo
  tempo para ser respondido, para que ninguém descubra quais e-mails têm conta.
- **5 erros seguidos** bloqueiam o login daquela pessoa por **15 minutos**: "Muitas tentativas erradas. Tente
  de novo em N minuto(s)." Um acerto zera o contador.

**O que o sistema registra:** login aceito, login negado (com o motivo: credenciais, bloqueado, código
inválido), saída e troca de senha.

---

### 4.6 Cadastro do discente pelo orientador

*Ana Ribeiro recebeu a nova orientanda Júlia Fernandes antes de ela criar conta. Em "Discentes → Cadastrar
discente" preencheu nome, matrícula, e-mail institucional, nível, data de ingresso e linha.*

**Quem participa:** docente ou coordenação.

**Como funciona, passo a passo**
1. Dados: nome completo, matrícula, e-mail institucional ("é com ele que o discente entra"), nível, data de
   ingresso e linha (opcional).
2. Se quem cadastra é **docente**, ele vira automaticamente o **orientador principal** ("Você será o(a)
   orientador(a) principal. Coorientações são incluídas na página do discente."). Se é a **coordenação**, ela
   escolhe o orientador entre os docentes ativos.
3. O sistema abre a página do discente recém-criado. Plano, disciplinas e qualificação são registrados lá.
4. O discente ainda não tem senha: a coordenação gera um código de primeiro acesso (4.4).

**Regras e exceções**
- A coordenação **não precisa aprovar** o cadastro feito por docente.
- Matrícula única: "Já existe discente com a matrícula X."
- Orientador e coorientadores precisam ser docentes cadastrados, e o orientador não pode ser também coorientador.
- Linha precisa existir.

---

### 4.7 Orientação e coorientação

*Ana convidou o professor Bruno para coorientar Júlia. Meses depois, Ana saiu para um pós-doutorado e a
coordenação promoveu Bruno a orientador principal.*

**Como funciona**
- **Incluir coorientador:** orientador, coorientador ou coordenação, na página do discente. Recusado se o
  docente já orienta ou coorienta: "Este(a) docente já orienta ou coorienta o(a) discente."
- **Encerrar coorientação:** as mesmas pessoas. A coorientação ganha data de fim e continua no histórico.
- **Trocar o orientador principal:** **só a coordenação**, com login nos últimos 15 minutos.
  - O antigo orientador principal deixa de orientar (fim registrado no histórico).
  - Se o novo orientador era coorientador, ele deixa de ser coorientador.
  - Não é possível "trocar" pelo mesmo docente: "Este(a) docente já é o(a) orientador(a) principal."
- O histórico completo (quem, tipo, início e fim) aparece na página do discente.

**Efeito:** a partir da troca, o antigo orientador perde o acesso ao percurso do discente na hora, e o novo
ganha.

---

### 4.8 A vida do discente

*Rafael ingressou no mestrado em 15/03/2025. Ana registrou o plano de trabalho com cinco disciplinas, lançou as
notas semestre a semestre, registrou a qualificação aprovada, agendou a defesa e, no dia, marcou "Aprovado".*

**Quem pode registrar:** orientador, coorientador e coordenação. O discente só vê.

A página do discente mostra, no topo, nome, nível, matrícula, fase, e-mail, a etiqueta de situação e uma
**linha do tempo** com ingresso, qualificação, defesa e prazos. Abaixo, a lista de pendências, e três colunas:
Entrada, Meio, Fim. Depois, as tarefas e os dados pessoais.

#### Entrada — plano de trabalho
- Campos: título do projeto (obrigatório), resumo, data de aprovação, disciplinas planejadas.
- Ao abrir o plano pela primeira vez, as disciplinas **obrigatórias** do catálogo já vêm marcadas; a tela mostra
  o total de créditos escolhidos.
- Disciplinas planejadas precisam existir no catálogo.

#### Meio — disciplinas cursadas
- Campos: disciplina, semestre no formato **AAAA/1** ou **AAAA/2**, situação (cursando, aprovado, reprovado,
  aproveitada) e conceito.
- Registrar de novo a mesma disciplina no mesmo semestre **atualiza** o registro (ex.: de cursando para aprovado).
- As disciplinas do plano ainda não cumpridas aparecem marcadas com "●" e no topo da lista.
- Cumprida = aprovado ou aproveitada. Os créditos concluídos somam só as cumpridas.
- A lista mostra cada disciplina do plano (com "Por cursar" se ainda não houver registro) e as cursadas fora do
  plano, com a marca "Fora do plano". O resumo diz "X de Y planejadas cumpridas · N de M créditos".
- Um registro pode ser removido.

#### Meio — qualificação
- Campos: título do trabalho, data, resultado (agendada, aprovado, aprovado com ressalvas, reprovado), banca e
  observação.
- Banca: cada membro é um docente do programa ou um membro externo (nome e instituição), com papel (presidente,
  interno, externo, suplente). O orientador já vem como presidente.
- Vale sempre a qualificação mais recente registrada.
- A data não pode ser anterior ao ingresso.
- Se o discente já é titulado, a qualificação precisa constar como aprovada.

#### Meio — prorrogações
- **Só a coordenação** concede, e só para discente ativo: meses (1 a 24), data de concessão e motivo. A tela
  mostra o efeito antes de confirmar: "O prazo de conclusão passa de 15/03/2027 para 6 meses depois (09/2027)."
- A coordenação pode remover uma prorrogação.

#### Fim — tema
- Orientação e coordenação registram o tema da dissertação (mestrado) ou da tese (doutorado). Se ninguém registrou,
  o título da defesa vira o tema automaticamente.

#### Fim — defesa
- Mesma estrutura da qualificação. Botão "Agendar ou registrar defesa". Ao abrir, a banca da qualificação vem
  como sugestão, com resultado "agendada".
- Regras:
  - a defesa só pode ser **aprovada** se houver qualificação aprovada: "Registre a qualificação aprovada antes de
    uma defesa aprovada.";
  - a defesa não pode ser anterior à qualificação, nem ao ingresso;
  - discente desligado não recebe defesa: "Discente desligado(a). Remova o desligamento antes de registrar a defesa."
- Defesa aprovada (com ou sem ressalvas) = **titulado**. A tela mostra o tempo até a titulação em meses e se foi
  "Dentro do prazo" ou "Após o prazo".

#### Fim — desligamento
- **Só a coordenação**: data e motivo (ex.: desistência, jubilamento, transferência). Aviso: "Fulano sai das
  contagens de ativos e atrasados. Dá para desfazer depois."
- Titulado não pode ser desligado. A data não pode ser anterior ao ingresso.
- "Desfazer desligamento" devolve o discente ao estado anterior.

#### Exclusão
- Só a coordenação, e só se o discente **não tem nenhum** registro de disciplina, qualificação, defesa,
  prorrogação ou desligamento: "Discente com registros de percurso não pode ser excluído(a). Registre o desligamento."

#### Dados pessoais
- O próprio discente, a orientação e a coordenação alteram nome, nome social, telefone, Lattes, ORCID e resumo.
- E-mail, matrícula, nível, data de ingresso, linha e tema: só orientação e coordenação. Se o discente tentar:
  "Você pode alterar só os seus dados pessoais e o currículo; vínculo e prazos são com a orientação."
- Trocar o e-mail troca o login; o novo e-mail não pode pertencer a outra pessoa.

**O que o sistema calcula sozinho:** situação, fase, prazos, dias para o prazo, créditos, pendências, tempo no
programa (meses até hoje, até a titulação ou até o desligamento).

---

### 4.9 A lista de discentes

*Carla queria saber quem do doutorado estava com qualificação atrasada. Filtrou por "Qualificação atrasada" e
pela orientadora Ana.*

- Coordenação vê todos; docente vê só quem orienta ou coorienta hoje.
- Filtros: busca por nome ou matrícula; situação (todos, ativos, em dia, prazo vencido, qualificação atrasada,
  ainda não qualificaram, prazo nos próximos meses, titulados, desligados); orientação (inclui coorientação).
- Colunas: discente (nível e matrícula), orientação, fase, linha do tempo e etiqueta de situação.
- **Ordem:** primeiro os com prazo vencido, depois os com menos dias até o prazo, depois por nome.
- Lista vazia: "Nenhum discente com esses filtros."

---

### 4.10 Tarefas e subtarefas

*Ana abriu a página de Rafael e criou a tarefa "Defesa", com subtarefas "Enviar versão para a banca" (prazo
10/02/2027, responsável Rafael) e "Reservar sala". Rafael incluiu sozinho uma subtarefa de revisão.*

**Onde vivem:** no quadro "Tarefas" da página do discente e no quadro "Etapas da publicação" de cada artigo em
andamento. Cada pessoa vê também **Pendências** ("Minhas pendências").

**Quem faz o quê** (a tela só mostra os botões permitidos; o sistema confere de novo):

| Ação | Coordenação | Orientação (ou docente autor do artigo) | O próprio discente (ou discente autor) |
|---|---|---|---|
| Ver o quadro | ✔️ | ✔️ | ✔️ |
| Criar tarefa-mãe | ✔️ qualquer tipo | ✔️ qualquer tipo | ✔️* só "artigo em publicação" |
| Criar subtarefa | ✔️ revisão, envio final, outra | ✔️ revisão, envio final, outra | ✔️* só revisão e envio final |
| Alterar título, descrição, prazo, responsável | ✔️ (tarefa aberta) | ✔️ (tarefa aberta) | ✔️* só o que ele criou, aberto |
| Concluir | ✔️ | ✔️ | ✔️* qualquer subtarefa; tarefa-mãe só se ele criou |
| Reabrir | ✔️ | ✔️ | ✔️* só o que ele concluiu |
| Excluir | ✔️ | ✔️ | ✔️* só o que criou e ainda está aberto |

Quem não tem relação com o discente ou com o artigo não vê nada: "Só a coordenação, a orientação e o próprio
discente veem estas tarefas."

**Regras e exceções**
- Subtarefa não pode ter subtarefas. Tarefa concluída não recebe subtarefas ("reabra-a para incluir subtarefas").
- O **responsável** precisa ser alguém do contexto: no discente, o próprio discente ou a orientação vigente; no
  artigo, os autores do programa e a orientação vigente dos discentes autores. Caso contrário: "O responsável
  precisa ser alguém do contexto: o discente, um autor do programa ou a orientação."
- A tarefa-mãe mostra o **progresso** ("3/5": concluídas sobre o total, sem contar as canceladas) e o **pior
  prazo** entre ela e as subtarefas.
- Cada tarefa mostra: título, tipo, responsável ("Sem responsável"), quem criou e a etiqueta de prazo
  ("Concluída", "Sem prazo", "Vencida · data", "Prazo próximo · data", "No prazo · data").
- Concluir a tarefa-mãe não conclui as subtarefas automaticamente.

**Minhas pendências:** tarefas abertas sob a minha responsabilidade; para o discente, também todas as abertas do
próprio percurso. Ordem: vencidas, depois próximas, depois no prazo, depois sem prazo; dentro de cada grupo,
pelo prazo e pelo título. Cada linha mostra o contexto (nome do discente ou "Artigo: <título>") e a tarefa-mãe.

**O que o sistema registra:** criação, alteração (antes e depois), conclusão, reabertura e exclusão.

---

### 4.11 Produções

*Marina Costa, doutoranda, publicou um artigo com a orientadora e um pesquisador de outra universidade.
Registrou em "Minha produção": tipo artigo em periódico, ano, título, veículo, ISSN, DOI e os três autores.*

**Quem pode registrar:** a coordenação, ou quem estiver entre os autores do programa, ou o orientador de um
discente autor. Se não: "Inclua você mesmo(a) — ou um(a) orientando(a) — entre os autores para registrar a
produção."

**Campos**
- Tipo; para artigos, situação (publicada, em andamento — "gera as etapas de publicação" —, abandonada).
- Ano (obrigatório se publicada; entre 1950 e 2100); para artigo em andamento novo, "Prazo do rascunho".
- Título ("Nome da empresa" para startup).
- Para livros, capítulos e artigos: veículo, ISSN ("Preenche o Qualis pelo cadastro de veículos"), Qualis, DOI.
- Link.
- Detalhes de cada tipo:
  - software: repositório, licença;
  - registro de software: número no INPI, data do registro;
  - patente: número no INPI, situação (depositada, concedida);
  - participação em evento: evento, local, modalidade (ouvinte, apresentação);
  - startup: CNPJ, incubadora/aceleradora;
  - prêmio: concedido por.
- Autores, em ordem: docente ou discente do programa (o nome é preenchido sozinho) ou externo (nome obrigatório:
  "Informe o nome de cada autor(a) externo(a)."), com a marca de correspondente. A tela já começa com a própria
  pessoa como autora; na página de um discente, com o discente e o orientador.

**Regras**
- **DOI único**, comparado sem "https://doi.org/", "doi:" e sem diferença de maiúsculas. Se já existir: "Já
  existe produção com o DOI X. Edite a existente e inclua o(a) autor(a)."
- **Qualis automático:** se o Qualis está vazio e algum ISSN bate com um veículo cadastrado, a produção herda o
  estrato (e o nome do veículo, se estiver vazio). ISSN é normalizado para o formato 0000-0000.
- **Quem vê:** produção publicada, todos com perfil. Em andamento ou abandonada: só autores, orientação de
  discente autor e coordenação ("Artigo em andamento: só autores, orientação e coordenação veem.").
- **Quem edita:** coordenação; autores do programa; a orientação de um discente autor, enquanto não estiver publicada.
- **Tirar um autor do programa** da lista: só docente autor ou coordenação.
- **Coordenação alterando artigo em andamento de outras pessoas** precisa informar o "Motivo da alteração", que
  fica na auditoria.
- **Quem apaga:** quem registrou, um docente autor ou a coordenação.

**A tela de Produção** (para equipe) lista as produções com filtros: busca no título, tipo, "desde" (ano; padrão
os últimos 5 anos), só com discentes. Discentes e docentes do programa aparecem destacados entre os autores.
Para o discente, a mesma tela vira "Minha produção" e mostra só as dele.

**O que o sistema calcula:** resumo da produção **publicada** por tipo, por ano e por estrato Qualis (só nas
bibliográficas; sem Qualis = "sem estrato") e quantas têm discentes entre os autores.

---

### 4.12 O caminho de um artigo até ser publicado

*Rafael e Ana começaram um artigo. Registraram a produção como "em andamento" com prazo do rascunho em
30/01/2027. O sistema criou a tarefa "Publicar: <título>" com oito etapas. O artigo foi rejeitado na primeira
revista; Ana clicou em "Nova submissão (após rejeição)".*

**As 8 etapas do modelo, em ordem, com o responsável sugerido:**

| # | Etapa | Responsável sugerido |
|---|---|---|
| 1 | Rascunho | 1º discente autor (se não houver, quem criou) · recebe o prazo do rascunho |
| 2 | Revisão da orientação | orientador principal do 1º discente autor |
| 3 | Submissão | autor correspondente (se não houver, o mesmo do rascunho) |
| 4 | Em avaliação (externo) | ninguém |
| 5 | Resposta aos revisores | 1º discente autor |
| 6 | Aceite | ninguém |
| 7 | Versão final | 1º discente autor |
| 8 | Publicado | 1º docente autor |

**Regras**
- O modelo nasce só para artigo (periódico ou evento) registrado como **em andamento**.
- A tarefa fica ligada ao artigo e também ao primeiro discente autor.
- Todas as etapas podem ter prazo e responsável alterados, ser concluídas, reabertas ou excluídas, conforme a
  quadro de 4.10. Podem ser acrescentadas subtarefas livres.
- **Nova submissão:** só para artigo em andamento. Acrescenta de novo as etapas 3 a 7 com o sufixo
  "(2ª submissão)", "(3ª submissão)"… Se a tarefa-mãe estava concluída, é reaberta. Mensagens: "Só artigos em
  andamento recebem uma nova submissão."; "Este artigo não tem tarefas de publicação."
- **Concluir "Publicado" exige o ano** (a tela pede o ano; se a produção já tem ano, ele é usado): a produção
  passa a **publicada** e a tarefa-mãe é concluída junto. Sem ano: "Informe o ano da publicação para concluir a
  etapa Publicado."

---

### 4.13 Árvore de docentes e perfil do docente

*Beatriz, discente nova, queria conhecer o programa. Abriu "Docentes e discentes" e viu cada professor com seus
orientandos.*

**Árvore**
- Igual para todos os papéis com perfil. Filtro: **Ativos** (padrão) ou **Todos** (inclui titulados e desligados).
- Cada docente mostra seus discentes: nome (o nome social, se houver), nível e vínculo (Ativo, Titulado,
  Desligado), com a marca "coorientação" quando for o caso. Orientandos principais primeiro, depois por nome.
- Docentes inativos aparecem só se tiverem discentes na lista, com "(inativo)".
- **Nenhum prazo nem dado pessoal.** O nome do discente só vira link para quem pode ver aquele percurso
  (coordenação, orientação, o próprio).

**Perfil do docente** (visível para todos com perfil)
- Nome, vínculo, linha, Lattes, ORCID, resumo.
- Produção publicada: total por tipo, estratos Qualis, publicações mais recentes.
- **Orientandos ativos** e **egressos e desligados**, com prazos: **só para a coordenação e o próprio docente**.
- O próprio docente edita nome, linha, Lattes, ORCID e resumo. Vínculo, situação (ativo/inativo) e e-mail: só a
  coordenação ("Tipo de vínculo, situação e e-mail são definidos pela coordenação.").
- A coordenação cadastra docentes direto ("Cadastrar docente") e remove docentes **sem** orientandos; com
  orientandos: "Docente com orientandos não pode ser removido(a). Marque como inativo(a)."

---

### 4.14 O painel

*Toda segunda, Carla abre o Percurso e lê a manchete: "42 discentes ativos no PPG. 35 em dia, 3 com prazo
vencido e 4 sem qualificar no prazo."*

**Quem vê:** coordenação (programa todo) e docentes (só os próprios orientandos e a produção ligada a eles).
Discentes não veem.

**O que mostra**
- **Manchete:** ativos, em dia, com prazo vencido e com qualificação atrasada; e, por nível, ativos e vencidos.
- **Recortes clicáveis**, cada um com a contagem e a lista de discentes: prazo vencido (padrão), qualificação
  atrasada, prazo nos próximos meses, ainda não qualificaram, em dia, titulados, desligados.
- **Por orientador(a):** ativos, em dia, prazo vencido, sem qualificar, titulados. Ordem: mais atrasados primeiro,
  depois mais ativos, depois nome. Conta só o orientador principal.
- **Tempo até a titulação** por nível: média e mediana em meses, quantos titularam dentro do prazo.
- **Produção nos últimos 5 anos** (ano atual e os 4 anteriores), por tipo, só publicadas, e quantas têm discentes.
- **Entradas e saídas por ano:** ingressos, titulações e desligamentos.

---

### 4.15 Cadastros de apoio

*Antes de cadastrar qualquer discente, Carla montou o catálogo de disciplinas, as linhas de pesquisa e a lista de
revistas com Qualis.*

- **Programa e prazos:** nome, sigla, "Avisar prazo com antecedência de (dias)" e o quadro por nível (concluir em,
  qualificar em, créditos mínimos). Texto: "Os prazos valem para todos os discentes e mudam o painel na hora —
  nada fica gravado como 'atrasado'." Só a coordenação salva, com login recente ("Prazos salvos.").
- **Disciplinas:** código, nome, créditos (padrão 4), obrigatória. Ordenadas por código.
- **Linhas de pesquisa:** nome. Ordenadas por nome.
- **Veículos e Qualis:** nome, ISSN (vários, separados por vírgula), Qualis.
- Todos com perfil **veem**; só a coordenação inclui, altera e remove.
- Disciplina ou linha **em uso** não pode ser removida: "Este item está em uso e não pode ser removido."
  (Disciplina em uso = planejada ou cursada por alguém; linha em uso = de algum docente ou discente.)
  Veículos podem sempre ser removidos.

---

### 4.16 A coordenação no dia a dia

*Carla começa o dia pelo painel, passa pelas Solicitações, abre a página de um discente para conceder uma
prorrogação e, no fim, confere as próprias pendências.*

O que só a coordenação faz, resumido:
- decidir pedidos de acesso e gerar códigos de primeiro acesso (4.3, 4.4);
- cadastrar, editar, inativar e remover docentes (4.13);
- ver e editar o percurso de **todos** os discentes, conceder e remover prorrogações, registrar e desfazer
  desligamentos, excluir discentes sem registros, trocar o orientador principal (4.7, 4.8);
- manter programa, prazos e catálogos (4.15);
- editar qualquer produção (com motivo, se for artigo em andamento de outras pessoas) (4.11);
- gerir qualquer tarefa (4.10);
- cuidar do próprio legado e da sucessão (4.17–4.19).

A tela **Coordenação** mostra os dois cargos com o ocupante atual, as datas, o estado (Vigente, Pendente de
sucessão…), a indicação em aberto ("Sucessor(a) indicado(a): e-mail, código válido até …") e o histórico de
mandatos. Qualquer pessoa com perfil pode consultar quem ocupa cada cargo e o histórico; só a coordenação vê a
indicação em aberto.

---

### 4.17 O fim do mandato e o legado

*Faltavam 60 dias para 31/12/2027 quando apareceu no topo da tela de Carla: "O mandato termina em 60 dias
(31/12/2027): finalize o legado e indique o sucessor."*

**Aviso de fim de mandato**
- A partir de **60 dias antes** do fim previsto: "O mandato termina em N dias (data)…" ("termina hoje" no dia).
- Depois do fim, sem sucessor: "O mandato passou do fim previsto (data) e segue pendente de sucessão: finalize o
  legado e indique o sucessor." O acesso continua normalmente.

**Legado — passo a passo**
1. Em **Coordenação → Legado do meu mandato**, o legado é criado na primeira visita e **já vem preenchido** com o
   que está pendente naquele dia:
   - "N solicitação(ões) de acesso aguardando decisão";
   - para cada discente ativo com prazo vencido ou próximo: "Prazo de conclusão vencido/próximo: Nome
     (Orientador)", com a data do prazo;
   - "N tarefa(s) com prazo vencido".
2. A coordenadora completa com observações e itens de quatro tipos: pendência, **acesso (como pedir — nunca a
   senha)**, prazo, observação. Pode remover itens e salvar quantas vezes quiser.
3. **Finalizar legado:** depois disso, nada muda: "O legado já foi finalizado e não pode mais ser alterado."

---

### 4.18 Indicação do sucessor e posse

*Com o legado finalizado, Carla saiu e entrou de novo, digitou o e-mail da professora Elisa Prado e recebeu o
código "coruja moinho ilha vela". Entregou o papel em mãos. Elisa entrou com a própria conta, viu o quadro
"Assumir cargo: Coordenador(a)", digitou o código e, no mesmo instante, passou a coordenar.*

**Indicar — passo a passo**
1. Exige legado finalizado ("Finalize o legado antes de indicar o sucessor.") e login nos últimos 15 minutos.
2. A coordenadora digita o e-mail institucional do sucessor e clica em "Gerar código de posse".
3. O código de **4 palavras** aparece **uma única vez**: "Anote e entregue pessoalmente. Ele não será mostrado de
   novo; uma nova indicação cancela este código."

**Regras da indicação**
- Cada ocupante indica só o sucessor do **próprio** cargo.
- O sucessor **não precisa ser docente**, mas não pode ser quem ocupa o outro cargo.
- **Validade:** até 15 dias depois do fim previsto do mandato; se a indicação for feita depois do fim, até 15
  dias depois da data da indicação.
- Uma nova indicação cancela a anterior. Só há uma indicação ativa por mandato.

**Assumir — passo a passo**
1. O sucessor entra com uma conta do **mesmo e-mail** indicado. Se não tem conta, cria em "Criar conta"
   marcando "Só criar a conta". Pode estar sem perfil algum.
2. Vê o quadro "Assumir cargo: <cargo>. Você foi indicado(a). Digite o código de posse que recebeu (válido até …)".
3. Digita o código e clica em "Assumir". Maiúsculas, hífens e espaços extras são ignorados.
4. Na hora, tudo de uma vez: o mandato anterior é **encerrado hoje** (motivo "Posse do sucessor"); o novo começa
   **hoje** e vai até **hoje + 24 meses**; o código é marcado como usado.
5. Em **Coordenação → Legado recebido**, o novo ocupante lê o legado e clica em "Marcar como lido".

**Falhas e bloqueio**
- Código errado: "Código incorreto." Na **5ª** tentativa errada: "Código incorreto. Bloqueado por 15 minutos." O
  quadro passa a mostrar "Muitas tentativas erradas: aguarde alguns minutos."
- Código vencido: "O código de posse venceu. Peça ao titular uma nova indicação." Depois de vencido, o quadro
  "Assumir cargo" deixa de aparecer.
- Sem indicação para o e-mail: "Não há indicação de cargo para o seu e-mail."
- **Se o código vencer sem uso, nada muda:** o titular continua (pendente de sucessão) e indica de novo.

---

### 4.19 Indicação de emergência

*Diego, o vice, ficou sabendo que Carla estava afastada por tempo indeterminado. Em "Emergência: Coordenador(a)",
informou o e-mail da sucessora e o motivo.*

- Feita **pelo ocupante do outro cargo**, nunca pelo próprio ("Emergência é feita pelo ocupante do OUTRO cargo.").
- **Motivo obrigatório** ("Informe o motivo da indicação de emergência.").
- Não exige legado finalizado. Se o legado do titular não estava finalizado, ele fica marcado como **"não
  entregue"**, e o sucessor vê: "Indicação de emergência: o legado não foi finalizado pelo(a) titular."
- Mesma validade, mesmo código e mesma posse do fluxo normal. O mandato anterior é encerrado com o motivo "Posse
  do sucessor (indicação de emergência)".
- Também exige login nos últimos 15 minutos.

---

### 4.20 Privacidade

*Antes de criar a conta, Lucas clicou em "Aviso de privacidade" no rodapé da tela de entrada.*

O aviso abre sem login e diz, em resumo:
- **Para quê:** acompanhar o percurso dos discentes, as tarefas de orientação e a produção acadêmica.
- **Que dados:** identificação (nome, nome social, e-mail institucional, telefone opcional, matrícula); percurso
  (datas, plano, disciplinas e conceitos, bancas, prorrogações, desligamento); currículo e produção (Lattes,
  ORCID, resumo, produções e coautores); uso do sistema (auditoria e sessões de login).
- **Não pedimos dados sensíveis.** Em motivos de prorrogação ou desligamento, cite só o número do processo SEI.
- **Base legal e retenção:** atribuições da universidade (LGPD art. 7º, III, e art. 23); guarda por tempo
  indeterminado, como memória institucional e para avaliação do programa; estudos com dados agregados ou
  anonimizados sempre que possível.
- **Onde ficam:** hoje, em hospedagem nos Estados Unidos (transferência internacional, art. 33).
- **Quem vê:** só contas institucionais; docentes veem só os próprios orientandos; discentes, só o próprio percurso.
- **Direitos:** pedir acesso, correção ou informações à secretaria do programa ou ao encarregado de dados;
  corrigir os próprios dados pessoais e currículo no sistema.
- O texto traz o selo "Texto em validação com o encarregado de dados (DPO) da Unipampa."

---

## 5. O relógio do programa — prazos, situações e alertas

### 5.1 Qual é o "hoje"
Todas as regras usam a **data de hoje no horário de Brasília**. Isso importa à noite: entre 21h e meia-noite, um
servidor em outro fuso já estaria no dia seguinte e mostraria um prazo como vencido um dia antes. Um prazo vence
no **dia seguinte** à data do prazo; no próprio dia ainda está em dia.

### 5.2 Prazos do discente
- **Prazo de qualificação** = data de ingresso + meses para qualificar do nível (12 mestrado / 30 doutorado).
  Prorrogações **não** mudam o prazo de qualificação.
- **Prazo de conclusão** = data de ingresso + meses para concluir do nível (24 / 48) + soma de todas as prorrogações.
- **Somar meses:** mantém o dia; se o mês de chegada for mais curto, usa o último dia do mês
  (31/08 + 6 meses = 28/02, ou 29/02 em ano bissexto).

### 5.3 Situações do discente

**Vínculo** (nesta ordem de prioridade):
1. **Titulado** — defesa com resultado aprovado ou aprovado com ressalvas.
2. **Desligado** — há desligamento registrado.
3. **Ativo** — o resto.

**Alertas** (só para ativos; titulados e desligados nunca aparecem como atrasados):
- **Prazo vencido:** hoje é depois do prazo de conclusão.
- **Qualificação atrasada:** não tem qualificação aprovada e hoje é depois do prazo de qualificação.
- **Prazo próximo** (na tela, "Prazo nos próximos meses"): não está vencido e faltam **90 dias ou menos**
  (configurável) para o prazo de conclusão.
- **Em dia:** nem prazo vencido nem qualificação atrasada. (Um discente pode estar "em dia" e com "prazo próximo"
  ao mesmo tempo.)
- **Ainda não qualificou:** ativo sem qualificação aprovada (é um recorte, não um alerta).

**Fase** (linha do tempo):
Ingressante, sem plano → Cursando (tem plano) → Qualificado (qualificação aprovada) → Defesa agendada (defesa com
resultado "agendada") → Titulado. Ou Desligado.

**Pendências** (frases curtas, só para ativos):
- "Prazo de conclusão vencido há N dias" ou "Prazo de conclusão em N dias" (quando próximo);
- "Qualificação atrasada desde dd/mm/aaaa";
- "Sem plano de trabalho";
- "N disciplina(s) do plano por cursar";
- "Tema da dissertação não registrado" / "Tema da tese não registrado" (qualificado e sem tema).

**Números derivados:** dias até o prazo (negativo = dias de atraso); meses no programa (dias ÷ 30,4375, uma casa
decimal) até hoje, até a defesa ou até o desligamento; tempo de titulação; titulou no prazo (defesa até o prazo
de conclusão, inclusive); créditos concluídos versus créditos mínimos do nível.

### 5.4 Situação de prazo das tarefas
- **Sem prazo:** sem data, ou tarefa já concluída.
- **Vencida:** hoje é depois do prazo.
- **Prazo próximo:** faltam **7 dias ou menos** (configurável), incluindo o próprio dia do prazo.
- **No prazo:** o resto.
A tarefa-mãe exibe a pior situação entre ela e as subtarefas.

### 5.5 Prazos da coordenação
- Aviso de fim de mandato a partir de **60 dias** antes do fim previsto, e depois dele.
- Código de posse válido até **max(fim previsto, dia da indicação) + 15 dias**.
- Novo mandato: **24 meses** a partir do dia da posse.
- Revalidação: login há no máximo **30 dias** + uso nas últimas **8 horas**. Ações críticas: login há no máximo
  **15 minutos**.

### 5.6 O que a coordenação pode alterar
Meses para concluir e para qualificar por nível, créditos mínimos, dias de antecedência do alerta de prazo do
discente (padrão 90) e dias do alerta de tarefas (padrão 7). ⚠️ Divergência: a tela de Cadastros só mostra o
campo do alerta do discente; o alerta de tarefas existe, mas não aparece para edição.

Os demais números (8 caracteres de senha, 5 tentativas, 15 minutos de bloqueio, 7 dias do código de acesso, 30
dias / 7 dias / 8 horas / 15 minutos de conexão, 60 dias de aviso, 15 dias do código de posse, 24 meses de
mandato, 1 a 24 meses de prorrogação) são fixos.

### 5.7 Exemplos com datas

**Exemplo 1 — Rafael, mestrado, ingresso em 15/03/2025, sem prorrogação.**
- Prazo de qualificação: 15/03/2026. Prazo de conclusão: 15/03/2027.
- Se ainda não qualificou, desde 16/03/2026 aparece "Qualificação atrasada desde 15/03/2026".
- Em 22/11/2026 faltam 113 dias: não está "prazo próximo".
- A partir de 15/12/2026 (90 dias antes), aparece "Prazo de conclusão em 90 dias".
- Em 15/03/2027 ainda está no prazo; em 16/03/2027: "Prazo de conclusão vencido há 1 dias".

**Exemplo 2 — Júlia, mestrado, ingresso em 31/08/2024, prorrogação de 6 meses.**
- Prazo original: 31/08/2026. Com 6 meses: 31/08/2024 + 30 meses = **28/02/2027** (fevereiro não tem dia 31).

**Exemplo 3 — tarefa com prazo em 29/11/2026, alerta de 7 dias.**
- Até 21/11: "No prazo". De 22/11 a 29/11: "Prazo próximo". A partir de 30/11: "Vencida".

**Exemplo 4 — mandato com fim previsto em 31/12/2027.**
- Aviso a partir de 01/11/2027. Indicação em 10/12/2027 → código válido até 15/01/2028.
- Indicação em 20/01/2028 (já pendente de sucessão) → código válido até 04/02/2028.
- Posse em 12/01/2028 → mandato anterior encerrado em 12/01/2028; novo de 12/01/2028 a 12/01/2030.

---

## 6. Quem pode o quê — o mapa de permissões

Colunas: **Visit.** = visitante · **Pend.** = conta sem perfil aprovado · **Disc.** = discente · **Doc.** = docente
sem relação com o item · **Orient.** = orientador ou coorientador vigente do discente · **Coord.** = coordenação
com acesso válido.

| Ação | Visit. | Pend. | Disc. | Doc. | Orient. | Coord. |
|---|---|---|---|---|---|---|
| Ler o aviso de privacidade | ✔️ | ✔️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Criar conta / entrar / primeiro acesso com código | ✔️ | ✔️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Trocar a própria senha, sair | ✖️ | ✔️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Pedir acesso (docente ou discente) | ✔️ (no cadastro) | ✔️ | ✖️ | ✖️ | ✖️ | ✔️* |
| Ver o próprio pedido | ✖️ | ✔️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Ver, aprovar, recusar pedidos | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️ |
| Gerar código de primeiro acesso | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️* |
| Assumir cargo com código de posse | ✖️ | ✔️* | ✔️* | ✔️* | ✔️* | ✔️* |
| Ver o painel | ✖️ | ✖️ | ✖️ | ✔️* | ✔️* | ✔️ |
| Ver a árvore de docentes e discentes | ✖️ | ✖️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Ver a lista de docentes e o perfil de um docente | ✖️ | ✖️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Ver orientandos e prazos no perfil do docente | ✖️ | ✖️ | ✖️ | ✔️* | ✔️* | ✔️ |
| Cadastrar ou remover docente | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️* |
| Editar cadastro de docente | ✖️ | ✖️ | ✖️ | ✔️* | ✔️* | ✔️ |
| Ver a lista de discentes | ✖️ | ✖️ | ✖️ | ✔️* | ✔️* | ✔️ |
| Cadastrar discente | ✖️ | ✖️ | ✖️ | ✔️* | ✔️* | ✔️ |
| Ver o percurso de um discente | ✖️ | ✖️ | ✔️* | ✖️ | ✔️ | ✔️ |
| Editar dados pessoais e currículo do discente | ✖️ | ✖️ | ✔️* | ✖️ | ✔️ | ✔️ |
| Editar e-mail, matrícula, nível, ingresso, linha, tema | ✖️ | ✖️ | ✖️ | ✖️ | ✔️ | ✔️ |
| Plano, disciplinas, qualificação, defesa | ✖️ | ✖️ | ✖️ | ✖️ | ✔️ | ✔️ |
| Incluir ou encerrar coorientação | ✖️ | ✖️ | ✖️ | ✖️ | ✔️ | ✔️ |
| Trocar o orientador principal | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️* |
| Conceder ou remover prorrogação | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️ |
| Registrar ou desfazer desligamento | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️ |
| Excluir discente | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️* |
| Ver tarefas de um discente | ✖️ | ✖️ | ✔️* | ✖️ | ✔️ | ✔️ |
| Criar e gerir tarefas | ✖️ | ✖️ | ✔️* | ✖️ | ✔️ | ✔️ |
| Ver as próprias pendências | ✖️ | ✖️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Ver produção publicada | ✖️ | ✖️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Ver artigo em andamento ou abandonado | ✖️ | ✖️ | ✔️* | ✔️* | ✔️* | ✔️ |
| Registrar produção | ✖️ | ✖️ | ✔️* | ✔️* | ✔️* | ✔️ |
| Editar produção | ✖️ | ✖️ | ✔️* | ✔️* | ✔️* | ✔️* |
| Apagar produção | ✖️ | ✖️ | ✔️* | ✔️* | ✔️* | ✔️ |
| Ver etapas de publicação / nova submissão | ✖️ | ✖️ | ✔️* | ✔️* | ✔️* | ✔️ |
| Ver programa, prazos e catálogos | ✖️ | ✖️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Alterar catálogos (disciplinas, linhas, veículos) | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️ |
| Alterar programa e prazos | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️* |
| Ver cargos, ocupantes e histórico | ✖️ | ✖️ | ✔️ | ✔️ | ✔️ | ✔️ |
| Ver a indicação de sucessão em aberto | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️ |
| Escrever, finalizar e ler o legado | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️* |
| Indicar sucessor | ✖️ | ✖️ | ✖️ | ✖️ | ✖️ | ✔️* |

**Condições (✔️\*)**
- **Pedir acesso (coordenação):** só se a pessoa da coordenação ainda não tiver perfil de docente ou discente.
- **Gerar código de acesso, trocar orientador principal, alterar prazos do programa, indicar sucessor:** login
  nos últimos 15 minutos. Senão: "Esta ação exige login recente. Saia, entre de novo com a sua senha e repita a
  operação."
- **Assumir cargo:** só com indicação válida para o próprio e-mail.
- **Painel, lista de discentes (docente):** só os próprios orientandos e coorientandos.
- **Orientandos no perfil do docente:** só no próprio perfil.
- **Cadastrar discente (docente):** vira o orientador principal.
- **Editar cadastro de docente:** só o próprio, sem vínculo, situação nem e-mail.
- **Remover docente:** só sem orientandos.
- **Excluir discente:** só sem registros de percurso.
- **Discente — percurso, dados e tarefas:** só os seus; tarefas conforme o quadro de 4.10.
- **Ver artigo em andamento:** autores, orientação de discente autor, coordenação.
- **Registrar produção:** estar entre os autores (ou ter um orientando entre eles).
- **Editar produção:** autor do programa; orientação de discente autor enquanto não publicada; coordenação
  (com motivo, se for artigo em andamento de outros). Tirar autores do programa: docente autor ou coordenação.
- **Apagar produção:** quem registrou, docente autor ou coordenação.
- **Etapas de publicação:** autores do programa, orientação de discente autor, coordenação.
- **Legado:** escrever e finalizar só o do próprio mandato; ler o legado recebido do antecessor.
- **Indicar sucessor:** do próprio cargo, com legado finalizado; do outro cargo só em emergência, com motivo.
- **Coordenação sem revalidação:** perde tudo o que está marcado para Coord. e fica com o papel que tiver.

---

## 7. O livro de registros — o que o sistema lembra e o que esquece de propósito

**O que fica registrado** (quem, quando, com qual papel, o que, antes e depois, motivo quando houver):
- Acesso: conta criada; login aceito; login negado (motivo: e-mail/senha incorretos, bloqueio, código de acesso
  inválido); saída; troca de senha; senha definida com código; código de acesso gerado.
- Pedidos de acesso: criação (com os dados pedidos), aprovação, recusa (com motivo).
- Toda criação, alteração e remoção de docente, discente, percurso (plano, disciplinas, qualificação, defesa,
  tema), orientação, prorrogação, desligamento, programa e prazos, catálogos.
- Produções: criação, alteração (com o motivo da coordenação, quando exigido), remoção; publicação pela etapa
  "Publicado".
- Tarefas: criação (inclusive o modelo de artigo), alteração, conclusão, reabertura, exclusão, nova submissão.
- Coordenação: primeiro mandato; legado alterado, finalizado e lido; sucessor indicado (cargo, e-mail,
  validade, emergência, se cancelou uma indicação anterior); código de posse errado; bloqueio do código; posse.

**O que nunca é registrado:** senhas, códigos de acesso, códigos de posse, dados de conexão. Leituras comuns
(quem abriu qual página) também não.

**Pode ser apagado ou alterado?** Não. O registro é só de acréscimo: nem a coordenação nem o próprio sistema
conseguem mudar ou apagar uma linha. Isso garante que ninguém apague o próprio rastro.

**Por quanto tempo?** Indefinidamente (decisão da coordenação: memória institucional).

⚠️ **Não há tela para consultar o registro.** O plano previa que a coordenação pudesse vê-lo, mas hoje ele só
pode ser lido pela equipe técnica, fora das telas do sistema.

---

## 8. Privacidade e confiança

- **Só e-mails institucionais** entram. Não há login com conta externa.
- **Mínimo necessário:** docente vê só os próprios orientandos; discente só o próprio percurso; a árvore pública
  mostra apenas nome, nível e vínculo; artigos em andamento ficam restritos aos envolvidos.
- **Conta nova não vê nada** até a coordenação aprovar, porque não há verificação por e-mail. E-mails cadastrados
  pela equipe só ganham senha com um código entregue pessoalmente.
- **Mensagens neutras no login:** o sistema não revela se um e-mail tem conta.
- **Bloqueios:** 5 erros seguidos de senha ou código de acesso → 15 minutos de bloqueio do login; 5 erros do código
  de posse → 15 minutos de bloqueio da posse.
- **Códigos mostrados uma vez** e guardados de forma que nem a coordenação consiga lê-los de volta. Valem por tempo
  curto e uma única vez.
- **Revalidação da coordenação** (30 dias / 8 horas) e **login recente** (15 minutos) para ações críticas.
- **Legado sem senhas:** os itens de acesso dizem *como pedir* cada acesso, nunca a senha.
- **Motivos** de prorrogação e desligamento: orientação para citar só o processo SEI (podem envolver saúde).
- **Direitos do titular:** correção dos próprios dados pessoais e currículo pelo sistema; demais pedidos à
  secretaria ou ao encarregado de dados.

---

## 9. Bastidores — o que está congelado ou só planejado

### 🧊 Congelado
- **Coleta da produção docente no OpenAlex** (base pública de publicações): buscar o perfil do docente pelo nome
  ou ORCID, escolher entre perfis parecidos, coletar as obras, deduplicar por DOI, vincular coautores discentes e
  calcular métricas (índice h, h5 dos últimos 5 anos, i10, total de citações e de obras, data da coleta).
  **Motivo:** os dados do OpenAlex têm erros conhecidos (autores trocados, obras de homônimos). Hoje os botões
  ficam escondidos, e a lista de docentes mostra a informação "coletado em" como "Nunca".
- **Importadores dos sistemas antigos** (SAGA e Poshboard): convertiam docentes, discentes, plano, prazo final
  (virava prorrogação), qualificação, defesa, desligamento, disciplinas, linhas, veículos e produções.
  **Motivo:** serão retomados numa fase de carga de dados.

### 📝 Só planejado
- Envio do **currículo Lattes em XML** (docentes e discentes); o formato dos discentes não foi definido.
- **Cursos e formação** no currículo do discente.
- **Lembretes de prazo por e-mail** (hoje só há indicação visual).
- **Cópias de segurança** dos dados (risco alto: dados guardados para sempre).
- **Painel histórico** de publicações e alunos, com dados agregados ou anonimizados.
- **Saída de emergência** quando titular e vice estão indisponíveis ao mesmo tempo (hoje só há a emergência pelo
  outro cargo).
- **Segundo fator** de autenticação opcional para a coordenação.
- **Tela da auditoria** para a coordenação, **exportações** e **encerrar conexões de outras pessoas** (previstos
  no plano, sem funcionamento).
- Hospedagem no Brasil ou na infraestrutura da Unipampa.
- Validação do aviso de privacidade com o encarregado de dados.

---

## 10. Para quem vai reconstruir

### (a) Fichas de informação que precisam existir
- **Programa** (uma só): nome, sigla, alerta de prazo do discente (dias), alerta de tarefas (dias); por nível:
  meses para concluir, meses para qualificar, créditos mínimos.
- **Pessoa:** nome, nome social, e-mail institucional (único), telefone, senha protegida, último login, tentativas
  erradas, bloqueado até, código de acesso protegido e validade.
- **Docente:** pessoa, vínculo (permanente/colaborador/visitante), linha, Lattes, ORCID, resumo, ativo.
- **Discente:** pessoa, matrícula (única), nível, data de ingresso, linha, tema, Lattes, ORCID, resumo, quem cadastrou.
- **Orientação:** discente, docente, tipo (orientador/coorientador), início, fim, quem definiu. Um só orientador
  vigente por discente.
- **Plano de trabalho:** discente, título do projeto, resumo, data de aprovação, disciplinas planejadas.
- **Disciplina cursada:** discente, disciplina, semestre (AAAA/1|2), situação, conceito. Única por discente +
  disciplina + semestre.
- **Avaliação** (qualificação e defesa): discente, tipo, data, título, resultado, observação; **membros da banca**:
  nome, instituição, papel, docente do programa (opcional).
- **Prorrogação:** discente, meses, motivo, data de concessão, quem concedeu.
- **Desligamento:** discente, data, motivo, quem registrou.
- **Catálogos:** disciplina (código, nome, créditos, obrigatória); linha (nome, descrição); veículo (nome, ISSNs, Qualis).
- **Produção:** tipo, título, situação da publicação, ano, data, DOI (único), link, veículo/ISSN/Qualis, detalhes
  por tipo, quem registrou; **autores:** ordem, nome, discente ou docente do programa (opcional), correspondente.
- **Tarefa:** tarefa-mãe (opcional), tipo, código da etapa do modelo, ordem, título, descrição, prazo, responsável,
  situação, quem criou e quando, quem concluiu e quando, discente e/ou produção de contexto.
- **Solicitação de acesso:** pessoa, perfil, dados do pedido, situação, criada em, decidida por, decidida em, motivo.
- **Cargo:** código, nome, duração do mandato (24 meses).
- **Mandato:** cargo, pessoa, início, fim previsto, encerrado em, motivo do encerramento, quem registrou.
- **Legado:** mandato, observações, finalizado em, não entregue, lido por, lido em; **itens:** ordem, tipo,
  descrição, prazo, resolvido.
- **Indicação de sucessão:** mandato, e-mail indicado, código protegido, criada em/por, válida até, emergência,
  motivo, tentativas, bloqueado até, usada em, cancelada em.
- **Conexão (sessão):** pessoa, criada em, login em, último uso, expira em, encerrada em, coordenação suspensa.
- **Registro de atividades:** quando, quem, papéis, ação, o que (tipo e identificador), antes, depois, motivo.
  Só acréscimo.

### (b) Regras que o sistema deve calcular, nunca pedir que alguém digite
- Prazo de qualificação e de conclusão; soma de prorrogações; regra do último dia do mês.
- Vínculo, fase, prazo vencido, qualificação atrasada, prazo próximo, em dia, pendências.
- Dias até o prazo, meses no programa, tempo de titulação, titulou no prazo.
- Créditos concluídos, disciplinas cumpridas, pendentes e fora do plano.
- Situação de prazo das tarefas, progresso e pior prazo da tarefa-mãe.
- Estado do mandato (vigente, pendente de sucessão, encerrado) e aviso de fim.
- Validade do código de posse; fim previsto do novo mandato.
- Papel da pessoa a cada acesso (coordenação, docente, discente, pendente) e se a coordenação está válida.
- Qualis herdado pelo ISSN; nome do autor do programa; tema a partir do título da defesa.
- Totais do painel, por orientador, por ano, tempo médio e mediano de titulação, produção dos últimos 5 anos.
- Legado pré-preenchido com as pendências do dia.

### (c) Ações que precisam deixar registro
Todas as do capítulo 7, na **mesma operação** da mudança: se a mudança acontece, o registro também; se falha,
nenhum dos dois.

### (d) Lembretes e avisos automáticos esperados
- Aviso no topo da tela: fim de mandato (60 dias antes e depois do fim); revalidação da coordenação; mandato
  pendente de sucessão.
- Quadro "Assumir cargo" para quem tem indicação válida.
- Etiquetas e recortes de prazo vencido, qualificação atrasada e prazo próximo; etiquetas de tarefas vencidas e
  próximas; lista "Minhas pendências".
- Pedido de acesso: situação visível para quem pediu (pendente, recusado com motivo).
- Não existem hoje avisos por e-mail (📝 Só planejado).

### (e) Casos-limite que não podem ser esquecidos
- O prazo vence no **dia seguinte** à data; o "hoje" é o de Brasília.
- 31/01 + 1 mês = 28/02 (ou 29/02); 31/08 + 6 meses = 28/02.
- Titulados e desligados nunca aparecem como atrasados. Defesa reprovada não titula.
- Defesa aprovada exige qualificação aprovada; defesa não pode ser anterior à qualificação nem ao ingresso;
  qualificação de titulado precisa estar aprovada; titulado não pode ser desligado; desligado não recebe defesa.
- Mesma disciplina no mesmo semestre substitui o registro anterior.
- Trocar o orientador: o coorientador promovido deixa de ser coorientador; o antigo perde o acesso na hora.
- Discente com qualquer registro de percurso não pode ser excluído; docente com orientandos não pode ser removido.
- Uma pessoa pode ser docente e discente ao mesmo tempo; nesse caso prevalece o papel de docente.
  ⚠️ Não confirmado: como essa pessoa vê o próprio percurso de discente.
- Quem ocupa a coordenação também pode ser docente; sem revalidação, cai para docente.
- Coordenação suspensa por 8 horas sem uso só volta com novo login, mesmo que a pessoa continue clicando.
- Indicação nova cancela a anterior; código vencido não encerra o mandato; o mandato nunca termina sozinho.
- O sucessor pode não ter perfil nenhum e precisa estar logado com o **mesmo e-mail** indicado.
- Os erros do código de acesso contam no mesmo bloqueio do login.
- DOI comparado sem prefixo e sem diferença de maiúsculas; ISSN normalizado como 0000-0000.
- Concluir a etapa "Publicado" publica a produção e fecha a tarefa-mãe; nova submissão reabre a tarefa-mãe.
- Produções em andamento sem ano não são cortadas pelo filtro de anos.
- O legado pré-preenchido é montado **uma vez**, na primeira visita, com a foto daquele dia.

---

## 11. Perguntas em aberto

1. ⚠️ **Tela da auditoria:** o plano previa consulta pela coordenação; hoje não existe. Deve existir na nova versão?
2. ⚠️ **Alerta de tarefas:** o número de dias (padrão 7) é configurável, mas não aparece na tela de Cadastros.
   Deve aparecer?
3. ⚠️ **Situações "em andamento" e "cancelada" das tarefas:** existem no modelo (o progresso ignora as canceladas),
   mas nenhuma tela leva uma tarefa a esses estados. Hoje, na prática, só há "aberta" e "concluída", e cancelar =
   excluir. Manter assim?
4. ⚠️ **Pessoa que é docente e discente ao mesmo tempo:** o papel de docente prevalece e o percurso de discente
   dela fica sem acesso pela tela. Isso é desejado?
5. ⚠️ **Troca de senha:** trocar a senha não encerra as outras conexões abertas da pessoa. Deve encerrar?
6. ⚠️ **Horário do bloqueio da posse:** a mensagem "Tente de novo depois das HH:MM" mostra o horário em UTC, não o de
   Brasília. Corrigir na nova versão.
7. ⚠️ **Encerrar conexões de outras pessoas** (coordenação) e **exportações**: previstos no plano, não existem.
   Entram no escopo?
8. ⚠️ **Limpeza de conexões antigas:** o plano fala em apagar conexões expiradas após 90 dias; não foi encontrado
   esse comportamento.
9. ⚠️ **Divergência de documentação:** partes do plano ainda descrevem login com conta Google e cadastro de discente
   só pelo docente. O sistema atual usa e-mail e senha próprios e aceita pedido de acesso do próprio discente.
   Vale o comportamento atual.
10. ⚠️ **Base legal, retenção indefinida, transferência internacional e canal do titular:** dependem da validação
    com o encarregado de dados (DPO) da Unipampa. A mudança para o Google Workspace altera onde os dados ficam e
    exige revisar o aviso de privacidade.
11. ⚠️ **Emergência dupla:** se titular e vice ficarem indisponíveis ao mesmo tempo, não há caminho pelas telas.
    Como a nova versão deve tratar isso?
12. ⚠️ **Cópias de segurança:** hoje não existem. Como serão feitas na nova versão?
13. ⚠️ **Reprovação na qualificação:** o discente continua "não qualificado" e com o prazo correndo; não há limite de
    tentativas nem efeito automático. Confirmar se o regimento exige algo além disso.
