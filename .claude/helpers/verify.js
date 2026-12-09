#!/usr/bin/env node
'use strict';
// Alça de verificação. Uso:
//   node .ai-agent/helpers/verify.js [--static] [--steps a,b,c] [--has <script>] [--json] [--allow-empty] [--cwd <pasta>]
// --steps  roda só as etapas listadas (ex.: test,test:isolation,build)
// --has    sai com 0 se algum alvo tem o script, 1 se não (usado pelo CI para decidir o E2E)
const lib = require('./_run.js');

const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
const root = lib.projectRoot(opt('--cwd'));

if (flag('--has')) process.exit(lib.hasScript(root, opt('--has')) ? 0 : 1);

const steps = opt('--steps') ? opt('--steps').split(',').map((s) => s.trim()).filter(Boolean) : undefined;
const known = new Set(lib.FULL_STEPS);
const unknown = (steps || []).filter((s) => !known.has(s));
if (unknown.length) {
  console.error(`Etapa(s) desconhecida(s): ${unknown.join(', ')}. Válidas: ${lib.FULL_STEPS.join(', ')}`);
  process.exit(2);
}
const report = lib.verify(root, flag('--static') ? 'static' : 'full', steps);

if (flag('--json')) console.log(JSON.stringify(report, null, 2));
else lib.printReport(report);

if (!report.passed) process.exit(1);
if (report.ran === 0 && !flag('--allow-empty')) {
  console.error('Nenhuma verificação rodou (faltam scripts typecheck/lint/test em package.json). Use --allow-empty só em projeto sem app JS.');
  process.exit(2);
}
