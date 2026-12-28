# Better Harness Task-Loop Report

## At a Glance

- Loop Effectiveness: 44/100 (changes only after comparable later task outcomes)
- Asset Health / Repair Progress: 0/100 (0 verified, 0 partial, 12 pending)
- Demonstrated autonomy radius: not observed (not observed; not observed confidence)
- Strongest loop: Not enough evidence difference to name one.
- Largest observed leak: Use the priority moves; no single loop is uniquely weakest.
- Top expected gain: No priority benefit is available in this evidence boundary.

## What You Can Rely On Today

- manage-task.mjs's finish-gate check is a real mechanical verifier, not just prose: it reads the worktree's .gate/<tree>.json artifact, confirms the tree hash, profile, and allGreen match, and refuses finish otherwise -- the INVIOLAVEL Gate de Evidencia rule is backed by an actual guard within the control repo's boundary.
- The docs-v2/ commit-queue bug (fila.mjs silently dropping a path that check-ignore matched against a blank .gitignore line) was diagnosed and fixed within 9 seconds of being hit, with the root cause recorded directly in a code comment.
- Task-id correlation across the task ledger, worktree tooling, and commit queue remains consistent and human-readable, giving a workable debug trail.

## What You Gain Next

- No priority Harness move is available in this evidence boundary.



### Why these moves matter

### CI has failed on every recent run due to an unfixed Node/pnpm version mismatch
- Priority: High · Evidence: not observed in this boundary
- Reason: ci.yml still pins node-version: 20 on both matrix runners, and package.json still pins packageManager pnpm@11.1.2, which requires Node.js >=22.13 (it imports the node:sqlite builtin) -- confirmed unchanged by reading both files directly. Historically this failed every run at the pnpm/action-setup@v4 step with 'Error [ERR_UNKNOWN_BUILTIN_MODULE]: No such built-in module: node:sqlite'. Today's run (31121018175, 2026-08-06) instead failed earlier on an unrelated GitHub Actions infrastructure error ('Failed to resolve action download info: Service Unavailable'), so it never even reached that step -- meaning the underlying mismatch is confirmed still present and would still fail once infrastructure is stable. The required CI acceptance boundary continues to produce zero real accept/reject decisions.
- Expected Output:
  1. CI reaches the Lint/Build/Test steps instead of failing during pnpm setup, restoring real acceptance signal for every push to master.

### A same-day 105-file architectural reset (docs-v2/) isn't referenced by either entrypoint doc
- Priority: Medium · Evidence: not observed in this boundary
- Reason: docs-v2/ (CONTEXT-MAP.md, four bounded-context folders with their own CONTEXT.md and ADR-002..028, pt-BR/en glossaries, open questions) was added in a single commit (47d3b57, 2026-08-06 13:46:29) and its own CONTEXT-MAP.md describes it as 'the seed of a new repository' -- a distinct architectural direction from the docs/ tree that CLAUDE.md and AGENTS.md currently document (SuperApp V0.41 via caderno-1..4 and docs/conceitos). Confirmed directly: neither AGENTS.md nor CLAUDE.md's 'Wiki' section (which only names docs/conceitos/ and docs/caderno-{1..4}/) mentions docs-v2/ anywhere. An agent following the documented entrypoint has no route to discover this content exists.
- Expected Output:
  1. A cold read of the entrypoint docs surfaces docs-v2/ instead of requiring a directory listing to discover it.

### CI's Test step has no matching root script, and the highest-risk package is excluded from root build/lint
- Priority: Medium · Evidence: not observed in this boundary
- Reason: ci.yml's Test step runs 'pnpm test', but the root package.json still defines no test script (only build, dev, lint, nexus, nexus:stop, wt) -- reconfirmed by reading package.json directly in this review. Root build and lint still explicitly exclude apps/nexus-backend and apps/nexus-frontend via --filter=!nexus-backend --filter=!nexus-frontend. nexus-backend remains the highest-scoring core-change candidate (score 80) in the project's own risk pack. This defect is currently masked by the still-unfixed Node/pnpm CI failure, but will surface as soon as that is fixed.
- Expected Output:
  1. A root pnpm test command that actually exercises the highest-risk package's test suite, so CI's Test step stops being a no-op.

### The 'never run git in this control repo' rule still has no mechanical guardrail
- Priority: Medium · Evidence: not observed in this boundary
- Reason: CLAUDE.md and AGENTS.md still declare it INVIOLAVEL that agents must never run git commit/push/add inside Docs and must instead queue intent via fila.mjs. Reconfirmed unchanged: the only hook in .claude/settings.json is a PostToolUse Edit|Write matcher running validate-ds-metadata.mjs (design-system metadata) -- no PreToolUse/deny rule blocking git subcommands exists. CLAUDE.md itself records two prior incidents of 'gate passed without a real commit' in this area.
- Expected Output:
  1. A direct git commit/push/add attempt inside Docs is mechanically denied, not just discouraged in prose.

### The read-only QA reviewer agent is still granted Edit despite its declared review-only role
- Priority: Medium · Evidence: not observed in this boundary
- Reason: `.claude/agents/agile-reviewer.md` frontmatter still declares tools: Read, Grep, Glob, Bash, Edit while its description states 'Review-only: NUNCA modifica codigo-fonte'. Reconfirmed unchanged in this review: the restriction to two narrow Edit cases (Section 8 of the audited task file, and self-created *.probe.test.ts files) exists only as prose in the prompt body, with no host-level tool scoping. The project's own deterministic agent-lint still flags this as a custom-agent-tool-role-conflict error.
- Expected Output:
  1. agile-reviewer's declared tool access matches its actual read-only role, closing the standing lint error.

### Today's commit-queue silent-drop bug was fixed reactively, with no regression test
- Priority: Low · Evidence: not observed in this boundary
- Reason: A code comment in tools/scripts/fila.mjs (added in commit 47867af, 2026-08-06 13:46:38, nine seconds after the docs-v2/ commit) documents that `add()`'s check-ignore step matched the trailing-slash path 'docs-v2/' against a blank line in .gitignore and silently discarded the entire queued entry as 'gitignored', with no visible error -- i.e. queued work was lost silently. The fix (stripping trailing slashes from extra paths) is present in the current code, but no test file for fila.mjs exists anywhere in the repo (confirmed by search), so nothing guards against this class of bug recurring for a different path shape.
- Expected Output:
  1. A regression test that would have caught today's silent-drop bug before it reached a live commit queue.

### The agent orchestrator's required API keys have no committed template
- Priority: Low · Evidence: not observed in this boundary
- Reason: tools/orchestrator loads DEEPSEEK_API_KEY, OPENROUTER_API_KEY, and SAKANA_API_KEY via --env-file=../../.env, but .env is gitignored and no .env.example (or similar template) exists at the repo root -- confirmed by direct file check. Discovering which keys are required currently depends on reading the orchestrator's source rather than a documented setup step, which works against a clean, reproducible startup.
- Expected Output:
  1. A new contributor or agent can discover and set every required orchestrator API key without reading source code.

### Agent-generated .playwright-mcp/ artifacts are still untracked and inflate the project's own risk signal
- Priority: Low · Evidence: not observed in this boundary
- Reason: .gitignore still only covers playwright-report/ and playwright/.cache/; git status --porcelain still shows .playwright-mcp/ as untracked (browser-MCP session captures). This continues to inflate the core-change-watch pack's diff/risk severity relative to the actual tracked source diff, unchanged from the prior review.
- Expected Output:
  1. Agent tool byproducts stop polluting git status and the project's own diff/risk signal.

### CLAUDE.md's subagent list is still out of sync with the actual .claude/agents/ directory
- Priority: Low · Evidence: not observed in this boundary
- Reason: .claude/agents/ still contains 9 agent files; CLAUDE.md's agent list still omits auditor-wiki -- reconfirmed unchanged by direct grep in this review.
- Expected Output:
  1. CLAUDE.md's agent list names every agent actually present in .claude/agents/.

### The highest-churn and highest-risk directories still have no local AGENTS.md
- Priority: Low · Evidence: not observed in this boundary
- Reason: The project's own core-change-watch pack again reports nestedSourceFileCoveragePercent: 0, listing tools/scripts and apps/nexus-backend as uncovered suggestedScopes, unchanged from the prior review. The one nested AGENTS.md that exists documents the separate 'superapp' codebase, not either of these directories.
- Expected Output:
  1. The two hottest directories in the repo have a local, short context map instead of relying entirely on the root file.

### Session evidence for this review is still too truncated to confirm a clean window or a real repeat gap
- Priority: Low · Evidence: not observed in this boundary
- Reason: This run's session evidence bundle found 156 candidate episodes / 149 distinct requests in the 30-day window, and this normal-depth review's evidence limit again materialized only 5 of them (144 omitted by candidate budget), with the bundle again flagging population-portfolio-divergence and portfolio-truncated. That remains an evidence boundary, not a confirmed clean window or a confirmed repeat gap.
- Expected Output:
  1. Enough materialized Task Episodes to actually confirm or rule out a repeated-workflow gap, instead of an inconclusive ~3%-coverage sample.

### Several Skills still bury INVIOLAVEL rules in a single long file instead of using progressive disclosure
- Priority: Low · Evidence: not observed in this boundary
- Reason: The project's deterministic agent-lint still flags 5 Skills as skill-long-without-progressive-references: qa-review (227 lines), executar-task, endurecer-task, handoff, sync-provider. Direct inspection reconfirmed it for qa-review/SKILL.md: a single monolithic file with no references/ subfolder, mixing several INVIOLAVEL rules inline with the operational flow.
- Expected Output:
  1. The confirmed monolithic Skill(s) split into a short always-loaded file plus references, with INVIOLAVEL rules kept easy to find.

## Five Lifecycle Dimensions

| Dimension | What the evidence proves | Evidence boundary | Summary | Boundary / blocker |
| --- | --- | --- | --- | --- |
| Task Understanding | Not observed yet | not observed in this boundary | Root CLAUDE.md/AGENTS.md route clearly to canonical process, but a same-day 105-file architectural addition (docs-v2/) isn't referenced by either entrypoint, and older drift (a stale agent list, no local AGENTS.md in the two hottest directories, untracked agent-tool artifacts inflating the project's own risk signal) is still unaddressed. | not observed |
| Controlled Execution | Not observed yet | not observed in this boundary | Setup and package-manager pins are explicit, but the repo's own 'INVIOLAVEL' git-parallelism rule still has no mechanical guardrail, one custom agent still has wider tool access than its declared role, and the orchestrator's required API keys have no committed template. | not observed |
| Change Validation | Not observed yet | not observed in this boundary | The finish-gate artifact check is a real mechanical verifier, but CI's Test step still has no matching root script, and no sampled Task Episode was observed closing with a reviewed relevant check. | not observed |
| Reliable Delivery | Not observed yet | not observed in this boundary | CI on master is still unfixed at the Node/pnpm layer and has not produced a real accept/reject decision in weeks; separately, today's commit queue silently dropped a queued path until a same-day manual fix, with no regression test guarding against recurrence. | not observed |
| Learning Capture | Not observed yet | not observed in this boundary | 29 Skills and 9 Agents are configured and evidence shows some are actively invoked, but session evidence remains too truncated to confirm a clean window, and several Skills still lack progressive disclosure for their INVIOLAVEL rules. | not observed |

## The 15 Small Checks

| Dimension | Small check | What the evidence proves | Evidence boundary |
| --- | --- | --- | --- |


## Evidence and Boundaries

- Episode coverage: 0 episodes, 0 edited, 0 closed, 0 repaired-and-passed
- Model: agent-work-loop-v4
- Session selection: not observed; 0 sessions analyzed of 0 eligible sessions; not observed confidence
- Delivery grades observed: not observed
- Source gaps: not observed
- Learning comparison: Not observed; 0 declared intervention(s)
