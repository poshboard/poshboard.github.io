# Integrações Google Workspace e institucionais

| Origem/destino | Contrato inicial | Controles e tratamento de erro |
|---|---|---|
| Google Identity Services | Authorization code, escopos de identidade, troca HTTPS do backend e sessão do aplicativo | Desafio único, validações de claims, aprovação Workspace, rejeição segura e novo login |
| Sheets | Escrita central por serviço, lotes validados, ID lógico e versão. Leituras filtradas e snapshots | Controle de concorrência no núcleo, neutralização de fórmulas, rejeição de cabeçalhos e revisão de referências |
| Shared Drive | Pasta por classe e unidade de retenção, arquivos por ID, ACL temporária quando necessária | Reconciliação e revogação, manifesto de arquivos, sem anexos sensíveis em notificações |
| Docs e PDFs | Documento oficial ou modelo versionado. Gerar minuta e resumo com campos estruturados | Registrar versão do template e ato final, incluindo número SEI. Suprimir campos restritos em versões de divulgação |
| Forms | Manter canais existentes quando sua autoridade está confirmada. Importar respostas autorizadas de aba ou exportação | ID de resposta e ID de origem, versão do formulário, evitar duplicação. Não presumir acesso de edição nem licença para identificar respondentes |
| Gmail e Calendar | Notificações por outbox, link para dossiê autorizado e agenda de sessão aprovada | Sem provas e tokens no corpo. Convites por escopo, retry limitado, revisão de entrega inconclusiva |
| GURI | Importação de arquivos autorizados, chaves matrícula/código/turma, data e origem do extrato. Fila de lançamento com comprovante | Staging, verificação de esquema, conflitos e duplicatas, reprocessamento idempotente. Conciliação de cada efeito acadêmico oficial |
| SEI | Número processo/documento e metadado, pacote de apoio para instrução. Assinatura e protocolo no canal oficial | Link ou recibo institucional, revisão de acesso, versionamento do pacote |
| Sucupira | Pacote por ciclo com CSV, planilhas de anexos, narrativa, validação humana e recibo | Mapeamento por versão de Coleta, diferenças campo a campo, retificação rastreável |
| Biblioteca, NIT e parceiros | Referências persistentes a depósito, registro e uso, com atribuição e data | Preservar embargo, confidencialidade e cadeia de autorização |

Migração é um processo de dados com inventário das fontes, mapeamento, validação por amostra autorizada, importação em ambiente de homologação e reconciliação. Por linha, guardar ID legado, revisão, instante e responsável. Dois registros em conflito entram em fila com origens lado a lado. Aprovação da secretaria precede a promoção de dados oficiais. Para documentos, preferir referência ao original autorizado quando a cópia aumentaria risco. Canais institucionais continuam responsáveis pela autoridade do registro. SRC-002, SRC-014, SRC-024, SRC-027, SRC-031, SRC-050.
