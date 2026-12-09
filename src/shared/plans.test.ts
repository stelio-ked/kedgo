import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAllowedPlans, serializeAllowedPlans, isCouponValidForPlan } from "./plans.js";

test("cupom sem restrição vale para todos os planos", () => {
  for (const p of ["pass", "annual", "founders_lifetime"]) {
    assert.equal(isCouponValidForPlan(null, p), true);
    assert.equal(isCouponValidForPlan("", p), true);
  }
});

test("KED1212 restrito ao annual", () => {
  assert.equal(isCouponValidForPlan("annual", "annual"), true);
  assert.equal(isCouponValidForPlan("annual", "pass"), false);
  assert.equal(isCouponValidForPlan("annual", "founders_lifetime"), false);
});

test("múltiplos planos", () => {
  assert.equal(isCouponValidForPlan("annual,pass", "pass"), true);
  assert.equal(isCouponValidForPlan("annual,pass", "founders_lifetime"), false);
});

test("serialize: vazio, todos ou inválido viram null (= todos)", () => {
  assert.equal(serializeAllowedPlans([]), null);
  assert.equal(serializeAllowedPlans(["pass", "annual", "founders_lifetime"]), null);
  assert.equal(serializeAllowedPlans(["xxx"]), null);
  assert.equal(serializeAllowedPlans("annual"), null);
  assert.equal(serializeAllowedPlans(["annual", "annual"]), "annual");
});

test("parse ignora lixo", () => {
  assert.deepEqual(parseAllowedPlans("annual, foo ,pass"), ["annual", "pass"]);
});
