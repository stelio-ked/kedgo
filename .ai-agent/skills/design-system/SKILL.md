---
name: design-system
description: Padrão visual deste projeto — cores, tipografia, botões, filtros, navegação, cabeçalho e rodapé. Use sempre que criar ou alterar uma tela.
---

# Design system do KedGo!

> Extraído do código (`src/index.css`, `src/components/`) e conferido com as telas públicas de produção (login, cadastro e promoção, em tela de computador) em 12/12/2026. Telas internas do app e o celular vieram só do código. Descreve o que existe; não é um design novo. Ao criar tela, copie o padrão do componente mais parecido e siga as regras abaixo.
> Tailwind v4 (classes utilitárias, sem biblioteca de componentes). Ícones: `lucide-react`. Animações de entrada: `motion` e as classes `animate-*` do `src/index.css`.

## Tokens

### Cores

Marca (definidas em `@theme` no `src/index.css` e usadas também como `bg-[#1E3A5F]`):

| Uso | Valor | Classe |
| --- | --- | --- |
| Azul da marca: cabeçalho, faixas de título, fundos escuros | `#1E3A5F` | `bg-ked-navy` / `bg-[#1E3A5F]` |
| Azul profundo: borda do cabeçalho, degradê | `#162B48` | `bg-ked-navy-deep` |
| Terracota: destaque, preço promocional, botão de chamada principal | `#D95D39` | `bg-ked-terracotta` / `bg-[#D95D39]` |
| Terracota quente (hover) | `#C86446` | `bg-ked-terracotta-warm` |
| Areia: fundos quentes | `#FAF7F0` / `#F4F0E6` | `bg-ked-sand`, `bg-ked-sand-warm` |
| Esmeralda da marca | `#2A9D8F` | `bg-ked-emerald` |

Ação e interface (paleta padrão do Tailwind, os mais usados):

| Uso | Classes |
| --- | --- |
| Ação primária dentro do app | `bg-indigo-600` (hover `bg-indigo-700`), texto branco |
| Fundo de destaque suave / selo | `bg-indigo-50`, `bg-indigo-100`, texto `text-indigo-600` ou `text-indigo-700` |
| Sucesso / autorizado / sincronizado | `bg-emerald-50` + `text-emerald-700`; sólido `bg-emerald-600` |
| Perigo / erro / excluir | `bg-rose-50` + `text-rose-700`; sólido `bg-rose-600` (hover `bg-rose-700`) |
| Atenção / aviso | `bg-amber-50` + `text-amber-800`; faixa `bg-amber-500` com `text-amber-950` |
| Fundo da página | `#f8fafc` (`slate-50`); cartões `bg-white` |
| Texto | título `text-slate-800`/`text-slate-900`; corpo `text-slate-600`; apoio `text-slate-500`; legenda/ícone `text-slate-400` |
| Bordas | `border-slate-200` (padrão), `border-slate-100` (cartões sobre fundo claro) |
| Fundo de modal | `bg-slate-900/60` com `backdrop-blur` |

Tema escuro: ativado por `body.dark-theme` (botão no cabeçalho). O `src/index.css` troca `bg-white`, `bg-slate-*` e os `*-50` coloridos por equivalentes escuros (`#0B1320`, `#131F33`, `#0F1A2C`). Por isso **não use cores em hex soltas** nos fundos de cartão: use as classes da paleta para o tema escuro funcionar.

### Tipografia

- Família: **Plus Jakarta Sans** (400 a 800), `font-sans`. Números e códigos: **JetBrains Mono** (`font-mono`).
- Peso: títulos e rótulos em `font-extrabold`/`font-black`; botões em `font-bold`/`font-black`; corpo em `font-medium`/`font-semibold`.
- Tamanhos: o app é compacto. Texto corrente `text-xs` (12 px); rótulos e legendas `text-[10px]`/`text-[11px]`; títulos de bloco `text-sm`/`text-lg`; título de tela `text-xl`/`text-2xl`.
- Rótulos de seção e de campo: `uppercase tracking-wider font-black text-[10px]` (cor `text-slate-500`).
- Logo: `KedGoLogo` (`src/components/KedGoLogo.tsx`): "Ked" em azul e "Go!" em terracota, itálico.

### Espaçamento, bordas e sombras

- Espaços: base de 4 px do Tailwind. Padrões: `p-4`/`p-5`/`p-6` em cartões, `gap-2`/`gap-3` entre itens, `space-y-4`/`space-y-6` entre blocos, `px-3 py-2` em botões pequenos.
- Cantos: `rounded-xl` (botões, campos, chips), `rounded-2xl` (botões grandes, blocos), `rounded-3xl` (cartões e modais), `rounded-full` (selos e avatares).
- Sombras: `shadow-xs`/`shadow-sm` em cartões e botões; `shadow-md` no cabeçalho; `shadow-2xl` em modais.

## Componentes

### Botões

| Tipo | Classes de referência |
| --- | --- |
| Primário no app | `bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold px-3 py-2 shadow-xs cursor-pointer transition-all` |
| Primário largo | `w-full bg-indigo-600 text-white font-black text-xs py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2` |
| Chamada de destaque (promoção, compra) | `bg-[#D95D39] hover:bg-[#c4512f] text-white font-black rounded-2xl py-3.5 text-sm` |
| Secundário | `bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold` |
| Texto / terciário | só texto `text-xs font-bold text-slate-500 hover:text-slate-700` |
| Perigo | `bg-rose-600 hover:bg-rose-700 text-white rounded-md text-[10px] font-bold` (confirmação de exclusão) |
| Escuro | `bg-slate-900 text-white rounded-xl font-bold` (ex.: "Importar Documento") |
| Entrada do Viajante Vinculado | `bg-gradient-to-r from-indigo-600 to-pink-600 text-white font-black text-xs py-3.5 rounded-2xl shadow-md` |
| Continuar com Google | contorno: `border border-slate-200 bg-white` com logo e texto escuro |

Regras: sempre `cursor-pointer` e `transition`; ícone de 16 px (`w-4 h-4`) antes do texto; desabilitado com `disabled:opacity-50`; carregando troca o ícone por um `border-2 border-t-transparent rounded-full animate-spin`.

### Filtros (chips)

Botões `px-3.5 py-1.5 rounded-xl text-xs font-bold border`. Ativo: `bg-indigo-600 text-white`. Inativo: `bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600`. Ficam numa linha `flex flex-wrap gap-2` ao lado da busca.

### Campos

- Busca: `w-full text-xs pl-9 pr-4 py-2 border border-slate-200 bg-slate-50/50 rounded-xl focus:outline-hidden focus:border-indigo-400 focus:bg-white`, com ícone de lupa à esquerda (`text-slate-400 w-4 h-4`).
- Formulários: rótulo em caixa alta pequeno acima do campo; campo `rounded-xl border border-slate-200 text-xs`. Em telas de entrada os campos são maiores (`py-3`) e o rótulo vem em `uppercase`.
- Erro de campo/ação: bloco `bg-rose-50 text-rose-700 rounded-xl p-4` com ícone `AlertCircle`.

### Cartões

`bg-white rounded-3xl border border-slate-100 shadow-xs p-5 md:p-6`. Título do cartão: ícone colorido + `h2 text-xl font-extrabold text-slate-800`; subtítulo `text-xs text-slate-500`. Cartões internos (listas): `rounded-2xl border border-slate-200 p-4`.

### Selos e avisos

- Selo: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider` com fundo suave da cor (`bg-emerald-50 text-emerald-700`, `bg-rose-50 text-rose-700`, `bg-indigo-50 text-indigo-700`). Selo de destaque da marca: fundo `#D95D39` com texto branco.
- Faixas de aviso no topo da tela: teste expirado (`from-rose-600 via-rose-700 to-amber-600`, texto branco), modo offline (`bg-amber-500 text-amber-950`), instalar o app (`PWAInstallBanner`).

### Modais

Fundo `fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4`; caixa `bg-white rounded-3xl shadow-2xl` com `max-w-md` (formulários) ou `max-w-4xl` (painéis). Botão de fechar `X` no canto superior direito. Visualizador de arquivo: tela cheia (`z-[100]`) com barra branca em cima: "Voltar ao chat" à esquerda e "Baixar" à direita.

## Layout

- **Cabeçalho** (`Header.tsx`): fixo no topo (`sticky top-0 z-40`), fundo azul `#1E3A5F`, borda `#162B48`, texto branco, `shadow-md`. Esquerda: logo + seletor de viagem; direita: notificações, tema, menu da conta (avatar com a inicial, bolinha verde = online).
- **Navegação:** no computador, abas em linha (`rounded-xl`, ativa `bg-indigo-600 text-white`); no celular, barra fixa na parte de baixo com ícone e rótulo de `text-[10px]` (Infos, Diário, Finanças, Cofre, Agenda, Chat, Config). Reserve `pb-32` no conteúdo para a barra não cobrir nada.
- **Conteúdo:** `max-w-7xl mx-auto`, com `p-3 sm:p-5 md:p-8` e `space-y-4 md:space-y-6`.
- **Telas de entrada:** cartão central `max-w-md rounded-3xl shadow-xl` (~446 px), sem cabeçalho, menu nem rodapé; topo em azul (degradê `#1E3A5F` → `#162B48` com brilho terracota) com logo em caixa clara arredondada e a frase "Seu Roteiro Personalizado Individual ou em Grupo, Sem Perrengue." em amarelo (`text-amber-200`), e o formulário em branco embaixo. Abas segmentadas **Organizador** / **Viajante Vinculado** (`flex p-2 bg-slate-50/50`): a ativa fica `bg-white text-indigo-700 shadow-sm`. Acima de tudo, a barra branca fixa "Instalar" do app (`PWAInstallBanner`, botão escuro).
- **Página da promoção** (`src/features/promo/PromoGate.tsx`): mesmo cartão e topo azul, selo terracota "Promoção por tempo limitado", título branco, cupom em amarelo; blocos de plano `rounded-2xl border border-slate-200` com preço de tabela riscado em cinza e preço final em terracota; lista com checks verdes; botão de chamada terracota e "Já tenho conta" em texto cinza.
- **Rodapé:** faixa escura discreta com "© 2026 KedGo!…" e o indicador verde "Sincronizado". Nada técnico para o usuário.
- **Responsivo:** pensar primeiro no celular (as colunas se empilham: no celular o formulário de uma tela pode ficar abaixo de outros blocos, então rolar até ele ao abrir). Pontos de quebra usados: `sm` 640, `md` 768, `lg` 1024.

## Comportamento e mensagens

- **Linguagem:** de negócio, em português, direta e acolhedora ("Seu roteiro ficou grande demais para ser salvo na nuvem. Remova algum documento pesado do Cofre e tente de novo."). Nunca termos técnicos como "cache", "payload" ou "413".
- **Estados:** hover escurece um tom; foco do campo muda a borda para `indigo-400`; desabilitado `opacity-50`; carregando com ícone girando e texto de ação ("Salvando…"); vazio com ícone grande em `slate-400`, título curto e uma frase convidando a agir.
- **Confirmações destrutivas:** pedir confirmação em linha (botão vermelho "Confirmar") antes de excluir.
- **Avisos rápidos:** hoje usam `alert()` do navegador em vários pontos (limite de arquivo, salvamento); em tela nova prefira um aviso dentro da própria página (bloco `rose-50`/`amber-50`).
- **Offline:** faixa âmbar no topo; ações que dependem de rede ficam pendentes e sincronizam ao voltar ("Reconectar & Sincronizar").
- **`data-testid`:** todo elemento interativo novo leva `data-testid` em `kebab-case` e entra no `.ai-agent/feature_map.md` (regra 14 do `AGENTS.md`).
