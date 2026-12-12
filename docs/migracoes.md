# Migrações do banco

O schema do banco vive em `src/db/schema.ts` (Drizzle). As migrações ficam em `drizzle/` e **nunca** são editadas depois de criadas: mudou o schema, gera-se uma nova.

## Estado atual

- `0000_serious_scarlet_spider.sql`: tabelas da primeira fase.
- `0001_baseline.sql`: tudo o que o schema passou a ter depois (7 tabelas e as colunas novas). Com as duas migrações, um banco vazio fica igual ao `schema.ts`: 25 tabelas e 239 colunas (conferido em Postgres local).
- `0001_add_destinations_ratings.sql`: arquivo antigo, feito à mão e **fora do histórico** (não está em `meta/_journal.json`, então o Drizzle o ignora). Não apague: a coluna que ele cria já está na `0001_baseline.sql`.
- O `server.ts` ainda aplica `ALTER TABLE`/`CREATE TABLE ... IF NOT EXISTS` no boot. Tudo o que entra nele precisa estar no `schema.ts`, e vice-versa.

## Banco novo (teste, homologação, outro ambiente)

```
npx drizzle-kit migrate
```

Com `DATABASE_URL` apontando para o banco **vazio** do ambiente. Nunca contra o banco de produção sem ler a seção seguinte.

## Banco que já existe (produção)

A produção já tem essas tabelas e colunas (criadas aos poucos pelo boot). Rodar a `0001_baseline.sql` nela falharia com "já existe". Por isso o histórico precisa ser **marcado como aplicado**, uma única vez, sem executar a migração:

```sql
CREATE SCHEMA IF NOT EXISTS drizzle;
CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint);
INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES
  ('129870ee637f927aaafcb8d2052e39045ab7e995d688f25d225aa6669b6aac5b', 1782613583533),
  ('8654b98aa212e601a0bfa3d1da228a4553a4e8e42408587b9e5b4d0cadca0f2d', 1797107065435);
```

`created_at` é o campo `when` do `meta/_journal.json`, e o `hash` é o SHA-256 do arquivo de cada migração. O Drizzle decide só pelo `created_at`: aplica as migrações com data maior que a última registrada, então daqui para frente `drizzle-kit migrate` aplica apenas as migrações novas. (O `hash` é só registro e muda se as quebras de linha do arquivo mudarem, o que não afeta o funcionamento.)

Antes de marcar, confira se a produção não tem diferenças em relação ao schema (coluna que falta, por exemplo). Em caso de dúvida, compare com um `pg_dump --schema-only` (sem dados) ou com as consultas de `information_schema`. Esse passo é manual e só quem tem acesso ao banco de produção deve fazer.

## Como criar uma migração nova

1. Altere `src/db/schema.ts` e, se a coluna precisar existir em bancos antigos, o `ALTER ... IF NOT EXISTS` do `server.ts`.
2. `npx drizzle-kit generate --name=<descricao>` (não precisa de banco).
3. Leia o SQL gerado, teste num banco vazio local (porta 5433, regra 20 do `AGENTS.md`) e só então abra o PR.
