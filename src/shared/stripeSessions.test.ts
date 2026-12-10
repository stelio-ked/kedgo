import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseActivatablePlan,
  isSessionFresh,
  sessionBelongsToUser,
  SESSION_ACTIVATION_WINDOW_MS,
} from "./stripeSessions.js";

test("parseActivatablePlan: aceita só planos conhecidos", () => {
  assert.equal(parseActivatablePlan("annual"), "annual");
  assert.equal(parseActivatablePlan("pass"), "pass");
  assert.equal(parseActivatablePlan("admin"), null);
  assert.equal(parseActivatablePlan(undefined), null);
  assert.equal(parseActivatablePlan(42), null);
});

test("isSessionFresh: dentro da janela vale; antiga, futura e inválida não", () => {
  const now = Date.UTC(2026, 11, 10, 12, 0, 0);
  const sec = (ms: number) => Math.floor(ms / 1000);
  assert.equal(isSessionFresh(sec(now - 60_000), now), true);
  assert.equal(isSessionFresh(sec(now - SESSION_ACTIVATION_WINDOW_MS + 60_000), now), true);
  assert.equal(isSessionFresh(sec(now - SESSION_ACTIVATION_WINDOW_MS - 60_000), now), false);
  assert.equal(isSessionFresh(sec(now + 3_600_000), now), false);
  assert.equal(isSessionFresh(0, now), false);
  assert.equal(isSessionFresh(Number.NaN, now), false);
});

test("sessionBelongsToUser: só o dono da sessão", () => {
  assert.equal(sessionBelongsToUser("5", 5), true);
  assert.equal(sessionBelongsToUser(5, 5), true);
  assert.equal(sessionBelongsToUser("5", 6), false);
  assert.equal(sessionBelongsToUser(undefined, 6), false);
  assert.equal(sessionBelongsToUser("5", undefined), false);
});
