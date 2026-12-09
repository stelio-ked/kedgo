// Exemplo de ESLint em modo catraca (projeto existente / monorepo).
// Legado: regras recomendadas (não bloqueiam o que já existe).
// Código listado em .ai-agent/policy/strict-paths.json: regras estritas, sem avisos.
// Copie para apps/<app>/eslint.config.js e ajuste o caminho do require.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { createRequire } from 'node:module';

const { strictGlobs } = createRequire(import.meta.url)('../../.ai-agent/helpers/strict-paths.cjs');
const strictFiles = strictGlobs(import.meta.dirname);

export default tseslint.config(
  { ignores: ['dist', 'build', 'coverage', 'node_modules', '*.config.*'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  {
    // Só o código novo recebe a régua estrita.
    files: strictFiles,
    extends: [...tseslint.configs.strictTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true, 'ts-nocheck': true, 'ts-expect-error': 'allow-with-description', minimumDescriptionLength: 15 }],
      'no-restricted-syntax': ['error', {
        selector: "CallExpression[callee.name='useEffect'][arguments.length<2]",
        message: 'useEffect precisa de lista de dependências rastreadas.',
      }],
    },
  },
);
// package.json do app:  "lint": "eslint . --max-warnings 0"   e, se quiser separar, "lint:strict": "eslint <caminhos-novos> --max-warnings 0"
