# Workflows e estados

RF-004, RF-006, RF-009, RF-012. Configuração por tipo de processo define guardas, órgão, SLA interno, janela legal, devolução, recurso, versão de fonte e dados obrigatórios. Use a instância de decisão prevista na ficha PROC.

```mermaid
stateDiagram-v2
  [*] --> Rascunho
  Rascunho --> Protocolado: submissao valida
  Protocolado --> EmInstrucao: secretaria recebe
  EmInstrucao --> EmDiligencia: pedir complemento
  EmDiligencia --> EmInstrucao: nova versao de prova
  EmInstrucao --> AptoPauta: pareceres completos
  AptoPauta --> Provisorio: ato ad referendum autorizado
  AptoPauta --> Decidido: ato competente
  Provisorio --> Decidido: ratificacao ou nova decisao
  Decidido --> EmRecurso: recurso admitido
  EmRecurso --> Decidido: julgamento do recurso
  Decidido --> Conciliacao: efeito externo requerido
  Decidido --> Encerrado: sem efeito externo pendente
  Conciliacao --> Encerrado: recibo oficial confirmado
```

Desistência, intempestividade e arquivamento são saídas próprias com motivo. Diligência preserva prazo original e só suspende contagem por autorização expressa. Parecer integra instrução. Voto e ato são registrados conforme competência. Decisão tem resultado deferido, parcial ou indeferido com efeito por item. Publicidade e ciência são ações distintas. A ciência é datada e comprovável. Guarde a versão anterior junto de cada reabertura e o fundamento da nova decisão. Assinatura institucional e ato formal permanecem no sistema competente.

**Produção.** Em edição → em verificação → confirmada, com volta para correção, revisão de possível duplicidade ou retificação. Pedido de crédito referencia uma versão confirmada. Crédito local aprovado é explicitamente pendente de conciliação até o GURI. Casos importados e reconciliados ligam a mesma origem, sem segundo saldo.

**Plano.** Rascunho conjunto → anuído → submetido → aprovado ou ajustes. Versão aprovada conserva snapshot. Tarefas têm a fazer, em andamento, em revisão e concluída, mais bloqueada/cancelada com motivo. Entrega concluída só após validação do responsável configurado. Alteração formal de plano percorre nova aprovação. Seminário captura a versão e o progresso disponível na data de apresentação.

**Banca.** Pendente de documentos → elegibilidade conferida → designada → realizada → parecer emitido. Defesa aprovada inicia correções, encaminhamento do orientador, homologações, depósito e emissão do diploma com eventos próprios e ordem homologada em PROC-015. Cancelamento e remarcação não apagam composição e data anteriores.

**Erros.** Instrução parcial não muda saldo. Ato já registrado pode permanecer com pendências de ACL, e-mail ou lançamento oficial, explicitadas ao responsável. Eventos de atualização gerencial usam fila após confirmação, com métricas de atraso e replay.
