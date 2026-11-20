# Arquitetura

## Referência verificada

O [WPIES publicado](https://wpies2026.github.io/) entrega HTML, CSS, marca e módulos JavaScript separados. No commit público identificado em SRC-040, index carrega configuração, core, api, demo, views e app. A ponte Apps Script HtmlService fica em iframe e usa postMessage com origem, janela e canal verificados e destino exato. A ponte invoca a entrada RPC pelo google.script.run. O modo demo usa dados fictícios. O fluxo Google Identity Services troca authorization code no servidor com segredo do cliente. O servidor confere desafio de uso único, dados do token retornado pelo Google, domínio, sub e e-mail. Sessão opaca em memória no cliente e hash em CacheService. Uma perda de cache exige nova autenticação.

O Apps Script executa como proprietário. O backend usa Sheets e Drive com conta organizadora, LockService para mutações e controle de versão. A planilha real observada no Drive apresenta Submissions, Settings e Audit. A documentação descreve registro JSON por submissão, índices e compartilhamento controlado dos PDFs com autor e orientador. A equipe organizadora tem leitura via pasta. Cotas de 10 MB por PDF, dez registros por conta e dez versões são do aplicativo de evento. A documentação explicita validação estrutural do PDF no cliente, com verificações limitadas no servidor. A leitura confirmou código, página e metadados. Configuração efetiva do tenant e exercício de login autenticado precisam de homologação local. SRC-040 e SRC-041.

## Proposta para o PPGES

```mermaid
flowchart LR
  U[Usuário] --> F[HTML CSS JS em GitHub Pages]
  F --> G[Google Identity Services]
  F <--> B[Ponte HtmlService]
  B <--> A[RPC Apps Script e módulos de domínio]
  A --> S[Sheets operacional]
  A --> D[Drive institucional com ACL]
  A --> Q[Outbox e tarefas periódicas]
  Q --> R[Relatórios e reconciliação]
  R --> O[GURI SEI Sucupira]
```

Publicar ativos estáticos e configuração pública no GitHub Pages. Usar repositório sob controle da organização, versões reprodutíveis e ambientes distintos. Apps Script contém autorização, validação, comandos, consultas, exportações, reconciliação e tarefas. Segredo e configurações restritas apenas no backend. Evitar copiar o acesso amplo à planilha observado no WPIES. Usar abas tipadas, evento/decisão e projeções conforme ENT-001 a ENT-021. Identidade e sessão seguem ADR-006.

**Contrato lógico.** A ponte recebe operação permitida, versão do contrato, ID de correlação, sessão, escopo do papel ativo, versão do objeto, chave de idempotência para mutações e dados tipados. Resposta informa sucesso, dados autorizados, versão atual ou erro seguro com correlação. Listar por cursor, filtros limitados e capacidade de obter item após reconectar. Operações propostas incluem consultar dossiê, protocolar pedido, registrar parecer, registrar decisão, carregar evidência, reconciliar lançamento e fechar instantâneo. Resultados previsíveis incluem sem sessão, sem acesso, inválido, versão em conflito, dependência temporária e revisão manual. Conservar compatibilidade de contrato durante atualização de frontend/backend.

**Cotas e carga.** Documentação Google informa 6 min por execução, 30 simultâneas por usuário e 1.000 por script. Publicação como proprietário pode concentrar o limite de usuário, além de cotas de Drive, URL Fetch, gatilhos e mensagens. Medir no tenant. Lotes para consultas/importações, índices, paginação, contenção curta de lock, limitar bytes antes do upload, compressão quando apropriada, consolidação de notificações e processos reiniciáveis com cursor. Escalonar exportações, arquivar ciclos encerrados e separar leituras de comando. Cache tipo read-through sem depender dele para integridade ou revogação de papéis.

**Continuidade.** Fazer cópias segregadas por função, capturar dados, metadados Drive, configurações versionadas e vínculo entre ID original e restaurado. Reconstituir projeções por eventos/instantâneos. Restaurar em ambiente isolado, conferir contagens, ACL e links, registrar RPO/RTO medidos. Editor privilegiado de planilha pode mudar a trilha. Espelhar instantâneos e manifestos sob custódia institucional distinta e referenciar atos oficiais.

**Homologação.** Verificar navegadores e dispositivos, rede institucional, URLs redirecionadas, política de iframe técnico, OAuth popup, domínio e escopos, execução como conta institucional e acesso externo governado. Se a ponte for incompatível, manter Apps Script, Sheets e Drive com interface autenticada no HtmlService e landing pública no Pages. Se ACL de terceiros for inviável, usar mediação institucional ou entrega pelo canal oficial. Avaliar infraestrutura adicional apenas após demonstração de requisito essencial inviável no Workspace. [ADRs](adr/README.md) e SRC-050.
