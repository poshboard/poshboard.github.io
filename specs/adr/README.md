# Decisões arquiteturais propostas

| ID | Decisão, justificativa e consequência | Reavaliar quando |
|---|---|---|
| ADR-001 | GitHub Pages + Apps Script com ponte RPC HtmlService + Sheets + Drive. Reutiliza a topologia observada no WPIES. Segmentar dados, estado e domínio de execução do aplicativo | DTIC impedir implantação/ponte ou teste institucional falhar. Considerar portal inteiro no HtmlService do mesmo Workspace |
| ADR-002 | Sheets com abas tipadas e IDs, escrita pelo serviço, lote atômico na mesma planilha e outbox para operações externas. Facilita integridade e auditoria verificáveis | Picos, recuperação ou crescimento medidos excederem os limites do piloto. Reduzir escopo síncrono, arquivar e particionar leituras primeiro |
| ADR-003 | Shared Drive governado e ACL por evidência, com repositório restrito separado para documentos de sensibilidade elevada. Preserva acesso por caso e continuidade institucional | Política impedir ACL individual ou acesso de externos. Servir pelo aplicativo com autorização caso a caso ou usar fluxo assistido e SEI |
| ADR-004 | Regras de currículo, procedimentos e CAPES versionadas separadamente. Permite reproduzir decisões sem congelar o cadastro acadêmico | Alteração legislativa, correção de fonte ou mudança no ciclo de avaliação |
| ADR-005 | Integrações por arquivos e reconciliação inicial. Mantém autoridade oficial e reduz dependência de integrações não homologadas | GURI/SEI/Sucupira disponibilizarem interfaces institucionais autorizadas e documentação de contrato |
| ADR-006 | Identidade por sub Google e autorização por vínculo persistido. Sessão revogável sem persistência em navegador, papéis consultados a cada chamada | Política de domínio, convidados ou atuação após egresso exigirem alternativa institucional |
| ADR-007 | Indicadores calculados de eventos confirmados, instantâneos de fechamento e evidências dimensionadas por ciclo | CAPES alterar ficha, campos de coleta ou anexos, com compatibilidade histórica |

Cada ADR deve registrar alternativas testadas, evidência de aprovação, impacto em dados e plano de reversão antes da implantação. Contexto e testes em [arquitetura](../10-arquitetura.md) e [aceitação](../15-criterios-de-aceitacao.md).
