# SIGA PPGES

Sistema de gestão acadêmica do Mestrado Profissional em Engenharia de Software da UNIPAMPA. A interface estática é publicada pelo GitHub Pages e usa um serviço Google Apps Script. O backend autentica o usuário pelo Google, aplica as permissões acadêmicas, persiste registros no Sheets e guarda anexos no Drive institucional. A configuração que acompanha o repositório abre uma demonstração com dados fictícios.

Consulte a [especificação](specs/README.md), a [matriz de permissões](specs/05-personas-papeis-e-permissoes.md) e as [pendências de homologação](specs/17-lacunas-e-questoes-abertas.md).

## Demonstração local

Na raiz do repositório, execute o servidor estático em um terminal.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Em macOS ou Linux, use `python3` no lugar de `py`. Abra [localhost na porta 8000](http://127.0.0.1:8000/) no navegador. A demonstração funciona sem Google Workspace. O menu do perfil permite simular diferentes papéis e reiniciar os exemplos. As alterações de demonstração ficam na sessão do navegador. O conteúdo dos anexos existe somente enquanto a página estiver aberta. Use dados e arquivos fictícios na demonstração.

Para rodar os testes de domínio com Node.js 20 ou posterior:

```text
node --test
```

## Instalação institucional

Use um ambiente de homologação com planilha, pastas, cliente OAuth e projeto Apps Script próprios. Separe a operação institucional da demonstração e da homologação. O administrador do Workspace deve validar o consentimento OAuth, a implantação do aplicativo web e a política de acesso às pastas.

### 1. Prepare o Google Workspace

1. Com a conta institucional responsável pela implantação, crie uma planilha vazia e uma pasta de evidências controlada. Prepare uma segunda pasta exclusiva para casos restritos se esses processos forem habilitados. A conta de implantação precisa editar a planilha e adicionar arquivos nas pastas.
2. Restrinja o acesso direto à custódia institucional. Revise os acessos herdados, inclusive em drives compartilhados. O armazenamento admite o proprietário e as contas ou grupos de custódia explicitamente cadastrados. O backend verifica a política da pasta e dos anexos. Os usuários da aplicação recebem os arquivos pelo serviço autenticado.
3. Crie um projeto Apps Script independente. Copie os arquivos `.gs` e `Bridge.html` do diretório [google-apps-script](google-apps-script). No editor, exiba o manifesto pelas configurações do projeto e replique [appsscript.json](google-apps-script/appsscript.json). Carregue `Domain.gs` junto aos demais arquivos.
4. Confirme em **Serviços** que os serviços avançados Sheets v4 e Drive v3 estão ativos com os símbolos `Sheets` e `Drive`. Se o Apps Script estiver associado a um projeto gerenciado no console do Google Cloud, habilite a Google Sheets API e a Google Drive API nele. O manifesto autoriza o executor do Apps Script a operar Sheets, Drive e solicitações externas. Esses escopos pertencem ao executor. O consentimento das contas que entram no portal usa `openid email profile`. [Serviços avançados do Apps Script](https://developers.google.com/apps-script/guides/services/advanced)

### 2. Configure o Google OAuth e as propriedades

Crie um cliente OAuth Google do tipo **Aplicativo da Web** com o público aprovado pela instituição. Em **Origens JavaScript autorizadas**, cadastre a origem HTTPS do GitHub Pages ou do domínio personalizado, com esquema e host, como `https://organizacao.github.io`. Para uma página de repositório, a pasta do projeto fica fora da origem. O login em popup usa essa mesma origem na troca do código no servidor. [Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-code-model)

No Apps Script, abra **Configurações do projeto → Propriedades do script**. Cadastre as propriedades abaixo. Use o identificador da planilha e o identificador de cada pasta, disponíveis em suas URLs. A URL pública do Apps Script e o ID do cliente OAuth serão usados pelo frontend. O segredo do cliente permanece nas propriedades do projeto Apps Script.

| Propriedade | Valor esperado |
|---|---|
| `PPGES_SITE_ORIGIN` | Origem HTTPS exata autorizada no OAuth, sem caminho ou barra final |
| `PPGES_OAUTH_CLIENT_ID` | ID do cliente OAuth do portal |
| `PPGES_OAUTH_CLIENT_SECRET` | Segredo do mesmo cliente |
| `PPGES_SPREADSHEET_ID` | ID da planilha operacional do ambiente |
| `PPGES_EVIDENCE_FOLDER_ID` | ID da pasta de evidências acadêmicas do ambiente |
| `PPGES_RESTRICTED_FOLDER_ID` | ID da pasta separada, exigido para anexos restritos |
| `PPGES_ALLOWED_DOMAINS` | Domínios Google Workspace autorizados, separados por vírgula. Padrão `unipampa.edu.br` |
| `PPGES_STORAGE_CUSTODIANS` | E-mails de usuários ou grupos com acesso direto aprovado ao armazenamento, separados por vírgula. O proprietário é aceito por padrão |
| `PPGES_SENSITIVE_ACCESS_IDS` | IDs da aba `Access` com autorização adicional de tratamento sensível. Configure apenas para as responsabilidades designadas |
| `PPGES_ALLOW_EXTERNAL_GOOGLE` | `false` por padrão. `true` permite autenticação individual autorizada para avaliador, coorientador e egresso, conforme escopo e política OAuth |

Uma mudança de host exige revisar em conjunto a origem da página, a origem autorizada no cliente Google e `PPGES_SITE_ORIGIN`. Guarde valores institucionais, segredos e credenciais fora do Git, do frontend e de registros públicos.

### 3. Inicialize o armazenamento e autorize os usuários

1. No editor Apps Script, salve todos os arquivos, selecione `initializeProject_` no seletor de funções e clique em **Executar** com a conta de implantação. Conceda as permissões solicitadas e confira o resultado em **Execuções**. A função é privada para a ponte do navegador. Se o seletor do editor ocultar funções privadas, crie temporariamente no editor um invólucro como `function prepararProjeto() { return initializeProject_(); }`, execute-o e remova-o antes de criar a versão web. [Execução no editor](https://developers.google.com/apps-script/guides/standalone), [Funções privadas](https://developers.google.com/apps-script/guides/html/communication#private_functions)
2. A inicialização cria as abas operacionais e valida seus cabeçalhos e as permissões de armazenamento. Ela preserva as linhas existentes. Mantenha a estrutura resultante e use a aplicação para operações acadêmicas.
3. Na aba restrita `Access`, acrescente uma linha por conta previamente autorizada. Cadastre pelo menos um perfil de Coordenação para homologar a base inicial.

| Coluna | Preenchimento |
|---|---|
| `id` | Identificador estável e único da conta dentro da aplicação. Use-o no campo de vínculo de usuário de discente/docente e nas atribuições de casos |
| `sub` | Identificador estável Google, armazenado como texto. Deixe em branco para vincular uma conta institucional pré-autorizada no primeiro login. Em conta externa para a qual o Google não é autoridade sobre o endereço, preencha o `sub` verificado no provisionamento |
| `email` | Endereço Google atual e verificado. Alterações de endereço exigem conciliar o cadastro e autenticar novamente |
| `name` | Nome de exibição. Quando vazio, a aplicação pode usar o nome retornado pelo Google |
| `roles` | Papéis separados por vírgula. O primeiro é a seleção inicial. Exemplo `coordenacao,orientador` |
| `enabled` | Valor booleano `TRUE` para autorizar. Use `FALSE` para revogar |
| `startsAt`, `endsAt` | Início inclusivo e fim exclusivo. Deixe em branco quando o limite não se aplicar. Use data e hora ISO 8601 como texto, incluindo fuso. Exemplo `2027-02-01T00:00:00-03:00` |

Use os papéis `coordenacao`, `secretaria`, `discente`, `docente`, `orientador`, `coorientador`, `conselho`, `comissao`, `avaliador`, `capes`, `administrador` e `egresso` conforme responsabilidade. Papéis e vínculos possuem escopos distintos. Conselho, comissão e avaliação exigem atribuição com janela vigente no caso. Coorientação exige vínculo com ato e escopo delegado. O administrador técnico tem acesso à trilha operacional. As operações acadêmicas exigem papéis operacionais próprios. Defina o ID de usuário no vínculo discente ou docente para relacionar a pessoa institucional à conta autenticada.

### 4. Implante o serviço e publique o portal

1. No Apps Script, use **Implantar → Nova implantação → Aplicativo da Web**. Configure a execução como a conta que implanta e permita o carregamento anônimo da ponte, conforme a política do Workspace. O iframe técnico só aceita mensagens da origem configurada e as operações acadêmicas exigem uma sessão autorizada. Copie a URL da implantação terminada em `/exec`. Use versões publicadas para homologação e operação. [Implantação Apps Script](https://developers.google.com/apps-script/guides/web)
2. No GitHub, selecione **GitHub Actions** como origem no menu **Settings → Pages**. Em **Settings → Secrets and variables → Actions → Variables**, configure `PPGES_APPS_SCRIPT_URL` com a URL `/exec` e `PPGES_OAUTH_CLIENT_ID` com o ID de cliente Google. Opcionalmente, defina `PPGES_WORKSPACE_DOMAIN` para a sugestão de domínio na tela Google. O backend aplica sua própria política de autenticação. [Configuração do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Execute manualmente o workflow Pages na revisão desejada. Com URL e cliente configurados, a versão publicada usa o ambiente institucional. Com ambos vazios, publica o modo de demonstração. Uma configuração parcial interrompe a publicação.
4. Confira a URL publicada em HTTPS, o modo exibido e o login. Para futuras mudanças, execute os testes, atualize a implantação do Apps Script com uma nova versão e publique o frontend compatível. Preserve a revisão anteriormente homologada para reversão.

### 5. Homologue com dados fictícios

- Use contas de teste para Coordenação, Secretaria, discente e orientador. Confirme o acesso após provisionar a conta e teste um login sem cadastro. Com dois vínculos discentes, confirme o isolamento dos dossiês, inclusive ao trocar de papel e após revogar acesso em `Access`.
- Cadastre vínculos, confirme uma produção fictícia, protocole um pedido, registre deliberação com referência fictícia e verifique o crédito pendente no dossiê. Faça a conciliação com um comprovante fictício e confirme um único lançamento. Teste duas edições simultâneas do mesmo registro.
- Anexe um PDF de teste, baixe com papel autorizado, repita em um caso restrito e verifique a ausência do anexo em perfil sem escopo. Confira a auditoria e a reautenticação após perda da sessão.
- Feche uma projeção CAPES de teste, exporte e compare com os registros geradores. Confira separadamente a aplicabilidade da versão normativa, das rubricas e dos critérios do ciclo antes de operar com dados reais.

## Operação e recuperação

Os anexos aceitos são PDF, PNG e JPEG de até 5 MiB. O serviço verifica tipo, assinatura, tamanho, integridade do arquivo e escopo em cada download. Sessões institucionais duram até 30 minutos e podem ser encerradas antes se o cache for limpo ou a autorização for revogada.

Alteração, efeitos sobre créditos e prazo, histórico, auditoria e recibo de repetição são gravados em lote no Sheets. As versões do mesmo registro ficam disponíveis à Coordenação e Secretaria dentro do escopo. A interface de auditoria consulta até 500 eventos recentes. O histórico integral permanece no armazenamento institucional.

Mantenha cópias autorizadas da planilha, dos arquivos e das versões do Apps Script com frequência alinhada ao [plano de recuperação](specs/10-arquitetura.md#proposta-para-o-ppges). Preserve vínculos entre arquivos e metadados, permissões e referências de protocolo. Ensaie a restauração em um ambiente isolado e confira registros, créditos, histórico, anexos e permissões antes de retomar a operação. Quando um envio ficar pendente, confira o estado do registro e o recibo de repetição com a custódia. Preserve evidências sujeitas a retenção ou ordem de guarda.

O Apps Script e o Sheets estão sujeitos às cotas da conta de implantação. Meça volume, latência e concorrência antes de liberar o uso institucional. Os painéis CAPES e exportações apoiam a conferência, e os lançamentos oficiais continuam autorizados nos respectivos sistemas. GURI, SEI e Sucupira entram pelo registro de referência, conferência e conciliação. Consulte [integrações](specs/14-integracoes-google-workspace.md) e [cotas do Apps Script](https://developers.google.com/apps-script/guides/services/quotas).

Em **Discentes → Importar conferência**, Coordenação ou Secretaria pode conferir até 100 linhas de vínculos ou créditos por CSV, com prévia, comparação de chaves e resultado por linha. Use o modelo da interface e associe cada lançamento ao comprovante oficial. Cada linha é transacionada individualmente. Em caso de interrupção, confira as linhas concluídas e repita as pendentes.

Em **Calendário acadêmico**, qualificações, defesas e seminários visíveis podem ser baixados em formato iCalendar para importação na agenda. A exportação contém tipo e datas, com classificação privada. Em **Indicadores e CAPES**, o portfólio do ciclo e os fechamentos podem ser exportados para conferência. O CSV de um fechamento usa os cálculos congelados na data de corte registrada.
