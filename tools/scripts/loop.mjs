#!/usr/bin/env node
/**
 * loop.mjs — alimenta um agente CLI headless com tasks do MGTIA, em loop.
 *
 * Uma sessão = um processo deste script. Duas sessões paralelas = dois terminais:
 *
 *   node tools/scripts/loop.mjs --prefix EST                 # worker:     rework → ready
 *   node tools/scripts/loop.mjs --prefix EST --integrator    # integrador: review → in_review
 *
 * Os dois papéis pegam conjuntos de status DISJUNTOS, então não precisam de lock: a própria
 * máquina de estados serializa. Só o integrador roda gate/e2e/merge, porque só ele pega `review`.
 *
 * Sync multi-máquina: antes de cada ciclo faz `fila.mjs flush` (empurra o que esta máquina fez)
 * e `git pull --ff-only` (puxa o que a outra fez). Divergência PARA o loop — nunca resolve merge
 * sozinho. O campo `machine:` do frontmatter é o que impede duas máquinas de pegar a mesma task
 * (o veto já é calculado pelo get-task.mjs; aqui só respeitamos `actionable`).
 *
 * ponytail: o loop NÃO transiciona status. Ele só escolhe a task e entrega o contexto — os verbos
 * são responsabilidade da skill que o agente executa (/executar-task, /qa-review...). Um lugar só
 * sabendo os verbos. Se o agente morrer sem transicionar, o retry-guard abaixo evita loop infinito.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsRoot = path.resolve(__dirname, '..', '..');
const tasksDir = path.join(docsRoot, 'tasks');

// Prioridade pedida (review → rework → ready), fatiada por papel em conjuntos disjuntos.
const PRIORITY = {
  integrator: ['review', 'in_review'],
  worker: ['rework', 'ready'],
};
const MAX_ATTEMPTS = 2; // mesma task falhando 2x sem mudar de status = para de tentar

function parseArgs(argv) {
  const o = { prefix: '', agent: 'claude', model: '', role: 'worker', once: false, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--integrator') o.role = 'integrator';
    else if (a === '--once') o.once = true;
    else if (a === '--dry-run') o.dryRun = true;
    else if (a === '--prefix') o.prefix = argv[++i] ?? '';
    else if (a === '--agent') o.agent = argv[++i] ?? 'claude';
    else if (a === '--model') o.model = argv[++i] ?? '';
    else if (a === '--help' || a === '-h') o.help = true;
  }
  return o;
}

function frontmatterStatus(file) {
  // Lê só o cabeçalho: 550 arquivos × leitura inteira é desperdício.
  const fd = fs.openSync(file, 'r');
  const buf = Buffer.alloc(1024);
  const n = fs.readSync(fd, buf, 0, 1024, 0);
  fs.closeSync(fd);
  const m = buf.subarray(0, n).toString('utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const s = m[1].match(/^status:\s*(.+)$/m);
  return s ? s[1].trim().replace(/^["']|["']$/g, '').toLowerCase() : null;
}

function listCandidates(prefix, role) {
  const wanted = PRIORITY[role];
  const found = [];
  for (const f of fs.readdirSync(tasksDir)) {
    if (!f.endsWith('.md') || f.startsWith('_') || f.toLowerCase() === 'index.md') continue;
    const id = path.basename(f, '.md');
    if (prefix && !id.toLowerCase().startsWith(prefix.toLowerCase())) continue;
    const status = frontmatterStatus(path.join(tasksDir, f));
    const rank = wanted.indexOf(status);
    if (rank !== -1) found.push({ id, status, rank });
  }
  // Prioridade primeiro; dentro do mesmo status, ordem estável por id.
  return found.sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
}

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { cwd: docsRoot, encoding: 'utf8', stdio: 'pipe', ...opts });
}

/** Empurra o trabalho local e puxa o das outras máquinas. Retorna false se o loop deve parar. */
function sync(dryRun) {
  if (dryRun) { console.log('[sync] (dry-run) pularia flush + pull'); return true; }
  try {
    run('node', [path.join('tools', 'scripts', 'fila.mjs'), 'flush', 'loop']);
  } catch (e) {
    console.error(`[sync] flush falhou (segue mesmo assim): ${e.message.split('\n')[0]}`);
  }
  try {
    run('git', ['pull', '--ff-only']);
    return true;
  } catch (e) {
    console.error(`\n⛔ git pull --ff-only falhou — Docs divergiu do remote.`);
    console.error(`   Resolva à mão e reinicie o loop. O loop NUNCA resolve merge sozinho.`);
    console.error(`   ${e.message.split('\n').slice(0, 3).join('\n   ')}`);
    return false;
  }
}

/** O prompt é a saída do get-task.mjs — já formatada para um agente (skill + spec + RAG + guardas). */
function buildPrompt(id) {
  const json = JSON.parse(run('node', [path.join('tools', 'scripts', 'get-task.mjs'), id, '--json']));
  if (!json.actionable) return { skip: json.multiMachineVeto ? 'veto multi-máquina' : 'não acionável' };
  const text = run('node', [path.join('tools', 'scripts', 'get-task.mjs'), id]);
  return { prompt: text, meta: json };
}

function runAgent({ agent, model, prompt, dryRun }) {
  if (dryRun) {
    console.log(`--- prompt (${prompt.length} chars) ---\n${prompt.slice(0, 800)}\n--- [truncado] ---`);
    return Promise.resolve(0);
  }
  const args = agent === 'claude'
    ? ['-p', prompt, '--permission-mode', 'bypassPermissions', ...(model ? ['--model', model] : [])]
    : ['run', prompt]; // crush e afins: ajuste aqui se o verbo do CLI for outro
  return new Promise((resolve) => {
    const child = spawn(agent, args, { cwd: docsRoot, stdio: 'inherit', shell: process.platform === 'win32' });
    child.on('exit', (code) => resolve(code ?? 1));
    child.on('error', (err) => { console.error(`[agent] ${err.message}`); resolve(1); });
  });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log('Uso: node loop.mjs --prefix <EST> [--integrator] [--agent claude] [--model <id>] [--once] [--dry-run]');
    return;
  }

  const attempts = new Map(); // id → nº de tentativas sem o status mudar
  console.log(`loop: papel=${opts.role} prefixo=${opts.prefix || '(todos)'} agente=${opts.agent}${opts.model ? ` modelo=${opts.model}` : ''}`);
  console.log(`      pega: ${PRIORITY[opts.role].join(' → ')}\n`);

  for (;;) {
    if (!sync(opts.dryRun)) return process.exit(1);

    const candidates = listCandidates(opts.prefix, opts.role).filter(
      (c) => (attempts.get(`${c.id}:${c.status}`) ?? 0) < MAX_ATTEMPTS
    );

    if (candidates.length === 0) {
      console.log(`[${new Date().toISOString()}] fila vazia para ${opts.role}.`);
      if (opts.once) return;
      await new Promise((r) => setTimeout(r, 60_000)); // tick de fallback: a outra máquina pode empurrar trabalho
      continue;
    }

    const next = candidates[0];
    const key = `${next.id}:${next.status}`;
    attempts.set(key, (attempts.get(key) ?? 0) + 1);

    const built = buildPrompt(next.id);
    if (built.skip) {
      console.log(`[skip] ${next.id} (${next.status}): ${built.skip}`);
      attempts.set(key, MAX_ATTEMPTS);
      continue;
    }

    console.log(`\n▶ ${next.id} (${next.status}) → ${built.meta.invocation}`);
    const code = await runAgent({ ...opts, prompt: built.prompt });
    console.log(`◀ ${next.id} saiu com código ${code}`);

    if (opts.once) { sync(opts.dryRun); return; }
  }
}

// ponytail: um check só, o que quebra se a seleção quebrar. `node loop.mjs --self-check`
if (process.argv.includes('--self-check')) {
  const assert = (c, m) => { if (!c) { console.error(`FAIL: ${m}`); process.exit(1); } };
  assert(PRIORITY.worker.every((s) => !PRIORITY.integrator.includes(s)),
    'papéis DEVEM ter status disjuntos — senão as duas sessões brigam pela mesma task');
  const c = listCandidates('EST', 'worker');
  assert(Array.isArray(c), 'listCandidates deve retornar array');
  assert(c.every((t) => PRIORITY.worker.includes(t.status)), 'worker não pode receber status de integrador');
  const ranks = c.map((t) => t.rank);
  assert(ranks.every((r, i) => i === 0 || ranks[i - 1] <= r), 'candidatos devem sair ordenados por prioridade');
  console.log(`ok — ${c.length} candidato(s) worker em EST: ${c.map((t) => `${t.id}(${t.status})`).join(', ') || '(nenhum)'}`);
} else {
  main().catch((e) => { console.error(e); process.exit(1); });
}
