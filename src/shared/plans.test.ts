import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseAllowedPlans,
  serializeAllowedPlans,
  isCouponValidForPlan,
  isPlanEligible,
  priceAfterCoupon,
} from "./plans.js";

test("isPlanEligible: lista vazia vale para todos; senão só os listados", () => {
  assert.equal(isPlanEligible([], "pass"), true);
  assert.equal(isPlanEligible(["annual"], "annual"), true);
  assert.equal(isPlanEligible(["annual"], "pass"), false);
});

test("priceAfterCoupon: cupom que não vale para o plano não muda o preço", () => {
  assert.equal(priceAfterCoupon(29.9, 67.78, false), 29.9);
  assert.equal(priceAfterCoupon(149.9, 67.78, false), 149.9);
});

test("priceAfterCoupon: desconto normal e piso de R$ 10 (nunca negativo)", () => {
  assert.equal(priceAfterCoupon(79.9, 67.78, true), 12.12);
  assert.equal(priceAfterCoupon(29.9, 67.78, true), 10);
  assert.equal(priceAfterCoupon(29.9, 10, true), 19.9);
});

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
