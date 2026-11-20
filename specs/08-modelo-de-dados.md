# Modelo de dados

As abas abaixo são tabelas lógicas em Sheets. Todas recebem ID opaco, criadoEm, origem, versão e metadados de vigência quando aplicáveis. Datas de fato, registro e decisão podem divergir. Evidências binárias ficam no Drive ou no sistema oficial, com metadados no Sheets.

| ID | Tabela e campos principais | Identidade, relação e autoridade |
|---|---|---|
| ENT-001 | Pessoa/Identidade · pessoaId, sub, domínio, e-mail verificado, nome, ORCID/Lattes quando pertinente | sub único por provedor. E-mail mutável. Pessoa externa pode existir sem login. Chaves externas validadas |
| ENT-002 | VínculoDiscente · pessoaId, matrícula oficial, curso, coorte, ingresso, versãoCurricular, situação, linhaId, titulaçãoEm | Chave matrícula+curso. Múltiplos vínculos históricos por pessoa |
| ENT-003 | VínculoDocente, Orientação, Papel · docente/pessoaId, categoria, unidade, início/fim, vínculoDiscenteId, papel, escopo, atoId | Sem sobreposição indevida do titular de orientação. Coorientações distintas, mandatos temporais, histórico de categoria |
| ENT-004 | Currículo/Oferta/MatrículaComponente/Ocorrência · versão, código oficial, grupo, turma, período, conceito, carga, situação, vigência, evento | Chaves por versão e fonte. Ocorrências incluem licença, prazo, proficiência, trancamento e retorno |
| ENT-005 | Solicitação e Item · tipo, solicitante, alvo, regraId, estado, versão, prazos, produçãoId opcional, quantidade requerida | 1:N itens. Submissão congela composição e referências às versões de prova |
| ENT-006 | Parecer/Decisão/Ato · solicitação e item, competência, relator, resultado, motivação, versão julgada, ata/SEI, efeito, referendoId, ciênciaEm | Provisória, final e recurso como registros relacionados. Versões imutáveis |
| ENT-007 | Norma/Regra/Calendário · órgão, número, versão, fonte, status, aprovação, vigência, coorte, condição, expressão declarativa, prova e revisão | IDs distintos para texto e regra efetiva. Teste de sobreposição e precedência |
| ENT-008 | LançamentoCrédito · vínculoId, origem, decisãoId/itemId, unidade, quantidade, rubrica, efetivoEm, comprovanteGURI, status | Chave única pelo evento e item. Estorno referencia original. Totais particionados por categoria e estado de conciliação |
| ENT-009 | Plano e versão · vínculo, objetivo, linha, trajetória, marcos, versão de decisão, vigência | Uma versão formal vigente. Revisões preservam plano julgado |
| ENT-010 | Tarefa e Progresso · planoId, paiId, responsáveis, ordem, estado, prioridade, previstoEm, entrega, validação, evidênciaId | Sem ciclos de subtarefa. Eventos por tarefa e snapshots de seminário |
| ENT-011 | Produção e Classificação · tipo, título, DOI/ISBN/registro/URI, versão técnica, veículo, aceite/publicação, status, classificação, fonte, data e ciclo | DID canônico por tipo de identificador. Sem ID externo, revisão por título, veículo, ano e autoria. Registro vs patente vs artefato identificados |
| ENT-012 | Autoria e VínculoProdução · produçãoId, pessoaId, posição, contribuição, vínculo à época, projeto/linha/dissertaçãoId, intenção de uso | N:M. Coautores externos sem transcrição de dados desnecessários. Distribuição de crédito em ENT-005/006 |
| ENT-013 | Evidência e Associação · fileId/SEI/URI, versão e checksum quando viável, emissor, tipo, validade, acesso, retenção, estado, entidades referenciadas | Binário no Drive restrito. Referência persistente, ACL reconciliada, sem links públicos por padrão |
| ENT-014 | Marco, EventoAcadêmico e Participação · tipo, edição, banca, membros/funções, sessão, horas certificadas, parecer, produto, data, depósito | Distinguir qualificação, defesa, correção, homologação, seminário e oficina |
| ENT-015 | Projeto/Parceria/Impacto · financiador, vínculo, organização, início/fim, instrumento, recurso, público, escopo, linha, métrica anterior/posterior, unidade, período, método, atribuição | Relação N:M com pessoas e produções. Adoção, transferência e impacto são evidências distintas |
| ENT-016 | ObservaçãoEgresso · vínculoId, data, atuação, organização/setor, localização, relação com formação, fonte, situação de contato | Série temporal. Não inferir desemprego por ausência de resposta |
| ENT-017 | Instantâneo/Exportação · ciclo, corte, versões, indicadores, filtros, denominadores, itens selecionados, autor, hash, protocolo | Fechamento imutável por versão. Retificação aponta anterior |
| ENT-018 | Auditoria/Outbox/Idempotência · operaçãoId, ator/papel, alvo, versão, evento, horário, origem, destino, tentativas, correlação | Inserção com mutação de domínio. Cursor, status, erro redigido e controle de reprocessamento |
| ENT-019 | Edital/Candidatura/Avaliação · certame, modalidade, número inscrição, vagas, requisito, documento, nota, decisão, resultado/recurso | Acesso específico. Conversão de aprovado convocado em vínculo apenas após confirmação GURI |
| ENT-020 | Bolsa/Auxílio/Prestação · chamada, fonte, beneficiário, período, valor, decisão, concessão, prestação, vigência | Dados de pagamento no sistema competente sempre que possível |
| ENT-021 | Planejamento/Autoavaliação/Infraestrutura · ciclo, versão, PDI, objetivo, meta, ação, responsável, medida, evidências, privacidade | Vincula instantâneos e fontes. Tratar respostas e agregados com acesso independente |

## Gravação e recuperação

Sheets operacional único para o núcleo transacional. Os índices são projeções reconstruíveis e IDs não dependem da posição física da linha. Atualização restrita ao serviço. Validação de chaves, autorização e versão dentro de LockService do projeto que concentra os escritores, seguida de Sheets API batchUpdate no mesmo arquivo para decisão, saldo local, evento, auditoria e outbox. Concorrência otimista por recordVersion. Chave idempotente por ator/operação e hash do pedido. Repetição com mesmo conteúdo retorna resultado prévio e conteúdo diferente retorna conflito. Uma retentativa após timeout consulta a chave antes de qualquer efeito.

Arquivos ficam em preparação privada até verificação de tipo, tamanho, classificação, hash e permissão. Drive, e-mail e sistemas externos são efeitos assíncronos e reconciliados. Serviço adota efeito já encontrado pelo identificador, põe órfãos em revisão e conserva legal hold. Erros transitórios têm retry com limite, espera exponencial e fila de revisão. Registro de tarefa/decisão só se efetiva com evidência utilizável quando exigida. Separar as projeções CAPES, testes e documentos sensíveis, preservando o núcleo de comando único.

```mermaid
erDiagram
  PESSOA ||--o{ VINCULO_DISCENTE : possui
  PESSOA ||--o{ VINCULO_DOCENTE : possui
  VINCULO_DOCENTE ||--o{ ORIENTACAO : assume
  VINCULO_DISCENTE ||--o{ ORIENTACAO : recebe
  PESSOA ||--o{ AUTORIA : participa
  PRODUCAO ||--o{ AUTORIA : agrega
  VINCULO_DISCENTE ||--o{ SOLICITACAO : protocola
  SOLICITACAO ||--o{ ITEM : contem
  PRODUCAO o|--o{ ITEM : fundamenta
  ITEM ||--o{ DECISAO : recebe
  REGRA ||--o{ DECISAO : fundamenta
  DECISAO ||--o{ CREDITO : efetiva
  VINCULO_DISCENTE ||--o{ CREDITO : integra
  EVIDENCIA ||--o{ ASSOCIACAO : comprova
```
