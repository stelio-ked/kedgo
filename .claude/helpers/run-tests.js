#!/usr/bin/env node
'use strict';
// Roda a suíte de testes isolada. Uso: node .ai-agent/helpers/run-tests.js [arquivo-ou-padrão] [--target apps/api]
const lib = require('./_run.js');

const argv = process.argv.slice(2);
const ti = argv.indexOf('--target');
const only = ti >= 0 ? argv.splice(ti, 2)[1] : null;
const root = lib.projectRoot();
const targets = lib.findTargets(root).filter((d) => !only || lib.rel(root, d) === only);
if (!targets.length) { console.error('Nenhum alvo com package.json encontrado.'); process.exit(2); }
const pattern = argv[0];
const results = targets.map((d) => lib.runScript(root, d, 'test', pattern ? [pattern] : []));
const real = results.filter((r) => r.status !== 'skipped');
lib.printReport({
  mode: 'test',
  targets: targets.map((d) => lib.rel(root, d)),
  results: real.length ? real : results,
  passed: results.every((r) => r.status !== 'failed'),
});
process.exit(results.some((r) => r.status === 'failed') ? 1 : real.length ? 0 : 2);
