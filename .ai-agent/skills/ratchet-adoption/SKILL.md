---
name: ratchet-adoption
description: Adota as regras estritas do kit num projeto que já existe (ou num monorepo) sem quebrar o legado — as travas valem só para o código novo e vão sendo ampliadas. Use ao instalar o kit em projeto em andamento ou ao criar um módulo novo dentro de um sistema antigo.
argument-hint: "<caminhos do código novo, ex.: apps/web/src/features/projetos>"
---

# Catraca: estrito só no que é novo

Instalar regras estritas num legado faz centenas de erros aparecerem de uma vez e trava todo mundo. A catraca resolve: o código novo nasce com todas as travas, o legado só avança.

## Passos

1. **Linha de base.** Rode `node .ai-agent/helpers/verify.js --static` e guarde a contagem de erros do legado. Não corrija nada ainda.
2. **Defina o território novo.** Edite `.ai-agent/policy/strict-paths.json` e liste só os caminhos novos (ex.: `["apps/web/src/features/projetos/**", "apps/api/src/routes/projetos.ts"]`). Esse arquivo é uma guarda: mudar a lista é decisão humana.
3. **Aplique em cada camada**, usando os exemplos de `.ai-agent/templates/ratchet/`:
   - ESLint: `eslint.ratchet.config.example.js` (legado recomendado, caminhos novos `strictTypeChecked`);
   - tipos: `tsconfig.strict.example.json` e o script `typecheck:strict`;
   - grafo de imports: `depcruise.ratchet.example.cjs`.
4. **Monorepo.** Se os workspaces não forem detectados, crie `.ai-agent/policy/verify.json` a partir do `.example`.
5. **Prove que funciona:** introduza um `any` num arquivo novo (deve falhar) e o mesmo `any` num arquivo do legado (deve passar). Desfaça os dois.
6. **Amplie aos poucos.** Ao refatorar uma pasta do legado com `/strict-refactor`, acrescente o caminho a `strict-paths.json` no mesmo PR.

## Regras

- Nunca afrouxe o ESLint ou o `tsconfig` do código novo para fazer passar.
- A lista só cresce; remover um caminho exige aprovação humana e justificativa no PR.
- Relate a linha de base e o resultado final ao dev, em linguagem simples.
