import { test } from "node:test";
import assert from "node:assert/strict";
import { isSuperAdminUser } from "./roles.js";

test("isSuperAdminUser: cargo superadmin basta, mesmo sem ser a conta principal", () => {
  assert.equal(isSuperAdminUser({ id: 7, email: "outra@pessoa.com", role: "superadmin" }), true);
});

test("isSuperAdminUser: conta principal por id ou e-mail", () => {
  assert.equal(isSuperAdminUser({ id: 1 }), true);
  assert.equal(isSuperAdminUser({ email: " THEOKED25@gmail.com " }), true);
});

test("isSuperAdminUser: usuário comum, admin de viagem e ausência de usuário não passam", () => {
  assert.equal(isSuperAdminUser({ id: 7, email: "a@b.com", role: "user" }), false);
  assert.equal(isSuperAdminUser({ id: 7, role: "admin" }), false);
  assert.equal(isSuperAdminUser(null), false);
  assert.equal(isSuperAdminUser(undefined), false);
});
