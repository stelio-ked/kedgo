'use strict';
// Biblioteca comum dos helpers de verificação (sem dependências externas).
// Suporta projeto simples (raiz ou frontend/) e monorepo (pnpm/yarn/npm workspaces).
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

// "migrations" não é script npm: é uma checagem embutida (ver checkMigrations).
const STATIC_STEPS = ['typecheck', 'typecheck:strict', 'lint', 'lint:strict', 'depcheck', 'migrations'];
const TEST_STEPS = ['test', 'test:isolation', 'build', 'test:e2e'];
const FULL_STEPS = [...STATIC_STEPS, ...TEST_STEPS];
const SAFE_ARG = /^[A-Za-z0-9_@/.\-*]+$/;

function projectRoot(cwd) {
  return path.resolve(cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd());
}

// Configuração opcional do projeto: .ai-agent/policy/verify.json
// { "targets": ["apps/api","apps/web"], "migrationsDirs": ["packages/db/migrations"], "baseRef": "origin/main", "includeRoot": false }
function readConfig(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, '.ai-agent', 'policy', 'verify.json'), 'utf8'));
  } catch {
    return {};
  }
}

const hasPkg = (d) => fs.existsSync(path.join(d, 'package.json'));
const inside = (root, d) => { const r = path.relative(root, d); return !r.startsWith('..') && !path.isAbsolute(r); };

function workspaceGlobs(root) {
  const globs = [];
  const yml = path.join(root, 'pnpm-workspace.yaml');
  if (fs.existsSync(yml)) {
    for (const line of fs.readFileSync(yml, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*-\s*['"]?([^'"#]+?)['"]?\s*(#.*)?$/);
      if (m) globs.push(m[1].trim());
    }
  }
  try {
    const ws = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).workspaces;
    globs.push(...(Array.isArray(ws) ? ws : (ws && ws.packages) || []));
  } catch { /* sem package.json na raiz */ }
  return globs;
}

function expandGlob(root, g) {
  if (g.startsWith('!')) return [];
  const star = /\/\*\*?$/.test(g);
  const base = path.join(root, g.replace(/\/\*\*?$/, ''));
  if (!fs.existsSync(base)) return [];
  if (!star) return [base];
  return fs.readdirSync(base, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== 'node_modules')
    .map((e) => path.join(base, e.name));
}

// Pastas onde os scripts rodam. Monorepo: cada workspace; projeto simples: raiz, senão frontend/.
function findTargets(root) {
  const cfg = readConfig(root);
  let dirs;
  if (Array.isArray(cfg.targets) && cfg.targets.length) {
    dirs = cfg.targets.map((t) => path.resolve(root, t));
  } else {
    const ws = workspaceGlobs(root).flatMap((g) => expandGlob(root, g));
    if (ws.length) {
      dirs = cfg.includeRoot && hasPkg(root) ? [root, ...ws] : ws;
    } else {
      const one = [root, path.join(root, 'frontend')].find(hasPkg);
      dirs = one ? [one] : [];
    }
  }
  return [...new Set(dirs)].filter((d) => inside(root, d) || d === root).filter(hasPkg);
}

// Compatibilidade com versões 1.1.x.
function findAppDir(root) {
  return findTargets(root)[0] || null;
}

function detectPm(root, dir) {
  for (const d of [dir, root]) {
    if (fs.existsSync(path.join(d, 'pnpm-lock.yaml'))) return 'pnpm';
    if (fs.existsSync(path.join(d, 'yarn.lock'))) return 'yarn';
    if (fs.existsSync(path.join(d, 'package-lock.json'))) return 'npm';
  }
  return 'npm';
}

function scriptsOf(dir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).scripts || {};
  } catch {
    return {};
  }
}

function tail(text, lines) {
  return text.split(/\r?\n/).slice(-lines).join('\n');
}

function validateArgs(args) {
  for (const a of args) {
    if (!SAFE_ARG.test(a) || a.startsWith('-')) {
      throw new Error(`Argumento recusado por segurança: "${a}"`);
    }
  }
}

const rel = (root, d) => path.relative(root, d).split(path.sep).join('/') || '.';

function runScript(root, dir, name, extra = []) {
  const target = rel(root, dir);
  const scripts = scriptsOf(dir);
  if (!scripts[name]) {
    return { step: name, target, status: 'skipped', reason: `script "${name}" não existe em ${target}/package.json` };
  }
  validateArgs(extra);
  const pm = detectPm(root, dir);
  // npm: "--silent" depois do nome e "--" antes dos argumentos; pnpm/yarn: opções globais antes do "run".
  const args = pm === 'npm'
    ? ['run', name, '--silent', ...(extra.length ? ['--', ...extra] : [])]
    : ['--silent', 'run', name, ...extra];
  const started = Date.now();
  const opts = { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28, env: process.env };
  const r = process.platform === 'win32'
    ? spawnSync(`${pm} ${args.join(' ')}`, { ...opts, shell: true })
    : spawnSync(pm, args, opts);
  const ms = Date.now() - started;
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  const logDir = path.join(root, '.ai-agent', 'work', 'tmp', 'logs');
  fs.mkdirSync(logDir, { recursive: true });
  const suffix = target === '.' ? '' : `__${target.replace(/[^\w-]/g, '_')}`;
  const logFile = path.join(logDir, `${name.replace(/[^\w-]/g, '_')}${suffix}.log`);
  fs.writeFileSync(logFile, out);
  const ok = r.status === 0;
  return {
    step: name,
    target,
    status: ok ? 'passed' : 'failed',
    code: r.status,
    ms,
    log: rel(root, logFile),
    tail: ok ? undefined : tail(out, 60),
  };
}

// ---- Migrações SQL: numeração sequencial e imutabilidade -------------------------------------
function findMigrationDirs(root) {
  const cfg = readConfig(root);
  if (Array.isArray(cfg.migrationsDirs)) {
    return cfg.migrationsDirs.map((d) => path.resolve(root, d)).filter((d) => inside(root, d) && fs.existsSync(d));
  }
  const found = [];
  const walk = (dir, depth) => {
    if (depth > 4) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || ['node_modules', '.git', 'dist', 'build', '.ai-agent', '.claude'].includes(e.name)) continue;
      const p = path.join(dir, e.name);
      if (e.name === 'migrations' && fs.readdirSync(p).some((f) => f.endsWith('.sql'))) found.push(p);
      else walk(p, depth + 1);
    }
  };
  walk(root, 0);
  return found;
}

function git(root, args) {
  const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout : null;
}

function checkMigrations(root) {
  const started = Date.now();
  const dirs = findMigrationDirs(root);
  if (!dirs.length) return { step: 'migrations', status: 'skipped', reason: 'nenhuma pasta migrations/ com .sql encontrada' };
  const issues = [];
  for (const dir of dirs) {
    const where = rel(root, dir);
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
    let prev = null;
    for (const f of files) {
      const m = f.match(/^(\d{3,})_[a-z0-9][a-z0-9_-]*\.sql$/);
      if (!m) { issues.push(`${where}/${f}: nome fora do padrão NNN_descricao.sql (minúsculas)`); continue; }
      const n = Number(m[1]);
      if (prev !== null && n === prev) issues.push(`${where}/${f}: numeração duplicada (${m[1]})`);
      else if (prev !== null && n !== prev + 1) issues.push(`${where}/${f}: falha na sequência (esperado ${String(prev + 1).padStart(m[1].length, '0')})`);
      prev = n;
    }
    // Imutabilidade: migração já existente na base não pode ser alterada, apagada ou renomeada.
    const cfg = readConfig(root);
    const refs = [cfg.baseRef, 'origin/main', 'main'].filter(Boolean);
    const base = refs.find((r) => git(root, ['rev-parse', '--verify', '--quiet', r]) !== null);
    const diffs = [];
    if (base) diffs.push(git(root, ['diff', '--name-status', '--no-renames', `${base}...HEAD`, '--', where]));
    diffs.push(git(root, ['diff', '--name-status', '--no-renames', 'HEAD', '--', where]));
    for (const out of diffs.filter(Boolean)) {
      for (const line of out.split(/\r?\n/).filter(Boolean)) {
        const [status, file] = line.split(/\t/);
        if (status === 'M' || status === 'D') issues.push(`${file}: migração já existente foi ${status === 'M' ? 'alterada' : 'apagada'}; crie uma nova migração em vez de editar`);
      }
    }
  }
  const uniq = [...new Set(issues)];
  return {
    step: 'migrations',
    target: dirs.map((d) => rel(root, d)).join(', '),
    status: uniq.length ? 'failed' : 'passed',
    code: uniq.length ? 1 : 0,
    ms: Date.now() - started,
    tail: uniq.length ? uniq.join('\n') : undefined,
  };
}

// ---- Alça de verificação ----------------------------------------------------------------------
function verify(root, mode, steps) {
  const targets = findTargets(root);
  const list = steps && steps.length ? steps : mode === 'static' ? STATIC_STEPS : FULL_STEPS;
  const results = [];
  for (const step of list) {
    if (step === 'migrations') { results.push(checkMigrations(root)); continue; }
    if (!targets.length) continue;
    const per = targets.map((d) => runScript(root, d, step));
    const real = per.filter((r) => r.status !== 'skipped');
    if (real.length) results.push(...real);
    else results.push({ step, status: 'skipped', reason: `script "${step}" não existe em nenhum alvo` });
  }
  const ran = results.filter((r) => r.status !== 'skipped').length;
  const passed = results.every((r) => r.status !== 'failed');
  const base = { mode, targets: targets.map((d) => rel(root, d)), results, ran, passed };
  return targets.length ? base : { ...base, note: 'nenhum package.json encontrado' };
}

function hasScript(root, name) {
  return findTargets(root).some((d) => scriptsOf(d)[name]);
}

function dirSize(dir) {
  let total = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? dirSize(p) : fs.statSync(p).size;
  }
  return total;
}

function printReport(report) {
  const icon = { passed: 'OK   ', failed: 'FALHA', skipped: 'pulou' };
  console.log(`Verificação (${report.mode}) em ${(report.targets || []).join(', ') || '-'}`);
  if (report.note) console.log(`  ${report.note}`);
  for (const r of report.results) {
    const extra = r.status === 'skipped' ? r.reason : `${r.ms} ms${r.log ? ` · log: ${r.log}` : ''}`;
    const label = r.target && r.target !== '.' ? `${r.step} [${r.target}]` : r.step;
    console.log(`  [${icon[r.status]}] ${label} — ${extra}`);
    if (r.tail) console.log(r.tail.split('\n').map((l) => `      ${l}`).join('\n'));
  }
  console.log(report.passed ? 'RESULTADO: aprovado' : 'RESULTADO: REPROVADO');
}

module.exports = {
  STATIC_STEPS, TEST_STEPS, FULL_STEPS, projectRoot, rel, findTargets, findAppDir, detectPm, runScript,
  checkMigrations, verify, hasScript, dirSize, printReport, validateArgs,
};
