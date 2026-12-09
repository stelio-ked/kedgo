# AGENTS.md — KedGo!

> Regras para qualquer agente de IA neste repositório (Claude, Cursor, Copilot ou outro).
> Padrão Ked de Setup de IA — versão em `.ai-agent/VERSION`.

## Sobre o projeto

- **Produto:** plataforma SaaS de viagens (canal @KedPeloMundo). O viajante monta roteiros individuais ou em grupo com ajuda da KedIA, guarda documentos offline e controla gastos em várias moedas. Planos: Passe por Viagem, Pro Anual e Founders vitalício; cupons promocionais podem valer só para alguns planos.
- **Stack:** app único em TypeScript. Front: React 19 + Vite + Tailwind v4 (`src/`). API: Express (`server.ts`, `src/routes/`, `src/middleware/`, `src/services/`). Banco: PostgreSQL + Drizzle (`src/db/schema.ts`). IA: Gemini (`@google/genai`). Pagamento: Stripe. Não é Next.js nem monorepo.
- **Features do produto:** `PRODUCT_FEATURES.md` (fonte da verdade do produto)
- **Decisões técnicas:** `TECH_ASSESSMENT.md`
- **Design:** skill `/design-system`

## Regras obrigatórias

1. Tudo que é de IA fica em `.ai-agent/`. Nunca crie arquivos de IA soltos no código.
2. Skills ficam só em `.ai-agent/skills/<nome>/SKILL.md`; subagentes só em `.ai-agent/agents/<nome>.md`.
3. Nunca edite `.claude/` à mão. Depois de mudar `.ai-agent/`, rode `python .ai-agent/scripts/sync_adapters.py`.
4. Markdown tem lugar certo:
   - documentação de código → `docs/` na raiz (app único, sem `frontend/` nem `backend/`);
   - rascunhos, planos e notas de trabalho do agente → `.ai-agent/work/`;
   - na raiz, só `README.md`, `AGENTS.md`, `CLAUDE.md`, `PRODUCT_FEATURES.md`, `TECH_ASSESSMENT.md`, `CHANGELOG.md`.
5. Existe um único `README.md`, na raiz, para a aplicação inteira.
6. Segredos: nunca leia, escreva, copie ou exiba `.env`, chaves ou certificados. Documente variáveis em `.env.example` (sem valores). Credenciais de produção ficam nos Secrets do GitHub Actions ou do provedor de hospedagem.
7. Antes de codar: `PRODUCT_FEATURES.md` revisado com o público-alvo, `TECH_ASSESSMENT.md` aprovado e ambiente local pronto (`/env-setup`).
8. Toda tela nova segue a skill `/design-system`.
9. Antes de abrir PR: `/security-check` e `/docs-tidy`.
10. Textos para o usuário final usam linguagem de negócio ("Seus pedidos foram salvos"), nunca jargão técnico ("data cached").
11. Funcionalidade com LLM ou agente: desenhe com `/agent-design` e valide com `/llm-eval` antes do PR. Chaves de modelo só em variáveis de ambiente; nenhum dado pessoal real em prompts, logs ou fixtures.
12. Confidencialidade: nunca cite nomes, dados, código ou arquitetura de clientes ou empregadores em arquivos do projeto. A lista de termos fica em `.ai-agent/policy/client-terms.local.txt` (fora do Git; modelo em `client-terms.example.txt`).
13. **Alça de verificação (inegociável):** NENHUMA tarefa é considerada concluída sem que a alça de verificação (testes estáticos, compilação e teste E2E/runtime via MCP) seja executada e validada autonomamente. Use `node .ai-agent/helpers/verify.js` (ou a ferramenta MCP `shell-verifier`: `run_verification`) e o MCP `playwright` para o runtime. Reporte o resultado real; nunca declare "pronto" sem ele.
14. Antes de qualquer alteração visual ou de UI, leia `.ai-agent/feature_map.md` (rotas, `data-testid`, atalhos e arquivo do componente) e atualize-o quando a UI mudar. Skill: `/feature-map`.
15. TypeScript estrito: proibido `any`, `@ts-ignore`, `@ts-expect-error` sem justificativa e qualquer bypass do compilador ou do linter. Corrija o tipo na origem. Skills: `/strict-refactor` e `/ui-bugfix`.
16. Arquitetura colocalizada (Dune): cada feature vive em `src/features/<feature>/` (em monorepo: `apps/<app>/src/features/<feature>/`) com componentes, estado, tipos, hooks, testes, estilos e `<feature>.skill.md`; outras features só importam pelo `index.ts`. Skill: `/feature-architecture`.
17. Banco de dados: migrações SQL são imutáveis e sequenciais (`NNN_descricao.sql`). Nunca edite nem apague uma migração já existente; crie uma nova. Em sistema multi-organização, toda tabela de dados de cliente carrega o identificador da organização e há teste de isolamento (`test:isolation`) provando que uma organização não lê dados de outra.
18. **Legado do KedGo:** o código existente (`src/App.tsx` com ~3.400 linhas, `src/components/`, `src/routes/`) não segue a arquitetura Dune nem o TypeScript estrito e **não deve ser refatorado como efeito colateral de outra tarefa**. Código novo vai para `src/features/<feature>/` ou `src/shared/`; só `src/shared/**` está hoje na catraca.
19. **Banco do KedGo:** o schema vive em `src/db/schema.ts` (Drizzle) e `server.ts` ainda aplica `ALTER TABLE ... IF NOT EXISTS` no startup. Existem migrações em `drizzle/` (`0000_...`, `0001_...` e `meta/_journal.json`), mas o histórico é incompleto: várias colunas só entram pelo `ALTER` do boot. Toda coluna nova precisa entrar no schema e no `ALTER` do `server.ts`; migração nova em `drizzle/` segue a regra 17 (imutável, nunca editar as existentes) e deve ser gerada com `drizzle-kit generate`, não à mão. O servidor não cria as tabelas base: num banco vazio de teste use `drizzle-kit push`.
20. **Banco de teste:** o arquivo de ambiente real aponta para um banco remoto, provavelmente real. Nunca rode servidor, scripts ou testes de ponta a ponta contra ele. Use o Postgres local (`docker compose --env-file .env.test -f docker-compose.test.yml up -d`, porta 5433) e `npx tsx --env-file=.env.test ...`. O compose precisa do `--env-file`, senão tenta ler o arquivo de ambiente real. O e2e dos cupons é `scripts/e2e-cupons.ts`.
21. Projeto existente ou monorepo: as regras estritas valem só nos caminhos de `.ai-agent/policy/strict-paths.json` (catraca). Nunca edite essa lista nem os guardrails sem aprovação humana. Skill: `/ratchet-adoption`.

## Fluxo padrão

`/ked-bootstrap` → `/product-features` → revisão com o público-alvo → `/tech-assessment` → `/env-setup` → `/design-system-extract` → codar com `/design-system` → `/security-check` → PR

Prompts-modelo de cada etapa: `.ai-agent/prompts/`.
Funcionalidade com IA: `/agent-design` (arquitetura, ferramentas, contexto, guardrails) e `/llm-eval` (qualidade e regressão).

## Comandos do projeto

- Instalar dependências: `npm install`
- Rodar em desenvolvimento: `npm run dev` (porta 3000). O projeto não carrega variáveis de ambiente sozinho: elas precisam estar no ambiente (ou use `--env-file`).
- Testes: `npx tsx --test src/shared/plans.test.ts` (não há script `test` no `package.json`); e2e dos cupons em `scripts/e2e-cupons.ts`, contra o banco de teste.
- Lint e build: `npm run lint` (é `tsc --noEmit`) e `npm run build` (Vite + esbuild em `dist/`).
- Verificação completa: `node .ai-agent/helpers/verify.js` (estática: `--static`; etapas soltas: `--steps test,build`)
