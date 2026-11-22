# 00 · Diretrizes de desenvolvimento, testes e Definição de Pronto

Vale para todas as specs desta pasta. Regra central: **todo desenvolvimento é seguido de testes automatizados**, e
uma entrega sem os testes da sua spec não está concluída.

## 1. Arquitetura que deve ser respeitada

| Camada | Arquivo(s) | Regra |
|---|---|---|
| Domínio (regras puras) | `js/domain.js` e `google-apps-script/Domain.gs` | Os dois arquivos são **idênticos byte a byte** (o teste `o backend e o frontend executam a mesma fonte de domínio` garante isso). Toda regra nova fica no domínio, sem acesso a Sheets, Drive ou relógio do sistema, exceto pela função `today()`. |
| Serviço (Apps Script) | `Code.gs`, `Auth.gs`, `Store.gs`, `Evidence.gs` | Autenticação, autorização a cada chamada, lock de mutação, idempotência por `requestId`, versão otimista, gravação em lote com auditoria e histórico (ADR-002). Uma operação nova entra no `switch` de `api()`. |
| Frontend | `js/app.js`, `js/ui.js`, `js/service.js`, `js/data.js` | Mostra só o que o domínio autoriza e nunca é a única barreira. O modo de demonstração (`DemoService` e `data.js`) precisa continuar funcionando com dados fictícios. |
| Importação | `js/imports.js` | Usa staging e validação de cabeçalho, sem efeito antes da confirmação. |

**Proibido nesta etapa:** guardar credencial no navegador, criar uma operação de exclusão física de fato acadêmico,
gravar fora de `persistMutation_` (exceto auditoria de leitura, ver spec 10) e criar uma regra que dependa de um
parâmetro editável sem versão (RN-001).

## 2. Organização dos testes

- **Executor:** `node --test` (Node.js 20 ou mais recente), sem dependências externas, só `node:test`,
  `node:assert/strict` e `node:vm`.
- **Arquivos:**
  - `tests/domain.test.cjs`: regras puras (importa `../js/domain.js`);
  - `tests/backend.test.cjs`: serviço Apps Script carregado em `vm`, com os mocks já existentes (`mockSheets`,
    CacheService, PropertiesService, UrlFetchApp);
  - `tests/imports.test.cjs`: importadores;
  - **novos** arquivos podem ser criados por tema (`tests/calendar.test.cjs`, `tests/catalogs.test.cjs`,
    `tests/situation.test.cjs`, `tests/access-request.test.cjs`, `tests/audit.test.cjs`, `tests/ui.test.cjs`…). Basta
    seguir o padrão `tests/*.test.cjs`.
- **Nome do teste:** começa pelo ID do caso, seguido de uma frase em português que diz o comportamento esperado. Exemplo:
  `test('CT-02.3 prazo vence no dia seguinte à data-limite', …)`.
- **Relógio:** nenhum teste depende da data real. As funções de data recebem `today` como parâmetro ou usam um relógio
  injetável (ver spec 02). Os testes fixam datas como `2026-11-22`.
- **Dados:** fixtures pequenas e sintéticas, montadas por funções (`fixture()`), sem dependência da ordem de
  execução.
- **Cobertura mínima por requisito:**
  1. caminho feliz;
  2. pelo menos uma negação de permissão (`FORBIDDEN`) para cada papel que não pode;
  3. pelo menos um caso-limite (data, vazio, duplicado, versão concorrente) quando houver;
  4. para mutações no backend, que a auditoria e o histórico foram gravados **no mesmo lote** e que a repetição com o
     mesmo `requestId` devolve o mesmo resultado.
- **Frontend:** o comportamento de tela que contém regra (filtros, ordenação, rótulos de situação) vai para funções
  puras testáveis (por exemplo, em `js/ui.js` ou num módulo novo exportado via `module.exports`), testadas em Node.
  A verificação visual fica num roteiro manual (seção 4).

## 3. Definição de Pronto (vale para cada requisito RQ)

1. O código está implementado no domínio e/ou no serviço, e `js/domain.js` é igual a `Domain.gs`.
2. Todos os casos `CT` da spec estão escritos e passando em `node --test`, sem quebrar nenhum teste existente.
3. Cada caso de teste cita no nome o ID `CT-…`, e a spec relaciona cada `CT` a um ou mais `RQ`.
4. O modo de demonstração foi atualizado com os campos novos e não apresenta erro no console ao navegar pelos papéis.
5. As mensagens de erro usam os códigos existentes (`INVALID`, `FORBIDDEN`, `DUPLICATE`, `CONFLICT`,
   `UNAUTHENTICATED`, `BAD_REQUEST`) ou um código novo documentado na spec.
6. Quando há mudança de esquema (campo novo, coleção nova ou aba nova), `initializeProject_` cria a estrutura sem
   apagar dados, e há um teste para isso.
7. A acessibilidade foi conferida para a tela alterada: teclado, foco visível, rótulo associado ao campo, estado
   descrito em texto e largura de 360 px (13, CA-013).
8. O `README.md` da raiz foi atualizado quando a mudança afeta instalação, propriedades ou papéis.

## 4. Roteiro de verificação manual (complementa os testes, não os substitui)

Para cada spec que altera tela:

1. abrir o modo de demonstração (`py -m http.server 8000`);
2. percorrer a funcionalidade com cada papel afetado pelo menu de perfil;
3. conferir mensagens, estados vazios e a largura de 360 px;
4. anotar o resultado no pull request.

## 5. Fluxo de trabalho sugerido

1. Ler a spec e confirmar que as dependências estão prontas.
2. **Escrever primeiro os testes `CT`** da spec, que devem falhar.
3. Implementar até os testes passarem.
4. Rodar `node --test` completo.
5. Abrir um pull request por spec (ou por grupo coeso de RQ), com a lista de `RQ` e `CT` cobertos.
