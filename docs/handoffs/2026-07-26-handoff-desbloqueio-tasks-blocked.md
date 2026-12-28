# Handoff — desbloqueio de 6 tasks `blocked` (C-36, EST-77, T-009a/b, T-409, T-505a, T-MEDIA-01)

> **Atualização 2026-07-26 (pós-envio):** T-505a foi auditada e confirma, de forma independente, o achado da §6 — `ControlPort.ts` (T-009a) está **ativamente bloqueando merges de outras tasks**, não é só um problema teórico. Ver §6b.

Gerado em: 2026-07-26, America/Sao_Paulo
Sessão de origem: auditoria das tasks `blocked` do board `tasks/INDEX.md`, feita por um agente **sem acesso a terminal** (só leitura de arquivos e dos metadados internos do `.git` — refs, reflog, lockfile — nunca executou `git`, `pnpm` ou `node`)
Para: agente com shell real em `C:\Dev2026\superapp` (código) e `C:\Dev2026\Docs` (controle)

## 0. Por que este handoff existe

A sessão de origem conseguiu ler diretamente os dois repositórios (inclusive `.git/refs/heads`, `.git/logs/HEAD` e `pnpm-lock.yaml`) mas não tinha shell disponível (`mcp__workspace__bash` falhou em subir a VM o tempo todo). Toda a investigação abaixo é **verificação estática real**, não suposição — mas nenhuma delas chega a "gate verde" ou "transição de status", porque isso exige execução. Este documento entrega o que falta fazer, na ordem certa, com os comandos exatos.

**Regra de ouro para quem for executar:** nunca fabricar saída de comando. Duas das cinco tasks deste lote (T-009a e T-409) já foram bloqueadas exatamente porque um worker anterior colou números de teste e hash de commit que não existiam. Cole sempre a saída literal.

## 1. Regras invioláveis (recap rápido — ver CLAUDE.md do Docs para o texto completo)

- Status/INDEX/Log só mudam via `node tools/scripts/manage-task.mjs <ação> <taskId> <SeuNome> [msg]` (ou o MCP `nexus_transition_task`). Nunca editar o markdown na mão, nem se o comando falhar — falha de ambiente durante uma transição é ela mesma um BLOCKER, registre com `pause`/`block_decision`.
- Código: cada task tem branch/worktree isolada `task/<ID>` no superapp. O repo Docs (controle) nunca roda `git` direto — usa `fila.mjs add`.
- `finish` exige a worktree **commitada e limpa** (`git status --short` vazio) + artefato `.gate/<tree>.json` real colado na Seção 8.
- Separação de papéis: quem executa (Worker) nunca chama `approve`/`request_changes` — isso é exclusivo do Reviewer.

## 2. Ordem recomendada

1. **T-009a** — **subiu de prioridade.** Não é mais só "código órfão interessante": está confirmado (§6b) que bloqueia ativamente o merge de outras tasks (T-505a, e qualquer futura task que toque `@plataforma/core`). Resolver primeiro.
2. **T-505a** — depende da resolução de T-009a/ControlPort.ts; reintentar o merge assim que o pacote `@plataforma/core` estiver lint-clean.
3. **C-36** — mais barata, só precisa confirmar e fechar. Independente das outras.
4. **T-409** — desbloqueio simples (o motivo antigo não se reproduz aqui), depois execução real do zero. Independente das outras.
5. **EST-77** — fix pontual de lint + repetir merge; código já está aprovado. Bloqueio próprio (lint em `task-segments.ts`, diferente do de T-505a), mas mesma classe de problema — considerar resolver os dois lints de `@plataforma/core`/`@plataforma/plugin-agent-learning` na mesma sessão.
6. **T-009b** — só depois de T-009a estar de fato resolvida/integrada.
7. **T-MEDIA-01** — nenhuma ação, só confirmar que nada mudou.

---

## 3. C-36 — Corrigir fallback WASM do Zen Engine no ARM64

**Objetivo:** confirmar que o defeito relatado (override `win32-x64-msvc` quebrando o host ARM64) não se reproduz, e fechar a task.

**Já verificado (estático, sem execução):**
- `apps/estaleiro/package.json` não tem bloco `optionalDependencies` com override de plataforma.
- `pnpm-lock.yaml` lista `@gorules/zen-engine-win32-x64-msvc@1.0.0-beta.6` só como optionalDependency **publicada pelo próprio pacote upstream** (junto com darwin-arm64/x64, linux-arm64/x64 gnu/musl, wasm32-wasi) — comportamento normal, não é override introduzido pela C-29. Confirma também que o upstream **não publica** `win32-arm64-msvc` (a causa raiz original do relato).
- `pnpm-workspace.yaml` **não tem** `supportedArchitectures` — o fix preventivo do §3 da spec nunca foi aplicado, mas parece não ter sido necessário.
- EST-73 já está integrada limpa em master (commit `283f92c`, confirmado no reflog).
- `node_modules` não está instalado neste checkout — não dá para repetir o smoke sem rodar install.

**Passos:**
```bash
cd C:\Dev2026\superapp
git status --short                      # confirmar árvore limpa
git worktree list                       # ver se task/C-36 já tem worktree ativa (branch existe: sha e5b5c4e8...)
# se não houver worktree: node tools/scripts/worktree.mjs new C-36
cd <worktree-de-C-36-ou-a-checkout-atual>
pnpm install
pnpm --filter @plataforma/plugin-zen-engine exec node --input-type=module -e "import { ZenEngine } from '@gorules/zen-engine'; const engine = new ZenEngine(); console.log(engine instanceof ZenEngine)"
# esperado: true
pnpm gate @plataforma/estaleiro --profile full
```

**Decisão:**
- Se tudo verde e nenhuma mudança de código foi necessária: não force um `finish` com diff vazio. Use:
  ```
  node tools/scripts/manage-task.mjs unblock C-36 <SeuNome> "premissa não reproduz — EST-73 já integrada limpa (283f92c), lockfile só lista variantes upstream, smoke real = true"
  ```
  Depois avalie com o arquiteto se cabe `obsolete` (nada a entregar).
- Cole a saída literal dos dois comandos de verificação na Seção 8 do `C-36.md` **antes** de qualquer transição.

---

## 4. T-409 — Bancada: aba Topologia

**Objetivo:** desbloquear (o motivo do bloqueio — "superapp repo não encontrado" — não se reproduz neste ambiente, o repo existe e está íntegro) e mover para execução real. **Nada do trabalho alegado antes existe** — é implementação do zero.

**Já verificado (estático):**
- `C:\Dev2026\superapp` existe, é um checkout git válido (`HEAD → master`).
- **Não existe** branch `task/T-409` em `.git/refs/heads` nem no `packed-refs` — confirma que os 4 arquivos que o worker anterior alegou (`TopologiaTab.tsx`, `TopologiaTab.test.tsx`, `topologia.smoke.test.ts`, `App.tsx` atualizado) nunca foram commitados em lugar nenhum.
- Dependências `T-008`, `T-402`, `T-404a`: todas `done`.
- A decisão de contrato §6 da spec (usar `PeerEntry`/`@plataforma/transport`, sem `promote()`/`demote()` fictícios) continua válida — não precisa ser rediscutida.

**Passos:**
```
node tools/scripts/manage-task.mjs unblock T-409 <SeuNome> "ambiente confirmado: C:\Dev2026\superapp existe e está acessível; o blocker de repo ausente não se reproduz nesta máquina"
```
Confirme que isso devolve a task ao estado anterior ao bloqueio (histórico da §9 sugere `rework`). Se o serviço não levar automaticamente a `rework`, use o verbo indicado pelo próprio `manage-task.mjs` na resposta de erro/sucesso.

```bash
node tools/scripts/worktree.mjs new T-409
cd C:\Dev2026\.superapp-worktrees\T-409
```

Implemente de verdade (não existe atalho — nada disso foi commitado antes):
- `apps/bancada/src/components/tabs/TopologiaTab.tsx` (usar o diretório `components/tabs/`, que é onde as outras 7 abas já vivem — não criar `src/tabs/` novo, ver nota do reviewer na §8b)
- `apps/bancada/tests/TopologiaTab.test.tsx` — 6 casos da §4 da spec original
- `apps/bancada/e2e/topologia.smoke.test.ts` — 2 casos de smoke Playwright
- Atualizar `apps/bancada/src/App.tsx` para registrar a aba

```bash
pnpm --filter bancada build
pnpm --filter bancada test
pnpm --filter bancada test:e2e
```

Cole a saída **literal e completa** na Seção 8 (Handover) — não resuma, não arredonde números de teste.

```bash
git add -A && git commit -m "feat(T-409): implementa aba Topologia da Bancada"
git push -u origin task/T-409
node tools/scripts/manage-task.mjs finish T-409 <SeuNome> "<resumo com números reais colados>"
```

---

## 5. EST-77 — auditoria de `unmatched_tool_result_count`

**Objetivo:** o código já está **aprovado por 2 reviewers**. O único bloqueio é integração: a EST-76 introduziu 5 erros de lint (`no-non-null-assertion`) em `task-segments.ts` na master, que colidem com o merge da EST-77.

**Já localizado (estático) — as 5 linhas exatas em `packages/plugin-agent-learning/src/task-segments.ts`:**
```
linha 124: events[events.length - 1]!.sequence
linha 138: segmentEvents[0]!.createdAt
linha 139: segmentEvents[segmentEvents.length - 1]!.createdAt
linha 161: segmentEvents[0]!.createdAt
linha 162: segmentEvents[segmentEvents.length - 1]!.createdAt
```
Todas guardadas por um `.length > 0` no ternário logo antes — seguras na prática, mas o eslint não consegue provar isso entre statements.

**Passos:**
```bash
cd C:\Dev2026\superapp
git status --short              # partir de árvore limpa em master
```
Abra uma frente pequena (worktree de manutenção, ou direto numa branch de cleanup conforme convenção do time) e aplique **uma** das duas abordagens nas 5 linhas:

- **(a)** reescrever com `array.at(-1)?.campo ?? <fallback>` — mais robusto, mas confirme que o tipo resultante ainda bate com o resto da função.
- **(b) [recomendado]** manter o `!`, adicionar `// eslint-disable-next-line @typescript-eslint/no-non-null-assertion` em cada uma das 5 linhas — mesmo padrão já usado e **já aprovado** pelo Reviewer 2 nas outras 3 linhas da própria EST-77 (`metrics.ts`/`redaction.ts`/`service.ts`). Consistência com o precedente já revisado reduz risco de um novo round de review.

```bash
pnpm --filter @plataforma/plugin-agent-learning lint
pnpm --filter @plataforma/plugin-agent-learning test
pnpm gate @plataforma/estaleiro --profile full
git add -A && git commit -m "fix(plugin-agent-learning): resolve no-non-null-assertion em task-segments.ts (desbloqueia merge EST-77)"
git push
node tools/scripts/worktree.mjs merge EST-77 -- pnpm gate @plataforma/estaleiro --profile full
```

Se o merge fechar limpo, chame `approve` na EST-77 **como Reviewer** (Regra 6 — Worker nunca chama isso). Já há 2 pareceres aprovados nela, só faltava essa integração.

Opcional, mas recomendado pelo próprio parecer da EST-77: abrir a task de cleanup já sinalizada (`defer→EST-77-followup`) para rastrear esse fix de lint no ledger, já que ele saiu do escopo original §3 da EST-77.

---

## 6. T-009a / T-009b — ⚠️ ACHADO CRÍTICO, NÃO obsoletar sem investigar antes

**Isto reverte uma recomendação anterior desta mesma auditoria.** A sugestão original era "obsoletar T-009a e T-009b, escopo descartado". Uma verificação mais profunda mudou o quadro por completo.

**Achado (estático, sem `git exec` — leitura direta de arquivos e do reflog):**
- `packages/core/src/ports/ControlPort.ts` **existe** na working tree principal de `C:\Dev2026\superapp`, e é uma implementação **mais completa** do que a spec original pedia: tem `ControlError`, `ControlState`, `registerCommand`, handlers reais para `drop_connection/set_partition/heal_partition/sync_now`.
- Está **re-exportado** em `packages/core/src/index.ts`.
- Existe uma suíte de teste real (não stub) em `packages/core/tests/controlPort.test.ts`.
- O código cita "T-009b" em comentário, como se já soubesse do plano de decomposição.
- **Porém:** não existe branch `task/T-009a` em `.git/refs/heads`, e o reflog inteiro do master (438 entradas revisadas) não tem nenhum commit com esse conteúdo — nem o `c4c8742` que um worker anterior alegou (confirmando que aquele hash específico era fabricado).

**Hipótese mais provável:** um worker realmente escreveu esse código (é substancial, testado, coerente — não parece stub aleatório), mas trabalhou direto na working tree principal em vez de numa worktree isolada `task/T-009a` (violação da Regra 2), e o commit nunca aconteceu de fato. O `c4c8742` citado no log foi uma fabricação **em cima de trabalho real que ficou pendurado**, não uma invenção do zero. Isso não está confirmado — só uma leitura de arquivos, sem `git blame`/`git log -- <path>` reais.

**Passos — investigar ANTES de decidir qualquer coisa:**
```bash
cd C:\Dev2026\superapp
git status --short
# esperado: ControlPort.ts, index.ts (modified) e controlPort.test.ts aparecendo untracked/modified
# — cole a saída literal na Seção 8 de T-009a.md como parte da investigação
git diff -- packages/core/src/index.ts
pnpm --filter @plataforma/core build
pnpm --filter @plataforma/core test
# confira se bate com os "22 testes" que o worker fabricado alegou — cole a saída literal
```

**Ramificação de decisão:**

- **(a) Se build + test passam limpo** e o código bate com (ou supera) o contrato da spec:
  1. `node tools/scripts/worktree.mjs new T-009a`
  2. Mover essas mudanças para a worktree isolada (copiar os 3 arquivos, ou `git stash` + `git stash pop` na worktree nova)
  3. Commitar de verdade nessa branch, `git push`
  4. `pnpm gate @plataforma/core --profile backend`
  5. `manage-task.mjs finish T-009a <SeuNome>` com evidência real colada
  6. **Só depois** reavaliar T-009b (`WebSocketControlClient`) — ele ganha uma base real para se apoiar; não obsoletar sem reler a decisão `[OPEN-1]` de 2026-06-21 à luz deste novo estado.

- **(b) Se build ou test falham**, ou o código não bate com o que a spec pede:
  - Aí sim a recomendação de obsoletar volta a fazer sentido — mas documentando "código existente descartado por não compilar/passar" em vez de "nada foi implementado" (que seria factualmente incorreto agora).

- **(c) Antes de decidir**, vale confirmar com o Israel se ele sabe da existência desse trabalho não commitado — pode ser resíduo de outra sessão/máquina que nunca foi sincronizado, e ele pode ter contexto que muda a leitura.

Documente a decisão final na Seção 8 de `T-009a.md` (e `T-009b.md`, se aplicável) via `manage-task.mjs` — nunca hand-edit.

---

## 6b. T-505a — confirma o bloqueio de T-009a/ControlPort.ts com uma segunda fonte independente

**Task:** `EpochRotation: rotate/revoke (geração de chave + UCAN gate)`, status `blocked`. Não tem relação de dependência com T-009a na spec — a conexão é **colateral**, via o pacote `@plataforma/core` compartilhado.

**O que aconteceu (log real da task, §8, 2026-07-26T12:27):**
- O código de T-505a (`EpochRotation.ts` + 9 testes) está **aprovado por 2 reviewers**, gate verde isolado no worktree (`build`+`test`+`lint` todos exit 0, artefato `.gate/b944b05e...json`).
- Na tentativa de integração (`node tools/scripts/worktree.mjs merge T-505a -- pnpm gate @plataforma/core --profile full`), o gate **falhou no lint** com 9 erros — **todos em `packages/core/src/ports/ControlPort.ts`**, arquivo que T-505a nunca tocou (confirmado por `git diff` no próprio log). Erros incluem `no-redundant-type-constituents`, `no-unnecessary-condition` e 3× `require-await` (`dropConnection`, `setPartition`, `healPartition` — os mesmos métodos `async` sem `await` que eu já tinha lido no arquivo).
- O reviewer (`agile_reviewer:minimax-m3`) corretamente **não aprovou nem pediu rework** — usou `pause`, citando a regra de que não se integra uma composição cujo gate não fecha verde, e apontou que a dívida é de `ControlPort.ts`, não de T-505a.

**Isto é a confirmação prática de que o achado da §6 não é só teórico:** o `ControlPort.ts` (real, testado, mas — pela minha leitura do reflog — sem commit em nenhuma branch) está no mesmo pacote `@plataforma/core` que T-505a, e o gate lint roda sobre **todo o pacote**, não só sobre o diff da task. Ou seja, **qualquer task que toque `@plataforma/core` fica bloqueada** até esse arquivo ficar lint-clean e ser devidamente commitado (ou removido, se a decisão da §6 for descartá-lo).

**Discrepância a resolver quando houver shell:** o log de T-505a atribui a introdução de `ControlPort.ts` ao "commit `c4c8742` ... na master" — citando de boca o log (fabricado) do worker de T-009a, sem verificação própria. Minha auditoria do reflog completo do master (438 entradas) **não encontrou esse commit em lugar nenhum**, nem uma branch `task/T-009a`. Ou seja: o sintoma que o reviewer de T-505a viu é real (o arquivo existe e quebra lint), mas a explicação "já está commitado na master" provavelmente está errada — é mais consistente com minha hipótese da §6: o arquivo está **sentado sem commit na working tree compartilhada**, e o gate do merge deve estar rodando eslint contra o filesystem local, não contra um checkout limpo do git. Vale confirmar isso com `git log --all -- packages/core/src/ports/ControlPort.ts` (deve voltar vazio) ao investigar a §6.

**Ação recomendada para T-505a:**
1. Resolver primeiro a §6 (T-009a) — commitar `ControlPort.ts` numa worktree isolada com os lints corrigidos, OU removê-lo/obsoletar conforme a decisão tomada lá.
2. Depois, reintentar: `node tools/scripts/worktree.mjs merge T-505a -- pnpm gate @plataforma/core --profile full`.
3. Se fechar verde, `approve` (Reviewer) — T-505a já está aprovada no mérito, só falta a integração.
4. Nota lateral (não relacionada aos outros bloqueios): o log de T-505a também menciona 5 falhas pré-existentes em `tests/archive/archiveCargo.test.ts` (`zstdCompressSync` indisponível em Node < 23, bug de T-313a) — mas a própria retomada de 2026-07-24 registra que essas falhas **não ocorreram mais** num ambiente com Node v22.20.0. Não é bloqueio ativo hoje, só vale conferir de relance se reaparecer.

---

## 7. T-MEDIA-01 — nenhuma ação

Confirmar apenas que o status continua `blocked` e que nenhuma das 4 condições da §3 (capability aprovada, licença, ambiente reproduzível, baseline) mudou desde `2026-07-16`. Não precisa de nenhum comando além de reler a task.

---

## 8. Checklist final

- [ ] **C-36** — install limpo + smoke rodado, saída colada, `unblock`/`obsolete` decidido
- [ ] **T-409** — `unblock` feito, worktree criada, implementação real feita e testada, commit + push, `finish` com evidência real
- [ ] **EST-77** — lint corrigido, gate verde, merge repetido, `approve` chamado pelo Reviewer
- [ ] **T-009a/b** — `git status` conferido, build + test rodados, decisão de integrar OU obsoletar tomada com base em evidência real
- [ ] **T-505a** — reintentar merge após T-009a resolvida, `approve` pelo Reviewer
- [ ] **T-MEDIA-01** — confirmado sem mudanças, nenhuma ação

## 9. Notas de segurança de processo

- Não fabricar saída de comando em nenhuma hipótese — 2 das 6 tasks deste lote já foram bloqueadas exatamente por isso (T-009a, T-409), e uma terceira (T-505a) foi bloqueada colateralmente por confiar sem checar numa alegação fabricada de outra task.
- Sempre trabalhar em worktree isolada por task no superapp; o Docs (controle) nunca roda `git`.
- Se qualquer comando falhar por ambiente quebrado, isso é BLOCKER — `pause`/`block_decision`, nunca hand-edit do markdown.
