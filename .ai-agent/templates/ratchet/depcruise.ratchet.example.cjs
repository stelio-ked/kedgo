/** dependency-cruiser em modo catraca: as regras do grafo só valem nos caminhos novos. */
const { strictRegex } = require('../../.ai-agent/helpers/strict-paths.cjs');
const strict = strictRegex(__dirname);
module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: { path: strict }, to: { circular: true } },
    {
      name: 'no-feature-internals',
      severity: 'error',
      comment: 'Outra feature só pode ser importada pelo index.ts.',
      from: { path: '^src/features/([^/]+)/' },
      to: { path: '^src/features/[^/]+/(?!index\\.tsx?$)', pathNot: '^src/features/$1/' },
    },
  ],
  options: { doNotFollow: { path: 'node_modules' }, tsConfig: { fileName: 'tsconfig.json' }, tsPreCompilationDeps: true },
};
