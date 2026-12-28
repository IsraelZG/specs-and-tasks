---
id: T-DS-07
machine: Vivobook16
worktree_path: C:\Dev2026\.superapp-worktrees\T-DS-07
title: "Reconciliar contrato dos artefatos de tokens e testes"
status: in_progress
complexity: 2
target_agent: logic_agent # perfis: devops_agent, logic_agent, crypto_agent, frontend_agent
reviewer_agent: agile_reviewer
execution_mode: sequential # parallel | sequential
test_profile: backend # backend | ui | full — reduza só quando o escopo provar que browser não agrega
dependencies: ["T-DS-01"] # IDs de tarefas que bloqueiam esta
blocks: ["T-DS-06"] # IDs de tarefas que esta bloqueia
capacity_target: haiku
# decisions: ["..."]          ← só quando status: draft:pending_decision (espelha a Seção 6)
---

# T-DS-07 · Reconciliar contrato dos artefatos de tokens e testes

## 0. Ambiente de Execução Obrigatório
- **Runtime:** Node.js v20+
- **Package Manager:** `pnpm` (NÃO USE npm ou yarn)
- **Pacote:** `@plataforma/design-system`.
- **Test Runner:** Vitest em Node. Não há interface ou browser neste recorte.
- **Capacidade-alvo:** haiku.

## 1. Objetivo
Fazer a suíte de tokens testar o contrato publicado atual do pacote. O build
publica `build/web/theme-light.css` e `build/web/theme-dark.css`, declarados
no `package.json` e documentados no README. Os testes ainda procuram os nomes
históricos `build/web/css/variables-light.css` e `variables-dark.css`, o que
faz o gate falhar antes de qualquer mudança de produto.

A entrega atualiza os testes para os nomes públicos reais, preservando as
invariantes que eles já verificam: existência dos dois temas, presença de tokens
semânticos, referências por `var()` e conjunto idêntico de tokens entre claro e
escuro. Não cria aliases, cópias de CSS nem altera a semântica de tokens.

## 2. Contexto RAG (Spec-Driven Development)
- `packages/design-system/package.json` — exports públicos
  `theme-light.css` e `theme-dark.css`.
- `packages/design-system/README.md` §§ Uso e estrutura de build — nomes e
  seletores dos artefatos publicados.
- `packages/design-system/style-dictionary.config.js` — destinos reais do
  build de tokens e densidade.
- `packages/design-system/tests/tokens-build.test.ts` — asserts obsoletos a
  reconciliar.
- `tasks/T-DS-01.md` §§4 e 7 — invariantes históricas a preservar, não uma
  fonte para restaurar nomes obsoletos.
- `tasks/T-DS-06.md` — consumidor bloqueado deste baseline.

## 3. Escopo de Arquivos (Inputs e Outputs)
- **[READ]** `packages/design-system/package.json`,
  `README.md` e `style-dictionary.config.js`.
- **[UPDATE]** `packages/design-system/tests/tokens-build.test.ts` — substituir
  somente as referências aos nomes históricos pelos nomes públicos atuais e
  manter os asserts de conteúdo/invariantes.
- **[NO CHANGE]** fontes em `tokens/`, `style-dictionary.config.js`,
  componentes, exports, README e artefatos `build/`.

## 4. Estratégia de Testes Estrita (Test-Driven Development)
 - [ ] **Framework:** Vitest, Node puro.
 - [ ] **Ambiente:** executar o build de tokens antes da suíte.
 - [ ] **Casos:** teste passa após o build; confirma `theme-light.css` e
   `theme-dark.css`, rejeita a ausência de qualquer tema, mantém o teste de
   tokens semânticos por `var()`, igualdade de chaves entre os temas e
   overrides de densidade.
 - [ ] **Fora de escopo:** alterar geração, valores, temas, densidades, tokens,
   componentes, exports ou documentar uma API adicional.
> **Se a task afeta UI** (frontend_agent ou escopo em `apps/*-frontend/**`): unit/JSDOM NÃO
> basta. Especifique aqui um **smoke Playwright** (browser real) OU exija a verificação manual
> do revisor (subir o app e exercitar o fluxo) — o `agile-reviewer` trata isso como BLOCKER de
> processo. Marque `ui: true` no frontmatter para deixar explícito.

## 5. Instruções de Execução (Step-by-Step)
> **⚠️ REGRAS DO QUE NÃO FAZER:**
> - NÃO recriar `variables-*.css` como cópia, alias ou compatibilidade oculta.
> - NÃO mudar `style-dictionary.config.js`, `tokens/` ou a API publicada para
>   fazer um teste histórico passar.

### Pegadinhas conhecidas
- Os temas ficam em `build/web/`; somente os arquivos de densidade ficam em
  `build/web/css/`. Não aplique uma substituição global de diretório.
- O build emite warnings conhecidos de referências filtradas e colisões de
  densidade, mas termina com sucesso. Esta task não os altera.
- A saída de `package.json` e README é o contrato público atual; T-DS-01 é
  evidência histórica do motivo da divergência.

1. Executar `pnpm --filter @plataforma/design-system build` e reproduzir a
   falha atual de `pnpm --filter @plataforma/design-system test`.
2. Conferir nomes, diretórios e selectors no package, README e configuração.
3. Atualizar `tokens-build.test.ts` pelo menor diff que aponta para os
   artefatos publicados.
4. Rodar build, test e lint do pacote; executar o gate backend ao encerrar.

## 6. Feedback de Especificação (Spec Feedback Loop)
> **ATENÇÃO:** Se a spec (RAG) for ambígua, contraditória ou o design pattern imposto for impossível, **PARE**. Mude o status para `blocked` e escreva o motivo abaixo. Não alucine uma abstração não documentada.
- *[Nenhuma decisão de produto aberta: os artefatos públicos atuais já são
  determinados por package, README e build.]*

## 7. Definition of Done (DoD) & Reviewer Checklist
O agente `agile_reviewer` usará esta checklist para aprovar ou rejeitar o PR:
- [ ] Só `tokens-build.test.ts` foi alterado no produto.
- [ ] Testes cobrem os dois artefatos de tema que o pacote exporta.
- [ ] Nenhum alias histórico, token ou configuração de build foi criado.
- [ ] Build, test, lint e gate backend ficam verdes.

### Verificação automática *(comandos exatos — worker E reviewer rodam e COLAM a saída)*
```bash
pnpm --filter @plataforma/design-system build
pnpm --filter @plataforma/design-system test
pnpm --filter @plataforma/design-system lint
pnpm gate @plataforma/design-system --profile backend
```
> O perfil vem de `test_profile`: `backend` não abre browser; `ui` cobre UI + Playwright;
> `full` é o default conservador. Todo gate local entra automaticamente na fila única da máquina.
> **GATE DE EVIDÊNCIA:** nem o `finish` (worker) nem o veredito (reviewer) são válidos sem o
> artefato do gate e suas saídas registrados na seção 8. Marcar `[x]` sem evidência é violação.

## 8. Log de Handover e Revisão Agile (Code Review)
### Handover do Executor:
- **Commit de código:** `c0a4f87 fix(T-DS-07): align token build tests with public artifacts`.
- **Alteração:** somente `packages/design-system/tests/tokens-build.test.ts`.
  O teste agora abre `build/web/theme-light.css` e `theme-dark.css`, que são
  os nomes exportados pelo pacote e documentados no README; os arquivos de
  densidade continuam em `build/web/css/`.
- **O que foi preservado:** existência dos dois temas, tokens semânticos,
  referências por `var()`, igualdade de tokens entre temas e overrides de
  densidade. Nenhum token, componente, export, README ou configuração de build
  foi alterado; nenhum alias `variables-*.css` foi criado.
- **Evidência:**
  ```text
  pnpm --filter @plataforma/design-system build  → exit 0
  pnpm --filter @plataforma/design-system test   → 51 arquivos, 230 testes aprovados
  pnpm --filter @plataforma/design-system lint   → exit 0
  pnpm gate @plataforma/design-system --profile backend → allGreen: true
  artefato: .gate/0ac9f05bae5a47bd1d59a925a91cab31e45860ac.json
  treeSha: 0ac9f05bae5a47bd1d59a925a91cab31e45860ac
  headSha/finalHeadSha: c0a4f87a9298a9dae3f0e7f4494613bdd800c651
  ```

### Parecer do Agente Revisor (Reviewer):
- [x] **Aprovado**
- [ ] **Requer Refatoração**
- **Evidência de Execução (obrigatória — colar saída de build/tsc + test + lint):**
```
Revisão independente (gpt-5.6-luna, 2026-09-19):
- HEAD/finalHeadSha: c0a4f87a9298a9dae3f0e7f4494613bdd800c651
- escopo: somente packages/design-system/tests/tokens-build.test.ts
- gate .gate/0ac9f05bae5a47bd1d59a925a91cab31e45860ac.json:
  stable=true, allGreen=true; build/test/lint com exit 0
- suíte: 51 arquivos e 230 testes aprovados
```
- **Comentários de Revisão:** aprovado sem achados acionáveis. Os nomes
  `theme-light.css` e `theme-dark.css` são confirmados por package, README e
  gerador; densidades permanecem corretamente em `build/web/css/`.

## 9. Log de Execução (Agent Execution Log)
> **Agentes de IA:** Registrem aqui cada sessão de trabalho usando `node tools/scripts/manage-task.mjs`.
- **[2026-09-19T14:45]** - *Codex* - `[Triado]`: Triagem: divergência pré-existente entre testes que esperam variables-*.css e o contrato público atual theme-*.css; escopo limitado ao teste.
- **[2026-09-19T14:45]** - *Codex* - `[Endurecido]`: Endurecida: contrato público, único arquivo de saída, anti-alias, casos de teste e gate backend definidos.
- **[2026-09-19T14:45]** - *system* - `[Auto-promovida]`: deps todas done
- **[2026-09-19T14:46]** - *Codex* - `[Iniciado]`: Iniciando reconciliação do teste de tokens com os artefatos públicos atuais do Design System.
