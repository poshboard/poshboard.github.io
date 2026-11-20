# Segurança, privacidade e LGPD

Proposta técnica fundada em SRC-000 e SRC-051. Antes de dados reais, responsáveis da UNIPAMPA aprovam inventário de tratamento, finalidade pública, base aplicável por operação (incluindo art. 11 para dados sensíveis), responsáveis, operadores, compartilhamentos, transferências e aviso ao titular. Submeter controles e necessidade de RIPD ao encarregado. O tratamento acadêmico e a coleta CAPES têm finalidades distintas e escopos definidos.

| Risco | Controle verificável |
|---|---|
| Acesso horizontal ou por vínculo vencido | Verificar sessão, papel e objeto no backend por operação. Validar acesso a toda evidência, inclusive transferências e exportações. Revogar ACL com registro e conferência |
| Exposição por domínio ou terceiros | Validar sub, audiência, emissor, expiração, desafio, domínio e e-mail verificado. Convidado só em política homologada, identidade individual e vínculo expirável |
| Tokens e segredos | Sessão opaca em memória, TTL e logout. Nenhuma credencial na URL, planilha, logs ou Git. Limitar editores de projeto e permitir rotação. HTTPS e origens explícitas |
| Evidência sensível | Documentos de saúde, cotas e impedimentos em espaço segregado conforme finalidade. Docente comum recebe dados mínimos de providência acadêmica. Pasta de seleção e exportação nominal com ACL própria |
| Injeção e arquivos | Texto escapado, dados de célula como texto seguro, CSV neutraliza fórmulas. Validar tamanho, tipo e assinatura do arquivo no serviço, controlar quarentena e análise institucional conforme risco. Visualizar documento por canal autorizado |
| Vazamento por relatórios e avisos | Exportar por finalidade e papel, confirmar destinatário, redigir dados livres e reduzir granularidade quando grupos pequenos permitem reidentificação. E-mail sem anexos sensíveis e sem tokens |
| Decisão indevida | Separar convocação, parecer, deliberação e efeito oficial. Atribuição técnica não autoriza atos acadêmicos. Ações sensíveis exigem confirmação de autoridade e vínculo a ato |
| Perda ou corrupção | Backups com controle independente, revisão de ACL, restauração e comparação com recibos oficiais. Clones de testes com dados sintéticos |
| Alteração de trilha | Eventos com identidade efetiva, antes/depois limitados, IDs e correlação. Auditoria de fatos e leitura sensível. Revisão periódica por autoridade independente |
| Direitos e retenção | Canal do titular, processo de acesso/correção e retificação ligado a registros. Aplicar temporalidade institucional por classe, legal hold e descarte autorizado com evidência. Incluir cópias e exportações na regra de retenção |
| Incidente | Canal institucional, triagem, contenção, preservação de evidências, avaliação e comunicações pelo controlador conforme obrigações aplicáveis. Exercitar revogação e restauração |

Essa especificação separa dados públicos autorizados, dados acadêmicos restritos e dados sensíveis ou sujeitos a sigilo. A equipe levanta em Q-009 a classificação de cada fluxo e fixa os prazos de retenção a partir da tabela de temporalidade aplicável. Política padrão é acesso mínimo e ausência de privilégio implícito por link.
