# Tech Assessment — KedGo!

> Data: 10/12/2026 · Responsável: stelio-ked · Status: proposta

## Situação atual

**Aplicação única em TypeScript** (não é monorepo nem Next.js), publicada como um container Docker no Easypanel. Cada merge no `main` publica sozinho, por webhook disparado pelo GitHub Actions (`deploy.yml`).

| Camada | Hoje |
| --- | --- |
| Front | React 19, Vite 6, Tailwind v4, PWA com `sw.js`. `src/App.tsx` tem ~3.400 linhas e concentra o estado do app. |
| API | Express 4 em `server.ts` (259 linhas), 10 routers em `src/routes/` (~3.900 linhas) e serviços em `src/services/`. |
| Banco | PostgreSQL com Drizzle (24 tabelas em `src/db/schema.ts`). O servidor não cria as tabelas base e aplica 16 `ALTER TABLE` no boot; as migrações de `drizzle/` são só 2 e o histórico é incompleto. |
| IA | Gemini (`@google/genai`), com chave do servidor ou chave do próprio usuário enviada por cabeçalho. Cota por usuário e limite de 20 chamadas/min por IP. |
| Pagamento | Stripe Checkout (`stripe` 22). A ativação do plano acontece em `GET /verify-session/:id`, chamada pelo app ao voltar do pagamento, e em `POST /webhook`. |
| Autenticação | E-mail e senha (`bcryptjs`), JWT de 7 dias (`jsonwebtoken`) e login com Google via Firebase. Limitador de tentativas nas rotas de login. |
| E-mail | Nodemailer com SMTP (Hostinger) ou Gmail. |
| Arquivos | Upload com Multer em disco local (`uploads/`), servido por `express.static`. |
| Build e execução | `Dockerfile` com `node:24-alpine`, `npm install --legacy-peer-deps` e `npm start` (`dist/server.cjs`). O lockfile único é o `package-lock.json`. |
| Qualidade | CI com lint (`tsc --noEmit`), gitleaks e testes só de `src/shared/**` (catraca do kit). O resto do código não tem teste automatizado. E2E dos cupons em `scripts/e2e-cupons.ts`, contra banco local. |

**O que funciona bem e deve ser mantido:** o produto está em produção, cobra de verdade (compra real validada em 10/12/2026) e tem uma única base de código, simples de publicar. Nada aqui pede troca de stack.

### Riscos encontrados no código

Ordenados por gravidade. Todos foram lidos no código; os itens 1 a 4 precisam de confirmação no ambiente.

1. **Confirmação de pagamento da Stripe precisa de endurecimento.** A verificação de assinatura do webhook e a proteção contra repetição da confirmação (idempotência) em `src/routes/stripe.ts` não cobrem todos os casos. Por ser um repositório público, o detalhe fica fora deste documento e segue por canal privado até a correção ser publicada. *Confirmar no ambiente:* se `STRIPE_WEBHOOK_SECRET` está definido no Easypanel e se existe webhook cadastrado na Stripe em modo ao vivo.
2. **Variável `NODE_ENV` no Easypanel.** O `Dockerfile` define `production`, mas uma variável de ambiente do serviço sobrescreve. Se ela não for `production`, rotas de simulação de compra ficam ativas, o servidor de desenvolvimento do Vite é usado e a trava de `JWT_SECRET` não roda. *Confirmar.*
3. **Limite de tentativas pode estar contando o IP do proxy.** `server.ts` não configura `trust proxy`. Atrás do Easypanel, todos os usuários podem aparecer com o mesmo IP, e as 25 tentativas de login a cada 15 minutos seriam compartilhadas por todos. *Confirmar* nos logs do container.
4. **Uploads em disco local.** Em um container, o conteúdo de `uploads/` some a cada novo deploy, a menos que exista um volume montado no Easypanel. *Confirmar.* Também impede rodar mais de uma instância.
5. **Estado em memória do processo:** o chat em tempo real (SSE) e o cache de registros de acesso. Funciona com uma instância só; se escalar para duas, mensagens deixam de chegar a todos.
6. **Contador de uso do cupom sobe na criação do checkout**, não no pagamento. Quem abre o checkout e desiste consome uso do cupom.
7. **Node 20 no `Dockerfile`.** Node 20 saiu de suporte em abril de 2026. Node 24 LTS é a versão recomendada (Node 22 sai de suporte em abril de 2027).
8. **Banco sem histórico confiável de migrações** (regra 19 do `AGENTS.md`): um banco novo não sobe só com o código, e um erro no `ALTER` do boot só aparece em produção.
9. **Corpo de requisição de até 50 MB** em todas as rotas JSON (`express.json({ limit: '50mb' })`), o que facilita derrubar o servidor com requisições grandes.

## Opções avaliadas

| Opção | O que muda | Esforço | Riscos | Impacto para o usuário |
| --- | --- | --- | --- | --- |
| **A. Manter o app único e endurecer aos poucos** | Corrigir os riscos acima em PRs pequenos. Código novo em `src/features/<feature>/` e `src/shared/`, com tipagem estrita. O legado só é tocado quando a tarefa pedir, e a catraca de `strict-paths.json` cresce a cada PR. | Baixo e contínuo: os itens 1 a 3 são de 1 PR pequeno cada; os demais cabem em PRs separados. | Baixo. Cada mudança é pequena, revertível e vai a produção por merge. O legado continua grande e sem testes até ser coberto aos poucos. | Nenhum, exceto melhorias: menos risco de cobrança errada e de perda de arquivos. |
| **B. Separar em duas aplicações (front estático + API)** com autenticação compartilhada | O front vai para hospedagem estática e a API fica num serviço próprio, conversando por API e CORS, com o mesmo JWT. | Médio: nova pipeline, CORS, cookies ou tokens entre domínios, e deploy em dois serviços. | Médio. Mais peças para operar e para o login compartilhado dar errado. O PWA e o `service worker` precisam de revisão. | Nenhum se bem feito, mas sem ganho visível. |
| **C. Reescrever em outro framework** (por exemplo Next.js) | Novo front e nova API no lugar dos atuais, migrando tela por tela. | Alto: meses, com o produto em produção e sem testes que garantam equivalência. | Alto. Risco de regressão em cobrança, offline e chat. O legado teria de coexistir durante a migração. | Possível instabilidade durante a troca, sem benefício que o usuário perceba. |

**Como a parte nova conversa com o legado (opção A):** é o mesmo processo e o mesmo banco. O código novo entra como módulos importados pelo legado (já é assim em `src/shared/plans.ts` e `src/shared/roles.ts`), sem API, iframe ou proxy. O `App.tsx` passa a importar de `src/features/*/index.ts` conforme for sendo fatiado, uma tela por PR.

## Recomendação

**Opção A.** O produto funciona, está em produção e não há dor de arquitetura que justifique dividir ou reescrever. Os problemas reais são pontuais e de segurança de cobrança, e cada um se resolve com uma mudança pequena. Dividir em duas aplicações ou reescrever aumentaria o custo e o risco sem benefício para o viajante.

**Ordem sugerida (um PR por item, cada um com branch e testes):**
1. Endurecer a confirmação de pagamento (webhook e verificação da sessão), com testes. Primeiro PR, antes de qualquer outro item; o detalhe técnico segue por canal privado.
2. Conferir `NODE_ENV=production` no Easypanel e configurar `trust proxy` no Express, conforme o número de proxies na frente do app.
3. Verificar o volume de `uploads/` no Easypanel. Se não houver, montar um volume (curto prazo) ou mover os arquivos para armazenamento de objetos (médio prazo).
4. Node 24 LTS no `Dockerfile`; remover `vercel.json` e escolher um único lockfile (o do npm, que o CI usa).
5. Mover o contador de uso do cupom para a confirmação do pagamento.
6. Baixar o limite de corpo JSON e subir só nas rotas que precisam (importação de roteiro).
7. Baseline do banco: gerar uma migração `drizzle-kit generate` que represente o schema atual e testá-la em banco vazio, para o servidor deixar de depender do `ALTER` do boot.
8. Ampliar a catraca (`strict-paths.json`) e os testes para `src/features/**` e `src/routes/stripe.ts` à medida que forem mexidos.

## Decisões que precisam de aprovação

- [ ] Aprovar a **Opção A** (manter app único e endurecer aos poucos).
- [ ] Confirmar no Easypanel e na Stripe: `STRIPE_WEBHOOK_SECRET` existe? Há webhook em modo ao vivo apontando para `/api/stripe/webhook`? `NODE_ENV` está como `production`? (define a urgência do item 1 da ordem sugerida).
- [ ] Confirmar se `uploads/` tem volume persistente no Easypanel e quantos arquivos de usuários já existem lá.
- [ ] Aprovar a subida do Node para 24 LTS (exige build e teste local antes do merge).
- [ ] Decidir se `vercel.json` e `bun.lock` podem ser removidos (o deploy atual é Docker no Easypanel).
- [ ] Decidir quando o produto passará a ter mais de uma instância; antes disso, chat e cache precisam sair da memória do processo.

## Andamento (12/12/2026)

- **Opção A aprovada** e em execução.
- **Feito:** confirmação de pagamento endurecida (PR #10); `trust proxy` e Node 24 LTS (PR #11); `vercel.json` e `bun.lock` removidos (sem uso: o deploy é Docker no Easypanel e o CI usa npm).
- **Sem ação:** `uploads/` está vazio, então não há arquivos de usuários a proteger por enquanto. Se o upload de arquivos voltar a ser usado, será preciso um volume persistente ou armazenamento de objetos.
- **Em andamento:** contador de uso do cupom passa a subir no pagamento, em PR próprio.
- **Feito:** limite de corpo por rota: 1 MB por padrão; 15 MB nas rotas de foto e arquivo (chat e OCR); 50 MB só ao salvar o roteiro, que leva os documentos embutidos. As rotas grandes exigem login antes de ler o corpo.
- **Adiado:** baseline de migrações do banco (precisa de um `pg_dump --schema-only` da produção, sem dados).
