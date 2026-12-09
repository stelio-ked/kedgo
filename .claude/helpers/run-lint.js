#!/usr/bin/env node
'use strict';
// Roda o linter e o verificador de tipos em todos os alvos. Uso: node .ai-agent/helpers/run-lint.js
const lib = require('./_run.js');

const root = lib.projectRoot();
const targets = lib.findTargets(root);
if (!targets.length) { console.error('Nenhum alvo com package.json encontrado.'); process.exit(2); }
const results = targets.flatMap((d) => ['lint', 'lint:strict', 'typecheck', 'typecheck:strict'].map((s) => lib.runScript(root, d, s)));
const real = results.filter((r) => r.status !== 'skipped');
const passed = results.every((r) => r.status !== 'failed');
lib.printReport({ mode: 'lint', targets: targets.map((d) => lib.rel(root, d)), results: real.length ? real : results, passed });
process.exit(passed ? (real.length ? 0 : 2) : 1);
