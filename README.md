# 🚀 KedGo! - Plataforma SaaS de Gestão de Viagens & Inteligência Artificial

> **"Seu Roteiro Personalizado Individual ou em Grupo, Sem Perrengue."**

KedGo! é a evolução do ecossistema TravelTech associado ao canal **@KedPeloMundo**, oferecendo co-criação inteligente de roteiros via **KedIA**, cofre offline de documentos e controle financeiro multimoeda.

## 🛠️ Tecnologias Principais

- **Front-end**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion
- **Back-end**: Node.js, Express, TypeScript, esbuild, tsx
- **Banco de Dados**: PostgreSQL + Drizzle ORM
- **IA Generativa**: `@google/genai` (Gemini)

## ⚡ Como Rodar Localmente

Requisitos: **Node 24 LTS** (a mesma versão do `Dockerfile`), npm e Docker (para o banco de teste).

1. **Instalar dependências**:
   ```bash
   npm install
   ```
   O `.npmrc` já ativa `legacy-peer-deps` (o `recharts` ainda não declara suporte ao React 19).
2. **Criar o arquivo de variáveis de ambiente**, a partir do modelo (sem valores) e preencher você mesmo:
   ```bash
   cp .env.example .env.test
   ```
   Para desenvolvimento use um banco **local de teste**, nunca o de produção. Segredos reais ficam só nos Secrets do GitHub Actions e no painel do Easypanel, nunca no repositório.
3. **Subir o banco de teste** (Postgres local na porta 5433) e criar as tabelas:
   ```bash
   docker compose --env-file .env.test -f docker-compose.test.yml up -d
   node --env-file=.env.test node_modules/drizzle-kit/bin.cjs migrate
   ```
   Na `DATABASE_URL` local use `127.0.0.1` em vez de `localhost` (porta 5433). **Atenção:** o `drizzle-kit` também lê o arquivo `.env` da raiz; por isso rode sempre com `--env-file=.env.test`, para nunca migrar o banco de produção por engano.
4. **Iniciar o servidor em desenvolvimento** (o projeto não carrega o arquivo de variáveis sozinho):
   ```bash
   npx tsx --env-file=.env.test server.ts
   ```
   Acesse `http://localhost:3000`.
5. **Conferir**:
   ```bash
   npm run lint                       # checagem de tipos
   npx tsx --test src/shared/*.test.ts src/middleware/*.test.ts src/features/promo/*.test.ts
   node .ai-agent/helpers/verify.js   # verificação completa do kit
   ```

### Variáveis de ambiente

| Variável | Para que serve | Obrigatória |
| --- | --- | --- |
| `DATABASE_URL` | Banco PostgreSQL | Sim |
| `JWT_SECRET` | Assinatura do login (em produção o servidor recusa iniciar sem ela) | Em produção |
| `NODE_ENV` | `production` em produção; no desenvolvimento, não defina | Em produção |
| `APP_URL` | Endereço público do app (links de e-mail, retorno do pagamento) | Em produção |
| `GEMINI_API_KEY` | KedIA (cada pessoa também pode usar a própria chave no app) | Para usar IA |
| `STRIPE_SECRET_KEY` | Pagamentos (use chave de **teste** fora da produção) | Para pagamentos |
| `STRIPE_WEBHOOK_SECRET` | Assinatura do webhook da Stripe; sem ela a rota do webhook fica desligada | Só se houver webhook |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Envio de e-mails (ou `GMAIL_USER` e `GMAIL_APP_PASSWORD`) | Para e-mails |
| `ADMIN_EMAIL` | Destino dos avisos para a administração | Não |
| `VITE_FIREBASE_*` (7 variáveis) | Login com Google no navegador | Para login com Google |
| `DISABLE_HMR` | Desliga a recarga automática do Vite | Não |

### Banco de dados e migrações

Veja `docs/migracoes.md` (como criar uma migração e como marcar o histórico em um banco que já existe).
