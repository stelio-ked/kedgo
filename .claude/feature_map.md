# Feature Map

> Mapa da aplicação do ponto de vista de quem usa. É a primeira coisa que o agente lê antes de mexer em qualquer tela.
> Edite aqui (`.ai-agent/feature_map.md`); `.claude/feature_map.md` é gerado por `sync_adapters.py`.
> Gere ou atualize com `/feature-map`. As linhas abaixo marcadas como EXEMPLO devem ser substituídas.

## 1. Módulos, rotas e componentes

| Módulo | O que a pessoa faz | Rota | Seletores DOM (`data-testid`) | Componente principal | Verificação |
| --- | --- | --- | --- | --- | --- |
| Painel Super Admin → Cupons Promocionais | Cria cupons, escolhe em quais planos valem (Editar planos / Concluir), pausa e reativa | `/` (botão da coroa no cabeçalho; sem rota própria) | `btn-editar-planos-cupom-<id>`, `chip-plano-<plano>-cupom-<id>`, `dica-planos-cupom-<id>` | `src/components/SuperAdminOverview.tsx` | playwright: abrir aba Cupons, Editar planos, marcar Pro Anual, Concluir; recarregar e conferir |
| Página da promoção (antes do login) | Quem chega por link com cupom promocional ativo (`?ref=`, `?cupom=` ou `/ref/<código>`) vê os planos com preço de tabela e preço com cupom, e segue para criar conta ou entrar | `/?ref=<código>` (só para visitante sem login) | `promo-landing`, `promo-codigo`, `promo-plano-<plano>`, `btn-promo-continuar`, `btn-promo-ja-tenho-conta` | `src/features/promo/PromoGate.tsx` (usado em `src/App.tsx`) | playwright: `?ref=` com cupom válido mostra a página; código inválido, de indicação pessoal ou ausente vai direto ao login |
| Chat do roteiro → abrir arquivo anexado | Toca no arquivo de uma mensagem, vê o PDF dentro do chat (outros tipos: só baixar) e volta ao chat | aba Chat (`activeTab=chat`, sem rota própria) | `btn-abrir-arquivo-chat`, `modal-arquivo-chat`, `btn-voltar-chat`, `link-baixar-arquivo-chat` | `src/components/ChatTab.tsx` | playwright: enviar PDF, abrir, voltar ao chat (botão ou Esc) |
| Cofre → Importar documento | Toca em Importar Documento (ou Importar Apólice) e a tela leva até o formulário de novo documento | aba Cofre (`activeTab=documents`, sem rota própria) | `form-novo-documento` | `src/components/DocumentsTab.tsx` | playwright (viewport de celular): abrir o formulário rola a tela até ele |
| EXEMPLO Autenticação | Entra na conta | `/login` | `input-email`, `input-password`, `btn-submit` | `src/features/auth/LoginForm.tsx` | playwright: fluxo de login |
| EXEMPLO Projetos | Vê e cria projetos | `/dashboard/projects` | `project-card`, `btn-create-project` | `src/features/projects/ProjectList.tsx` | playwright: lista e criação |

Regra: cada tela tem uma linha; cada elemento interativo tem `data-testid` em `kebab-case` (`<ação-ou-campo>-<contexto>`).

## 2. Atalhos de teclado

| Atalho | Onde vale | Efeito | Arquivo |
| --- | --- | --- | --- |
| EXEMPLO `Ctrl+K` | Qualquer tela | Abre a busca | `src/features/search/useSearchShortcut.ts` |

## 3. Fluxos de estado

| Fluxo | Estados | Eventos que mudam o estado | Arquivo do estado |
| --- | --- | --- | --- |
| EXEMPLO Criar projeto | `ocioso` → `salvando` → `salvo` / `erro` | clique em `btn-create-project` | `src/features/projects/projects.store.ts` |

## 4. Como manter

1. Mudou rota, tela, seletor ou atalho? Atualize este arquivo na mesma tarefa.
2. Nunca invente linha: confirme o caminho do arquivo e o `data-testid` no código.
3. A verificação em runtime (MCP `playwright`) usa estes seletores.
