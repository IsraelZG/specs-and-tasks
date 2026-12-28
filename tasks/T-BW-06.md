---
id: T-BW-06
title: "Bancada: E2E integrado sem mocks (fluxo 2 peers + system-peer) + runner de cenários (testkit)"
status: draft:triaged
complexity: 4
target_agent: frontend_agent # perfis: devops_agent, logic_agent, crypto_agent, frontend_agent
reviewer_agent: agile_reviewer
execution_mode: sequential # parallel | sequential
dependencies: ["T-BW-01", "T-BW-02", "T-BW-03", "T-608a"]
blocks: [] # IDs de tarefas que esta bloqueia
capacity_target: # haiku | sonnet | opus-spike — preenchido no endurecimento (pass 2). Recomendação deste pass (não vinculante, harden não foi chamado): sonnet.
# decisions: ["..."]          ← só quando status: draft:pending_decision (espelha a Seção 6)
ui: true
---

# T-BW-06 · Bancada: E2E integrado sem mocks (fluxo 2 peers + system-peer) + runner de cenários

> **⚠️ NOTA DE RECONCILIAÇÃO (2026-07-27, endurecimento pass-2 — claude-sonnet):** esta rodada
> absorve a **Decisão D2** do arquiteto (registrada junto com a D1 de `tasks/T-BW-05.md` §6, mesma
> sessão 2026-07-27): o "Runner de cenários" (`pnpm scenario <nome>`,
> `docs/plano-de-implementacao.md:166`) estava **órfão** — `tasks/T-011.md` real é "Incorporar
> @plataforma/design-system" (`done`) e `tasks/T-018.md` real é "Expandir cobertura de testes do
> design-system" (`done`); `tasks/_correlacao-plano.md` (linhas 33, 118, 120) alegava realocação
> `T-011→T-018`, mas essa realocação nunca aconteceu no arquivo real — o documento de correlação
> está stale. Busca por `pnpm scenario`/`tools/scenarios/` em `tasks/` e no `superapp` não encontra
> nenhuma implementação.
>
> **Decisão do arquiteto:** o runner **não** vira pacote nem task própria. Nasce dentro desta task
> (T-BW-06), como subproduto da necessidade real de montar cenário para o E2E integrado, e mora em
> `packages/testkit` — base normativa: `docs/plano-de-implementacao.md` §2.3 (linhas 110-114) aloca
> queda de cloud/partição ao **orquestrador Playwright** (`context.setOffline()`/kill do processo),
> não a um botão de UI; e `plano-de-implementacao.md:56-57` coloca "cenários" dentro de
> `packages/testkit` ("Simulador de rede, relógio virtual, fábricas de peers, cenários, asserções
> de convergência"). Ver Seção 6 para o escopo exato absorvido (e o que ficou deliberadamente
> **fora** do escopo, por falta de fonte real por trás).
>
> **⚠️ ACHADO DESTA RODADA (confrontação obrigatória, CITE OU ESCALE) — `apps/system-peer` não tem
> hoje um entrypoint que realmente sobe um servidor.** `apps/system-peer/src/server.ts` (código
> real, confirmado nesta rodada) só define e exporta `createApp(opts): CreatedApp` — uma factory
> que retorna `{ app, server, registry, signaling, tracker }` **sem nunca chamar `server.listen()`**
> (`grep .listen(` em `apps/system-peer/src` → 0 ocorrências fora dos arquivos de teste, que
> chamam `server.listen(0, ...)` elas mesmas). O script `"start": "node --experimental-strip-types
> src/server.ts"` (`apps/system-peer/package.json`) executaria o módulo e sairia sem nunca abrir
> uma porta. Isso bloqueia a necessidade real desta task de subir um `system-peer` real como
> processo Node standalone (para poder matá-lo/religá-lo simulando "queda de cloud" — §2.3). Fixado
> como escopo mecânico desta task (não é decisão de arquitetura nova: `createApp()` + `.listen()` +
> `resolveAdminToken()` já existem prontos, só falta o fio que os liga) — ver Seção 3.

## 0. Ambiente de Execução Obrigatório
- **Runtime:** Node.js v20+
- **Package Manager:** `pnpm` (NÃO USE npm ou yarn)
- **Monorepo:** Turborepo (`pnpm build`, `pnpm test`, `pnpm lint` na raiz afetam todos os pacotes)
- **Test Runner:** `vitest` (pacotes core/protocol/testkit/system-peer) e `playwright` (E2E/Frontend)
- **Capacidade-alvo:** sonnet *(recomendação deste endurecimento — coordenação multi-pacote,
  assinatura criptográfica real de nós de teste, gerência de processo Node; não é mecânico)*

## 1. Objetivo
Prova de fechamento Core+Bancada, em duas partes:

1. **E2E integrado sem mocks** (escopo original): Playwright multi-context — 2 browser contexts +
   `system-peer` real; cenário: criar identidade → conectar → criar nós em A → convergir em B
   (RBSR real) → derrubar cloud → reconectar → anti-entropy O(1) (marco demo M3 do plano). Falha se
   qualquer aba exercitada exibir dado de stub — asserção anti-mock concreta na Seção 4 (não um
   grep genérico de "placeholder"/"mock", que teria falsos-positivos com a aba Mídia, fora de
   escopo, e a classe CSS `tab-placeholder`).
2. **Runner de cenários absorvido (D2):** um módulo em `packages/testkit` que encapsula "montar um
   cenário" contra o `system-peer` real — reset (`POST /admin/reset`) e, quando aplicável, seed
   (`POST /admin/seed/:id`) — usado como bootstrap do próprio E2E acima. **Não** é um pacote novo,
   não é uma task própria, e (fixado nesta rodada, ver Seção 6) **não** é um CLI/bin `pnpm scenario`
   publicável — é o subproduto mínimo que esta task precisa para montar seu próprio cenário.

## 2. Contexto RAG (Spec-Driven Development)
- [x] [plano-de-implementacao.md](../docs/plano-de-implementacao.md) §2.3 "Anel 3 — E2E real"
  (linhas 110-114): Playwright multi-context, cada `browserContext` = um peer (OPFS isolado por
  origem+context); queda de cloud via `context.setOffline()`/kill do processo — **não** via botão
  de UI.
- [x] [plano-de-implementacao.md](../docs/plano-de-implementacao.md) §2.4 (linhas 116-123): tabela
  de reset; linha "Suíte" = `pnpm scenario <nome>` (comando-alvo citado, forma exata do runner
  fixada por esta task não como CLI, ver Seção 6); 6 nomes normativos de cenário.
- [x] [plano-de-implementacao.md](../docs/plano-de-implementacao.md) §1.1 (linhas 56-57): aloca
  "cenários" (junto com simulador de rede, relógio virtual, fábricas de peers, asserções de
  convergência) ao pacote `packages/testkit`.
- [x] [T-010](./T-010.md) (`done`) — `POST /admin/reset`/`POST /admin/seed/:id` no `system-peer`,
  protegidos por `Authorization: Bearer <ADMIN_TOKEN>`, stub M0 (loga e retorna `{ ok: true }` —
  **sem lógica real de seed ainda**, confirmado em `apps/system-peer/src/admin.ts:56-75`). T-010
  §6 [OPEN-3] já confirmava: "T-011 (Runner de cenários) apenas **chama** reset+seed via `pnpm
  scenario <nome>` — não implementa o endpoint" — ou seja, o runner sempre foi pensado como cliente
  HTTP destes dois endpoints, nunca como novo endpoint.
- [x] `apps/system-peer/src/server.ts` (`createApp`, done) / `src/adminToken.ts`
  (`resolveAdminToken`, done) / `src/admin.ts` (`mountAdminRoutes`/`mountSeedRoute`, done) — as
  peças existentes que faltava ligar num boot real (achado desta rodada, ver nota no topo).
- [x] `packages/core/src/lineage.ts` (`insertNode`, `hashNode`, `ZERO_HASH`, done) e
  `packages/core/src/signature.ts` (`signNode`, `SignedNode`, `UnsignedNode`, done) — fonte real de
  "criar nós" (não há botão de UI genérico de "criar nó" em nenhuma task/aba existente — ver Seção
  6 para a confrontação completa).
- [x] [T-BW-01](./T-BW-01.md) (`ready`) — composition root real da Bancada (storage/KeyVault/
  SwarmRegistry/WS reais). Pré-requisito real: sem isso, qualquer aba continua exibindo estado de
  mock.
- [x] [T-BW-02](./T-BW-02.md) (`draft:triaged`) — Sync real; hoje `useBancadaReset`... digo,
  `useSyncStatus.ts` é stub confirmado (`apps/bancada/src/hooks/useSyncStatus.ts:20-28`, comentário
  próprio: *"a integração real com RBSRSession será feita em task futura"*). Sem T-BW-02 `done`,
  não há RBSR real para convergir.
- [x] [T-BW-03](./T-BW-03.md) (`draft:triaged`) — Auth real; hoje `App.tsx` tem um array de UCAN
  mockado com o literal `'ucan-root-mock'` (linha 76) — é o marcador anti-mock usado na Seção 4.
- [x] [T-608a](./T-608a.md) (`ready`) — navegador de linhagens na aba Dados; usado para observar
  heads/forks convergindo durante o E2E.
- [x] [T-021](./T-021.md) (`done`) — arcabouço `createPlaywrightConfig` em `@plataforma/testkit`.
  **Nota, não-bloqueante:** a Bancada já tem seu próprio `apps/bancada/playwright.config.ts`
  independente (anterior a T-021, não migrado para o preset) — esta task **não** migra o config da
  Bancada para o preset (fora de escopo; o preset já foi provado com o showcase e a própria
  Bancada, que T-021 registra como 2º consumidor no `turbo run test:e2e`).
- [x] `tasks/_correlacao-plano.md` (linhas 32-33, 118-120) — confirma que a realocação do "Runner
  de cenários" para T-018 é stale (fonte do achado D2 em `tasks/T-BW-05.md` §6, replicado aqui).

## 3. Escopo de Arquivos (Inputs e Outputs)

**Boot real do `system-peer` (achado desta rodada — pré-requisito mecânico):**
- **[READ]** `apps/system-peer/src/server.ts` (`createApp`, done)
- **[READ]** `apps/system-peer/src/adminToken.ts` (`resolveAdminToken`, done)
- **[CREATE]** `apps/system-peer/src/main.ts` — entry point real:
  ```ts
  // --- apps/system-peer/src/main.ts ---
  import { createApp } from './server.js';
  import { resolveAdminToken } from './adminToken.js';

  const PORT = Number(process.env['PORT'] ?? 4001);
  const adminToken = resolveAdminToken();
  const { app: _app, server } = createApp({ adminToken });
  server.listen(PORT, () => {
    console.log(`[system-peer] listening on :${PORT}`);
  });
  ```
  *(`PORT` é convenção nova desta task — nenhum outro lugar do monorepo define porta para o
  system-peer; default `4001` escolhido para não colidir com o `4173` do preview da Bancada nem
  com o `3000` comumente usado por outros devservers locais. Mecânico, não arquitetural — segue o
  padrão já usado por `resolveAdminToken()`/env vars do próprio pacote.)*
- **[UPDATE]** `apps/system-peer/package.json` — script `"start"` aponta para `src/main.ts` (era
  `src/server.ts`, que nunca chamava `.listen()` — ver nota de reconciliação).
- **[CREATE]** `apps/system-peer/tests/main.test.ts` — prova que o boot real funciona (spawna o
  processo com `PORT` livre, faz polling de `GET /health` até 200, mata o processo).

**Runner de cenários absorvido (D2), em `packages/testkit`:**
- **[READ]** `packages/testkit/src/index.ts` (convenção de barrel do pacote)
- **[CREATE]** `packages/testkit/src/scenarios.ts`:
  ```ts
  // --- packages/testkit/src/scenarios.ts ---

  /** Os 6 cenários normativos — plano-de-implementacao.md:122, nesta ordem exata. */
  export const SCENARIO_NAMES = [
    'vazio',
    'genesis-corporativa',
    'dois-peers-divergentes',
    'fork-pendente',
    'epoca-rotacionada',
    'saldo-com-validador',
  ] as const;
  export type ScenarioName = (typeof SCENARIO_NAMES)[number];

  export interface AdminEndpointOptions {
    /** Ex.: "http://localhost:4001". */
    baseUrl: string;
    adminToken: string;
  }

  /** POST {baseUrl}/admin/reset com Authorization: Bearer <adminToken> (T-010, done).
   *  Rejeita com erro descritivo se a resposta não for 2xx. */
  export async function resetSystemPeer(opts: AdminEndpointOptions): Promise<void>;

  /** POST {baseUrl}/admin/seed/{scenario} com Authorization: Bearer <adminToken> (T-010, done).
   *  ATENÇÃO: o endpoint é stub M0 (apps/system-peer/src/admin.ts:69-75) — loga e responde
   *  { ok: true, seed: id }, SEM aplicar dado real de seed ainda. Só o cenário 'vazio' (reset puro,
   *  sem seed) tem efeito real hoje; os outros 5 nomes existem como referência normativa (também
   *  usada por tasks/T-BW-05.md) mas não têm dado de seed implementado em nenhum lugar do
   *  monorepo. Não invente esse dado aqui — fora de escopo (ver Seção 6). */
  export async function seedScenario(
    opts: AdminEndpointOptions,
    scenario: ScenarioName,
  ): Promise<void>;
  ```
- **[UPDATE]** `packages/testkit/src/index.ts` — re-export de `SCENARIO_NAMES`, `ScenarioName`,
  `resetSystemPeer`, `seedScenario`.
- **[CREATE]** `packages/testkit/tests/scenarios.test.ts` — Vitest com um servidor HTTP local
  mínimo (Node `http`, sem depender de `apps/system-peer` — direção de import errada seria
  `apps/*` → `packages/testkit`, nunca o contrário) simulando os 2 endpoints, para provar
  método/path/header sem acoplar ao `system-peer` real.

**Hook de teste para "criar nós" (achado desta rodada — sem fonte de UI, fixado como
infraestrutura de teste, não feature de produto):**
- **[UPDATE]** `apps/bancada/src/global.d.ts` — estende a interface `Window.__bancada` (declarada
  por T-009 com só `reset()`) de forma aditiva:
  ```ts
  interface Window {
    __bancada: {
      reset(): Promise<void>;
      /** Hook só-de-teste (T-BW-06): insere um SignedNode real via packages/core `insertNode`,
       *  assinado com a chave da identidade ativa (mesma fonte que IdentidadeTab usa:
       *  localStorage["bancada.mnemonic"] + mnemonicToSeed/deriveMasterKeyPair, T-104/T-111). */
      createTestNode?(unsigned: Omit<import('@plataforma/core').UnsignedNode, 'publicKey'>, parentId?: string): Promise<void>;
    };
  }
  ```
- **[CREATE]** `apps/bancada/src/hooks/useBancadaTestNode.ts`:
  ```ts
  // --- apps/bancada/src/hooks/useBancadaTestNode.ts ---
  import type { GraphStorePort } from '@plataforma/core';

  /** Registra window.__bancada.createTestNode, fechando sobre o `storage` real do composition
   *  root (T-BW-01). Deriva a chave de assinatura do mnemônico ativo em localStorage
   *  ("bancada.mnemonic", mesma chave usada por IdentidadeTab.tsx) via
   *  mnemonicToSeed + deriveMasterKeyPair (@plataforma/crypto, T-104) e assina o nó com
   *  signNode (@plataforma/core, T-107) antes de persistir via insertNode (T-108). Lança se não
   *  houver identidade ativa. */
  export function useBancadaTestNode(storage: GraphStorePort): void;
  ```
- **[UPDATE]** `apps/bancada/src/App.tsx` — monta `useBancadaTestNode(storage)` com a instância
  real de `storage` que T-BW-01 introduz no composition root (a assinatura exata depende do que
  T-BW-01 efetivamente nomear/exportar — dependência já declarada, `done` antes desta task
  executar).

**O E2E principal:**
- **[READ]** `apps/bancada/src/App.tsx`, `apps/bancada/src/components/tabs/{IdentidadeTab,
  SyncTab,DadosTab}.tsx` (fluxo real que o E2E dirige)
- **[READ]** `apps/bancada/playwright.config.ts` (`testMatch`, `webServer` já existentes — não
  alterados; o `system-peer` é gerido pelo próprio spec de teste, não pelo `webServer` do
  Playwright, porque precisa ser morto/religado NO MEIO do teste — ver Seção 6 para o porquê)
- **[CREATE]** `apps/bancada/tests/e2e/helpers/systemPeerProcess.ts`:
  ```ts
  // --- apps/bancada/tests/e2e/helpers/systemPeerProcess.ts ---
  export interface SystemPeerHandle {
    baseUrl: string;
    adminToken: string;
    /** Mata o processo (simula "queda de cloud" — plano §2.3). */
    kill(): Promise<void>;
  }

  /** Spawna `node --experimental-strip-types src/main.ts` em apps/system-peer com PORT livre e
   *  ADMIN_TOKEN fixo de teste; faz polling de GET /health até 200; retorna o handle. */
  export function startSystemPeer(): Promise<SystemPeerHandle>;
  ```
- **[CREATE]** `apps/bancada/tests/e2e/convergencia-real.spec.ts` — o teste principal (ver casos
  de teste, Seção 4).

## 4. Estratégia de Testes Estrita (Test-Driven Development)
- [x] **Framework:** Vitest (Node puro, `packages/testkit` e `apps/system-peer`) + Playwright
  (browser real, `apps/bancada`).
- [x] **Ambiente do Teste:** Node puro para o runner/boot; Chromium headless (existente,
  `playwright.config.ts`) para o E2E.
- [x] **Fora de Escopo:** dado de seed real para os 5 cenários além de `vazio` (endpoint é stub —
  ver Seção 6); migração do `playwright.config.ts` da Bancada para o preset `@plataforma/testkit`
  (T-021); WebRTC real (fora do fluxo desta task, que é só o caminho WS via `system-peer`); NAT
  simétrico (plano §2.3, "limite honesto" — fora do CI).

Casos de teste (Vitest — `packages/testkit/tests/scenarios.test.ts`):
1. `SCENARIO_NAMES` contém exatamente as 6 strings de `plano-de-implementacao.md:122`, nesta ordem.
2. `resetSystemPeer({baseUrl, adminToken})` faz `POST {baseUrl}/admin/reset` com header
   `Authorization: Bearer <adminToken>` (servidor HTTP local mínimo assertando método/path/header).
3. `seedScenario({baseUrl, adminToken}, 'vazio')` faz `POST {baseUrl}/admin/seed/vazio` com o mesmo
   header.
4. Resposta não-2xx de qualquer um dos dois endpoints → a função rejeita com erro descritivo (não
   engole silenciosamente).

Casos de teste (Vitest — `apps/system-peer/tests/main.test.ts`):
5. Spawna `main.ts` com `PORT` livre e `ADMIN_TOKEN` de teste → `GET /health` responde 200 dentro
   de um timeout razoável → mata o processo → processo não responde mais.

Casos de teste (Playwright — `apps/bancada/tests/e2e/convergencia-real.spec.ts`):
6. Sobe `system-peer` real via `startSystemPeer()` + chama `resetSystemPeer()` (cenário `vazio`,
   único com efeito real hoje) antes do teste.
7. Abre 2 browser contexts (peer A e peer B) apontando para a mesma baseURL da Bancada; cada
   context tem OPFS isolado (T-021 §2.3, já confirmado na prática pelo preset).
8. Em A: gera identidade (aba Identidade) → conecta ao `system-peer` real (composition root
   T-BW-01) → cria ao menos 1 nó via `window.__bancada.createTestNode(...)`.
9. Em B: gera identidade → conecta ao mesmo `system-peer` → aguarda convergência real via RBSR
   (T-BW-02): o nó criado em A aparece na aba Dados de B (via T-608a, navegador de linhagens).
10. **Anti-mock:** após `pnpm --filter bancada build`, grep em `apps/bancada/dist/assets/*.js` pelo
    literal `ucan-root-mock` (o marcador de mock hoje presente em `App.tsx:76`) → **zero
    ocorrências**, provando que T-BW-03 substituiu o array mockado por UCANs reais antes desta task
    rodar. *(Marcador escolhido deliberadamente em vez de um grep genérico de "placeholder"/"mock"
    — a aba Mídia, T-BW-04, fora de escopo, e a classe CSS `tab-placeholder` produziriam
    falsos-positivos.)*
11. **Queda de cloud:** chama `handle.kill()` no meio do teste (com A e B já convergidos) —
    verifica que a UI de ambos os peers continua funcional localmente (não trava).
12. **Reconexão + anti-entropy O(1):** sobe um novo `system-peer` (`startSystemPeer()` de novo,
    mesma porta/estado ou nova instância conforme o design do Worker) → A e B reconectam →
    verifica convergência restabelecida sem re-transferir o grafo inteiro (asserção de
    anti-entropy — a métrica exata de "O(1)" fica a critério do Worker: ex. contar frames RBSR
    trocados pós-reconexão e comparar com o baseline da sincronização inicial).

## 5. Instruções de Execução (Step-by-Step)
> **⚠️ REGRAS DO QUE NÃO FAZER:**
> - **NÃO** implemente dado de seed real para os 5 cenários além de `vazio` — o endpoint
>   `POST /admin/seed/:id` é stub M0 (`admin.ts:69-75`); inventar dado de seed aqui seria uma
>   decisão de arquitetura nova (schema de fixtures, geração determinística de BIP39 por cenário —
>   plano §2.4 "Identidades de teste") fora do objetivo desta task.
> - **NÃO** publique um bin/CLI `pnpm scenario <nome>` — a decisão do arquiteto (D2) fixou o
>   escopo como "subproduto interno ao E2E", não um pacote/ferramenta pública (ver Seção 6).
> - **NÃO** gerencie o `system-peer` via `webServer` do `playwright.config.ts` — ele precisa ser
>   morto e religado NO MEIO do teste (queda de cloud), e o `webServer` do Playwright é pensado
>   para permanecer no ar durante toda a run.
> - **NÃO** migre `apps/bancada/playwright.config.ts` para o preset de T-021 — fora de escopo.

### Pegadinhas conhecidas
- `apps/system-peer/src/server.ts` **não** chama `.listen()` — sem `main.ts`, nenhum processo
  spawnado responde a `/health`. Isso derruba silenciosamente qualquer tentativa de spawnar
  `pnpm --filter system-peer start` como está hoje.
- `createTestNode` precisa de uma identidade ativa em `localStorage` (chave
  `"bancada.mnemonic"`, mesma que `IdentidadeTab.tsx` usa) — gere a identidade via UI (aba
  Identidade) **antes** de chamar o hook, exatamente como o fluxo do E2E já prevê (§1: "criar
  identidade" vem antes de "criar nós").
- `insertNode` (T-108, `packages/core/src/lineage.ts:172`) exige `parentHash` = `ZERO_HASH` (32
  bytes zero) para nó-raiz, ou o hash real do nó pai (via `hashNode()`) para nós subsequentes — não
  invente um hash arbitrário.
- O marcador anti-mock (`'ucan-root-mock'`) só existe enquanto T-BW-03 não roda — se T-BW-03 já
  estiver `done` (é dependência desta task, então estará) antes desta task executar, o grep do
  caso 10 já deve dar zero ocorrências "de saída"; é um teste de regressão, não uma expectativa de
  falha.

1. **[Boot real]** Crie `apps/system-peer/src/main.ts`, atualize o script `start`, escreva
   `tests/main.test.ts` (caso 5).
2. **[Runner]** Crie `packages/testkit/src/scenarios.ts` (casos 1-4), re-exporte no `index.ts`.
3. **[Test hook]** Estenda `global.d.ts`, crie `useBancadaTestNode`, monte em `App.tsx` com o
   `storage` real de T-BW-01.
4. **[E2E]** Crie `systemPeerProcess.ts` (helper de spawn/kill) e `convergencia-real.spec.ts`
   (casos 6-12), na ordem: boot+reset → 2 contexts → identidade+conexão em ambos → criar nó em A →
   aguardar convergência em B → anti-mock grep pós-build → kill → reconectar → anti-entropy.
5. Rode o Gate (Seção 7).

## 6. Feedback de Especificação (Spec Feedback Loop)

**D2 (runner de cenários) — RESOLVIDA pelo arquiteto humano (2026-07-27), registrada, não
rediscutida.** Forma fixada nesta rodada, com fonte:
- **O que é um "cenário":** um nome de `SCENARIO_NAMES` (6 valores, `plano-de-implementacao.md:122`)
  que corresponde a um estado pré-definido do `system-peer` (reset + seed opcional).
- **Onde vive:** `packages/testkit/src/scenarios.ts` — não em `tools/scenarios/` (citado no plano
  §1.1 como diretório de "seeds e cenários reproduzíveis", mas sem nenhum arquivo real lá hoje;
  não criado por esta task porque o dado de seed em si é fora de escopo, ver abaixo) e não como
  task/pacote próprio.
- **Como é invocado:** programaticamente, por quem monta um E2E (`resetSystemPeer`/`seedScenario`,
  chamadas Node diretas, HTTP contra o `system-peer`) — **não** como CLI `pnpm scenario <nome>`.
  A string `pnpm scenario <nome>` continua sendo a forma-alvo citada pelo plano normativo (usada
  também pelo texto de referência em `tasks/T-BW-05.md`), mas produtizar um bin publicável é um
  incremento **fora** do objetivo desta task (que é fechar o E2E, não entregar uma ferramenta de
  CLI para humanos) — fica como candidato a follow-up separado se o arquiteto quiser a
  produtização completa.
- **O que fica deliberadamente ABERTO (não decidido, não inventado):** dado de seed REAL para os 5
  cenários além de `vazio` (`genesis-corporativa`, `dois-peers-divergentes`, `fork-pendente`,
  `epoca-rotacionada`, `saldo-com-validador`) — o endpoint `POST /admin/seed/:id` é stub M0 sem
  nenhuma lógica de fixture por trás (`admin.ts:69-75`, confirmado no código atual), e não há
  nenhuma fonte (task, doc, schema) definindo o que cada um desses 5 cenários efetivamente semeia.
  Implementá-los exigiria decisão de arquitetura nova (schema de fixtures + geração determinística
  de identidades BIP39 por cenário, plano §2.4 "Identidades de teste"). Esta task só usa/testa o
  cenário `vazio` (reset puro), que é o único com efeito real e é suficiente para o objetivo do
  marco M3.

**Achado — `apps/system-peer` sem entrypoint de boot real.** Não é uma decisão de arquitetura nova
(as peças `createApp()`/`resolveAdminToken()` já existem e já são usadas assim nos próprios testes
do `system-peer`) — é uma lacuna mecânica fixada nesta task (Seção 3, `main.ts`). Sinalizado aqui
para transparência, já que é um desvio relevante do que o Log de T-010 (`done`, 2026-06-22) alegava
("`pnpm --filter system-peer start` imprime ADMIN_TOKEN, porta 3000") — o comportamento real
divergiu em algum refactor posterior (provavelmente quando `server.ts` virou factory `createApp()`
para servir os testes com `server.listen(0, ...)` efêmero, T-401/T-408/etc.) sem que ninguém
restaurasse um boot real. Não é bloqueante para esta task (a correção está no escopo), mas é
material para uma nota de processo (ex.: um guard que rode `pnpm --filter system-peer start` +
`curl /health` como parte do gate de T-010-like tasks, para não deixar esse tipo de regressão
silenciosa se repetir).

**Achado — nenhuma task/aba expõe "criar nó" genericamente.** Confrontado nesta rodada: `T-608a`
(navegador de linhagens) só opera sobre linhagens EXISTENTES (`onForceFork`/`onKillValidator`,
nunca uma criação genérica); `T-BW-01/02/03` não expõem isso; não há push de nó nem em `SyncTab`
nem em `DadosTab`. Fixado como infraestrutura de teste (`window.__bancada.createTestNode`, Seção
3), simétrica ao precedente já aprovado de `window.__bancada.reset()` (T-009) — não como feature de
produto, para não inventar uma UI que nenhuma fonte pede.

**Revisão da dependência `T-BW-05` (item 3 da tarefa do arquiteto) — REMOVIDA.** A dependência
original (`dependencies: ["T-BW-01","T-BW-02","T-BW-03","T-BW-05","T-608a"]`) incluía T-BW-05.
Com T-BW-05 reduzida (D1) a uma aba de referência local (lista de cenários + apontamento cruzado
ao reset já existente em `IdentidadeTab`, sem nenhum botão novo), **nada no fluxo desta task depende
dela**: (a) o reset local relevante para o E2E é feito programaticamente via
`window.__bancada.reset()`/`resetSystemPeer()`, nunca clicando na aba renomeada; (b) o Playwright já
isola cada `browserContext` com seu próprio OPFS (T-021 §2.3) — não precisa do botão de reset da
Bancada para começar "limpo"; (c) a lista de cenários que a aba renomeada exibe é só texto de
referência, sem nenhuma API que esta task consuma. **Dependência removida** do frontmatter
(`dependencies:` editado; `status:` não).

## 7. Definition of Done (DoD) & Reviewer Checklist
O agente `agile_reviewer` usará esta checklist para aprovar ou rejeitar o PR:
- [ ] `apps/system-peer/src/main.ts` sobe um servidor real (`GET /health` responde 200)?
- [ ] `packages/testkit/src/scenarios.ts` exporta `SCENARIO_NAMES`/`resetSystemPeer`/
  `seedScenario` com a assinatura da Seção 3; testado sem importar `apps/system-peer` (direção de
  dependência correta)?
- [ ] `window.__bancada.createTestNode` insere um `SignedNode` REAL (assinatura Ed25519 válida,
  verificável) via `insertNode` — não um mock?
- [ ] O E2E sobe 2 contexts + `system-peer` real, sem nenhum mock de rede/storage?
- [ ] Convergência RBSR real observada na aba Dados de B (não um valor hardcoded)?
- [ ] Anti-mock: grep por `ucan-root-mock` no bundle buildado retorna zero ocorrências?
- [ ] Queda de cloud via `kill()` real do processo + reconexão + anti-entropy demonstrados?
- [ ] Nenhum dado de seed inventado para os 5 cenários além de `vazio`?
- [ ] Nenhum bin/CLI `pnpm scenario` publicado (fora de escopo, D2)?
- [ ] `pnpm test`/`build`/`lint` verdes nos 3 pacotes tocados (`system-peer`, `testkit`, `bancada`)?
- [ ] **[gate de acoplamento]** os imports respeitam a direção `protocol ← crypto ← core ←
  transport ← testkit`/`apps/*` e não fecham ciclo (em especial, `testkit` NÃO importa
  `apps/system-peer`)?

### Verificação automática *(comandos exatos — worker E reviewer rodam e COLAM a saída)*
```bash
pnpm --filter @plataforma/system-peer build
pnpm --filter @plataforma/system-peer test
pnpm --filter @plataforma/system-peer lint
pnpm --filter @plataforma/testkit build
pnpm --filter @plataforma/testkit test
pnpm --filter @plataforma/testkit lint
pnpm --filter bancada build
pnpm --filter bancada test
pnpm --filter bancada lint
pnpm --filter bancada test:e2e   # CONFIRME que convergencia-real.spec.ts aparece na lista rodada
```
> **GATE DE EVIDÊNCIA:** nem o `finish` (worker) nem o veredito (reviewer) são válidos sem a
> saída literal desses comandos colada na seção 8. Marcar `[x]` sem evidência é violação.

## 8. Log de Handover e Revisão Agile (Code Review)
### Handover do Executor:
- 

### Parecer do Agente Revisor (Reviewer):
- [ ] **Aprovado**
- [ ] **Requer Refatoração**
- **Evidência de Execução (obrigatória — colar saída de build/tsc + test + lint):**
```
(cole aqui a saída real de pnpm build, pnpm test e pnpm lint)
```
- **Comentários de Revisão:**

## 9. Log de Execução (Agent Execution Log)
> **Agentes de IA:** Registrem aqui cada sessão de trabalho usando `node tools/scripts/manage-task.mjs`.
- **[2026-07-14T12:46]** - *claude-fable* - `[Triado]`: Wiring da Bancada — auditoria 2026-07-14: placeholders declarados no App.tsx; endurecimento profundo just-in-time quando as deps fecharem
