# Roadmap e MVP

Priorizar valor acadêmico, ganho CAPES, frequência, retrabalho evitado e geração orgânica de dados. Aplicar como condições a autoridade normativa confirmada, dependências e maturidade operacional. Frequência abaixo é hipótese pela repetição em fontes amostradas. Confirmar volume com contagens anonimizadas de um semestre.

| Bloco | Valor gestão / CAPES | Frequência e retrabalho | Dependência, complexidade e risco | Ordem |
|---|---|---|---|---|
| Identidade, vínculo, evidência e decisão | Alto / alto | Transversal, elimina referências manuais | Política do tenant, identidade e autoridade. Risco alto | F0 |
| Produção, crédito, dossiê, conciliação | Alto / alto | Recorrente em atas e planilhas, elimina repetição | Ato e tabelas conflitantes. Começar pelo registro de decisão formal | F1 |
| Plano, orientação e prazos | Alto / médio | Acompanhamento contínuo e atualização recorrente | Histórico GURI, regra por regime e acesso ao plano | F1 |
| Currículo, estágio, seminário e bancas | Alto / alto | Semestral ou por etapa, vários formulários | Verificação de coortes, competência, prazos e integração SEI | F2 |
| Docentes, projetos, egressos e avaliação | Alto / alto | Vínculos contínuos e compilação quadrienal | Denominadores, evidências, escopo e grupo CAPES | F2–F3 |
| Seleção, oferta, bolsas e auxílios | Médio–alto / médio | Sazonal, muitos documentos e critérios | Candidaturas externas, dados sensíveis e regulamentos | F3 |
| Infraestrutura, declarações e fluxos especiais | Variável / médio | Confirmar demanda | Governança documental e responsáveis | F4 |

**F0 · Fundação.** Confirmar Q-001–Q-004, Q-009 e Q-010 no nível necessário ao piloto. Homologar ponte OAuth, acesso do domínio, perfil de teste, política de backup, trilha e segregação. Inventariar fonte oficial de vínculo, saldo e atos. Entrega aceita por CA-001, CA-012 e rastreio do importador em ambiente de teste.

**F1 · MVP.** PROC-004, 005, 007, 008, 016, 020 e 024 com recorte: importar vínculo e currículo autorizado, registrar plano e quadro de tarefas, vincular produção a discente e docentes, protocolar, colher parecer, registrar ata e decisão, atualizar saldo acadêmico local, enviar conciliação da secretaria e gerar resumo por coorte com evidência. Para prorrogação e migração registrar ato e efeito quando validado. Simular lógica de crédito sem automatizar rubrica contestada. A Coordenação seleciona coorte e amostra que inclua produção compartilhada, indeferimento, deferimento parcial e prorrogação. Demonstrar que o crédito consta uma vez, que a autoria aparece nas visões pertinentes e que a origem do saldo pode ser auditada.

**F2 · Percurso acadêmico e docentes.** Integrações de discente, aproveitamento, estágio, licenças, seminário, proficiência, banca, depósito, título, desligamento, cadastros e credenciamento. Concluir com um percurso sintético integral, migração e exceções verificadas e conferência amostral de casos reais autorizados.

**F3 · Gestão e coleta.** Seleção, oferta, bolsas, auxílios, parcerias, produção de egressos, planejamento, autoavaliação e CAPES. Concluir com o fechamento de um ano de referência, exportação reproduzível e divergências explicadas contra as fontes oficiais. Conciliar cada anexo aplicável e provar que novos eventos atualizam os indicadores.

**F4 · Ampliação.** Incorporar controles adicionais conforme volume, ganho e risco, com resultados de eleição, integridade acadêmica e pós-doutoramento em trilhas segregadas. Revisar carga, retenção, restore e incidentes com responsáveis.

**Metas iniciais propostas para piloto.** Cobrir o ciclo inteiro e todos os grupos de CA pertinentes, 100% de decisões amostradas com autoridade e referência, zero crédito duplicado nos cenários de retry, zero vazamento em testes de escopo, conciliação sem pendências sem responsável. Medir p95 de leitura e de protocolo sem upload a 20 usuários ativos, com alvos de 3 s e 5 s a validar. Medir RPO de até 24 h e RTO de até um dia útil como alvos propostos. Ajustar com DTIC e registrar evidência. Pipeline e interfaces podem ser implementados em incrementos independentes de framework.
