# Sistema Integrado de Gestão Acadêmica do PPGES

Especificação v0.1 · corte documental em 20/11/2026 · Mestrado Profissional em Engenharia de Software, UNIPAMPA, Campus Alegrete.

A ordem de leitura segue descoberta, modelagem, especificação e revisão.

| Etapa | Documentos |
|---|---|
| A · Descoberta | [Visão](01-visao-e-objetivos.md), [fontes e rastreabilidade](02-fontes-e-rastreabilidade.md), [inventário](03-inventario-de-processos.md) |
| B · Modelagem | [Processos atuais e futuros](04-processos-as-is-to-be.md), [papéis](05-personas-papeis-e-permissoes.md), [regras](07-regras-de-negocio.md), [dados](08-modelo-de-dados.md), [estados](09-workflows-e-estados.md) |
| C · Especificação | [Requisitos](06-requisitos-funcionais.md), [arquitetura](10-arquitetura.md), [segurança](11-seguranca-e-lgpd.md), [CAPES](12-capes-sucupira-indicadores.md), [interfaces](13-modulos-e-interfaces.md), [integrações](14-integracoes-google-workspace.md), [decisões](adr/README.md) |
| D · Revisão | [Aceitação](15-criterios-de-aceitacao.md), [MVP](16-roadmap-e-mvp.md), [lacunas](17-lacunas-e-questoes-abertas.md) |

**Convenção.** Fato documentado = F. Regra normativa ou procedimento publicado = N, com status da fonte no catálogo. Melhoria proposta = P. Inferência = I. Pendência de validação = Q. ADR indica decisão recomendada. Identificadores são permanentes. Mudança semântica relevante exige revisão da especificação e novos casos de aceitação. Regras efetivas ganham versões com ato, início, público e transição próprios.

**Leitura para implementação.** Escolha o incremento, localize PROC e RF, siga até RN, ENT, fonte e critérios CA. Valide as questões que bloqueiam somente aquele incremento. Registre mudanças e decisões em Git. Use dados sintéticos no desenvolvimento. As referências internas servem à equipe autorizada e o pacote deve circular segundo a política institucional.
