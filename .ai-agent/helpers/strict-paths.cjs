'use strict';
// Lê .ai-agent/policy/strict-paths.json e entrega os globs da catraca para ESLint, tsconfig e depcruise.
// Uso no eslint.config.js (ESM):
//   import { createRequire } from 'node:module';
//   const { strictGlobs } = createRequire(import.meta.url)('../../.ai-agent/helpers/strict-paths.cjs');
//   export default [...base, { files: strictGlobs(import.meta.dirname), rules: { ...regrasEstritas } }];
const fs = require('node:fs');
const path = require('node:path');

function repoRoot(from) {
  let dir = path.resolve(from);
  for (;;) {
    if (fs.existsSync(path.join(dir, '.ai-agent', 'policy'))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function strictPaths(from) {
  const root = repoRoot(from);
  if (!root) return { root: null, paths: ['**'] };
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(root, '.ai-agent', 'policy', 'strict-paths.json'), 'utf8'));
    return { root, paths: Array.isArray(cfg.paths) && cfg.paths.length ? cfg.paths : ['**'] };
  } catch {
    return { root, paths: ['**'] };
  }
}

// Globs relativos à pasta do pacote (appDir), prontos para `files:` do ESLint.
// Só entram caminhos da catraca que apontam para dentro de appDir.
function strictGlobs(appDir) {
  const { root, paths } = strictPaths(appDir);
  if (!root) return ['**/*.{ts,tsx}'];
  const relApp = path.relative(root, path.resolve(appDir)).split(path.sep).join('/');
  const out = [];
  for (const p of paths) {
    const norm = p.replace(/\\/g, '/');
    if (norm === '**' || norm === '**/*') { out.push('**/*.{ts,tsx}'); continue; }
    if (!relApp) { out.push(norm); continue; }
    if (norm.startsWith(`${relApp}/`)) out.push(norm.slice(relApp.length + 1));
  }
  return out;
}

// Regex (para dependency-cruiser "from.path") dos caminhos da catraca, relativos à raiz do repositório.
function strictRegex(appDir) {
  const globs = strictGlobs(appDir).filter((g) => g !== '**/*.{ts,tsx}');
  if (!globs.length) return '.';
  return globs
    .map((g) => `^${g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\/?/g, '.*').replace(/\*/g, '[^/]*')}`)
    .join('|');
}

module.exports = { repoRoot, strictPaths, strictGlobs, strictRegex };
