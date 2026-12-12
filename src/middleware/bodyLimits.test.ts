import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import express from "express";
import jwt from "jsonwebtoken";
import { applyBodyParsers } from "./bodyLimits.js";
import { JWT_SECRET } from "./auth.js";

let server: Server;
let base = "";
const token = jwt.sign({ id: 1, email: "teste@exemplo.com" }, JWT_SECRET);

before(async () => {
  const app = express();
  applyBodyParsers(app);
  app.get("*", (_req, res) => res.json({ ok: true }));
  app.post("*", (req, res) => res.json({ ok: true, size: JSON.stringify(req.body ?? {}).length }));
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
  });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

const mb = (n: number) => JSON.stringify({ blob: "a".repeat(n * 1024 * 1024) });

async function post(path: string, body: string, withToken: boolean): Promise<number> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (withToken) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base}${path}`, { method: "POST", headers, body });
  return res.status;
}

test("rota comum: aceita até 1 MB e recusa mais que isso", async () => {
  assert.equal(await post("/api/auth/login", mb(0.5), false), 200);
  assert.equal(await post("/api/auth/login", mb(2), false), 413);
  assert.equal(await post("/api/feedbacks", mb(2), true), 413);
});

test("rotas de arquivo: aceitam até 15 MB com login e recusam mais", async () => {
  for (const path of ["/api/messages", "/api/chat", "/api/gemini/ocr-receipt", "/api/gemini/ocr-flight"]) {
    assert.equal(await post(path, mb(12), true), 200, path);
    assert.equal(await post(path, mb(16), true), 413, path);
  }
});

test("roteiro: aceita corpo grande com login", async () => {
  assert.equal(await post("/api/itineraries", mb(30), true), 200);
  assert.equal(await post("/api/itineraries", mb(52), true), 413);
});

test("sem login, rota de arquivo e de roteiro nem leem o corpo grande", async () => {
  assert.equal(await post("/api/chat", mb(12), false), 401);
  assert.equal(await post("/api/gemini/ocr-receipt", mb(12), false), 401);
  assert.equal(await post("/api/itineraries", mb(30), false), 401);
});

test("GET não exige o cabeçalho de login nesta camada (o stream do chat usa ?token=)", async () => {
  const res = await fetch(`${base}/api/chat/stream/1?token=x`);
  assert.equal(res.status, 200);
});
