#!/usr/bin/env node
'use strict';
// Servidor MCP mínimo (stdio) que expõe só a alça de verificação do projeto.
// Não executa comandos arbitrários: apenas scripts npm da lista fixa abaixo.
const readline = require('node:readline');
const lib = require('./_run.js');

const METRIC_SCRIPTS = ['build', 'typecheck', 'lint', 'test', 'test:e2e'];
const TOOLS = [
  {
    name: 'run_verification',
    description: 'Roda a alça de verificação (typecheck, lint, depcheck e, no modo full, testes, build e e2e). Obrigatória antes de dar uma tarefa por concluída.',
    inputSchema: { type: 'object', properties: { mode: { type: 'string', enum: ['static', 'full'] } } },
  },
  {
    name: 'run_tests',
    description: 'Roda a suíte de testes isolada, opcionalmente filtrando por arquivo ou padrão.',
    inputSchema: { type: 'object', properties: { pattern: { type: 'string' }, target: { type: 'string', description: 'pasta do workspace (ex.: apps/api); omita para rodar em todos' } } },
  },
  {
    name: 'run_lint',
    description: 'Roda o linter e o verificador de tipos (inclui as variantes :strict da catraca).',
    inputSchema: { type: 'object', properties: { target: { type: 'string' } } },
  },
  {
    name: 'capture_metrics',
    description: 'Mede o tempo (mediana de N execuções) de um script do projeto e guarda o log.',
    inputSchema: {
      type: 'object',
      properties: { script: { type: 'string', enum: METRIC_SCRIPTS }, runs: { type: 'integer', minimum: 1, maximum: 10 }, target: { type: 'string' } },
      required: ['script'],
    },
  },
];

// Alvos permitidos: só pastas que o próprio kit detectou (nunca caminho livre vindo do agente).
function pickTargets(root, wanted) {
  const all = lib.findTargets(root);
  if (!wanted) return all;
  return all.filter((d) => lib.rel(root, d) === String(wanted));
}

function withTargets(args, fn) {
  const root = lib.projectRoot();
  const targets = pickTargets(root, args.target);
  if (!targets.length) return { passed: false, error: args.target ? `alvo desconhecido: ${args.target}` : 'Nenhum package.json encontrado.' };
  return fn(root, targets);
}

function callTool(name, args = {}) {
  switch (name) {
    case 'run_verification':
      return lib.verify(lib.projectRoot(), args.mode === 'static' ? 'static' : 'full');
    case 'run_tests':
      return withTargets(args, (root, targets) => {
        const results = targets.map((d) => lib.runScript(root, d, 'test', args.pattern ? [String(args.pattern)] : []));
        return { passed: results.every((r) => r.status !== 'failed'), results };
      });
    case 'run_lint':
      return withTargets(args, (root, targets) => {
        const results = targets.flatMap((d) => ['lint', 'lint:strict', 'typecheck', 'typecheck:strict'].map((s) => lib.runScript(root, d, s)));
        return { passed: results.every((r) => r.status !== 'failed'), results };
      });
    case 'capture_metrics':
      return withTargets(args, (root, targets) => {
        if (!METRIC_SCRIPTS.includes(args.script)) throw new Error('script não permitido');
        const dir = targets[0];
        const runs = Math.min(10, Math.max(1, Number(args.runs) || 3));
        const times = [];
        let last;
        for (let i = 0; i < runs; i += 1) {
          last = lib.runScript(root, dir, args.script);
          if (last.status !== 'passed') break;
          times.push(last.ms);
        }
        times.sort((a, b) => a - b);
        return { passed: last.status !== 'failed', target: lib.rel(root, dir), last, runs: times.length, medianMs: times[Math.floor(times.length / 2)] ?? null };
      });
    default:
      throw new Error(`ferramenta desconhecida: ${name}`);
  }
}

const send = (msg) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...msg })}\n`);

function handle(m) {
  if (m.id === undefined) return;
  try {
    switch (m.method) {
      case 'initialize':
        return send({ id: m.id, result: {
          protocolVersion: (m.params && m.params.protocolVersion) || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'shell-verifier', version: '1.2.0' },
        } });
      case 'ping':
        return send({ id: m.id, result: {} });
      case 'tools/list':
        return send({ id: m.id, result: { tools: TOOLS } });
      case 'tools/call': {
        const { name, arguments: args } = m.params || {};
        let out;
        try {
          out = callTool(name, args);
        } catch (e) {
          return send({ id: m.id, result: { content: [{ type: 'text', text: String(e.message) }], isError: true } });
        }
        return send({ id: m.id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], isError: out.passed === false } });
      }
      default:
        return send({ id: m.id, error: { code: -32601, message: `método não suportado: ${m.method}` } });
    }
  } catch (e) {
    return send({ id: m.id, error: { code: -32603, message: String(e.message) } });
  }
}

readline.createInterface({ input: process.stdin }).on('line', (line) => {
  try { handle(JSON.parse(line)); } catch (e) { process.stderr.write(`entrada inválida: ${e.message}\n`); }
});
