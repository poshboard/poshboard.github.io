# Requisitos funcionais

As funcionalidades são propostas, com obrigações dependentes da fonte e do regime. IDs abreviados em intervalos representam a faixa indicada. Os [testes](15-criterios-de-aceitacao.md) usam o mesmo sufixo do requisito e detalham os principais riscos.

| Requisito | Comportamento verificável | Origem | Processo | ENT |
|---|---|---|---|---|
| RF-001 | Autorizar por identidade Google e escopo por objeto e conceder/revogar papel datado, escolher papel efetivo e limitar terceiro a caso específico. | SRC-000, SRC-003, SRC-040, SRC-051 | PROC-005, PROC-021, PROC-026 | 001–003 |
| RF-002 | Consolidar dossiê, eventos, saldo, pendências e situação com origem, data e conciliação exibidas. | SRC-000, SRC-003 art. 28, RN-018, RN-021 | PROC-003, PROC-015–020 | 002–004, 008, 014 |
| RF-003 | Cadastrar atos, versionar e simular regras por coorte/fato, proteger vigência, migrar por decisão e explicar prazo e saldo. | SRC-000, SRC-003 arts. 11–19 e 34, SRC-006–009, RN-001–005 | PROC-006, PROC-008, PROC-016, PROC-020, PROC-031 | 002, 004, 007–008 |
| RF-004 | Protocolar pedidos e itens, instruir, diligenciar, pautar, registrar parecer/referendo/decisão, comunicar, conciliar e tratar recurso quando cabível. | SRC-000, SRC-002, SRC-003, SRC-021, RN-017 | PROC-008, PROC-016, PROC-024 | 005–008, 013, 018 |
| RF-005 | Coeditar plano versionado com anuência, decisão, tarefas/subtarefas, prioridades, datas, responsáveis, marcos, validação e Kanban. | SRC-000 §4.1, SRC-013, SRC-029, RN-007 | PROC-004, PROC-010 | 009–010, 013–014 |
| RF-006 | Registrar produção canônica e autoria, verificar prova e classificação, tratar duplicata, acionar crédito por item e disponibilizar usos distintos em defesa ou CAPES. | SRC-000 §4.2, SRC-007, SRC-008, SRC-012, SRC-021, RN-005–006, RN-010–011 | PROC-007, PROC-008, PROC-013 | 005–008, 011–013 |
| RF-007 | Gerir qualificação, defesa, proficiência, depósito, titulação, seminário e estágio com autoridades, ato e evidência de cada requisito. | SRC-002, SRC-003, SRC-008–011, RN-009–014 | PROC-009–015 | 004–006, 008, 013–014 |
| RF-008 | Administrar atuação docente, categoria, orientações e trocas, com histórico, observação de capacidade e produção vinculada. | SRC-000 §4.3, SRC-002 arts. 40–42, SRC-003 arts. 5–6, SRC-005, RN-008, RN-016 | PROC-005, PROC-021, PROC-026, PROC-028 | 001–003, 006, 011–012, 015 |
| RF-009 | Gerir ocorrências com decisão e alertas explicáveis, priorizar pendências e conciliar impacto no prazo e na situação. | SRC-000 §4.4, SRC-002, SRC-003, SRC-013, RN-002, RN-015, RN-018 | PROC-016–020 | 002, 004–008, 018 |
| RF-010 | Atualizar projeções de CAPES e gestão após evento confirmado, validar dados e exportar instantâneos rastreáveis por ciclo. | SRC-000, SRC-027–028, SRC-030–032, CAPES-001–013 | PROC-007, PROC-015, PROC-021, PROC-025, PROC-027–031 | 003, 011–017, 021 |
| RF-011 | Importar registros autorizados e validar seleção, matrícula, ensino, bolsas, auxílios, recursos e colaboradores com fontes e recibos correspondentes. | SRC-001, SRC-002, SRC-009–011, SRC-024, SRC-028, RN-019–020 | PROC-001–003, PROC-022–023, PROC-025–026, PROC-030, PROC-032–035 | 002–006, 014, 018–021 |
| RF-012 | Rastrear mutações e leituras restritas, tratar concorrência/retry e governar evidências, LGPD, recuperação e minimização. | SRC-000 §6, SRC-040, SRC-050–051, ADR-002–003 | Todos | 007, 013, 018 |
| RF-013 | Fornecer experiência responsiva e acessível, com marca oficial, formulários condicionais, reaproveitamento e acompanhamento de protocolo. | SRC-000 §3 e §6, SRC-015, SRC-040 | Todos | 001, 005, 009, 013 |

Requisitos de qualidade propostos: toda mudança de estado acadêmico auditável, todo saldo reproduzível, ambiente de homologação separado, paginação em listas operacionais, autorizações no serviço, artefatos com acesso efetivo coerente com perfil. Durante piloto, medir metas de latência, recuperação e volume descritas no roadmap. O operador sempre vê pendência de ato, fonte ou dado, inclusive quando o sistema depende de GURI, SEI ou Sucupira.
