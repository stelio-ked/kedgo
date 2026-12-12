import { test } from "node:test";
import assert from "node:assert/strict";
import { readPromoCode, buildPromoOffer, offerFromValidation, formatBRL } from "./promo.logic";

test("readPromoCode: lê o código do link, em maiúsculas", () => {
  assert.equal(readPromoCode("?ref=ked1212", "/"), "KED1212");
  assert.equal(readPromoCode("?cupom=KED1212&utm=x", "/"), "KED1212");
  assert.equal(readPromoCode("", "/ref/ked1212"), "KED1212");
});

test("readPromoCode: sem código, vazio ou curto demais volta null", () => {
  assert.equal(readPromoCode("", "/"), null);
  assert.equal(readPromoCode("?ref=", "/"), null);
  assert.equal(readPromoCode("?ref=ab", "/"), null);
  assert.equal(readPromoCode("?outro=1", "/ref"), null);
});

test("buildPromoOffer: só os planos em que o cupom vale, com o preço do checkout", () => {
  const offer = buildPromoOffer("KED1212", 6778, ["annual"]);
  assert.equal(offer.plans.length, 1);
  assert.equal(offer.plans[0].id, "annual");
  assert.equal(offer.plans[0].originalPrice, 79.9);
  assert.equal(offer.plans[0].finalPrice, 12.12);
});

test("buildPromoOffer: lista vazia vale para todos e respeita o piso de R$ 10", () => {
  const offer = buildPromoOffer("TUDO", 100000, []);
  assert.deepEqual(offer.plans.map((p) => p.id), ["pass", "annual", "founders_lifetime"]);
  assert.ok(offer.plans.every((p) => p.finalPrice === 10));
});

test("offerFromValidation: só cupom promocional válido gera oferta", () => {
  assert.equal(offerFromValidation("X", null), null);
  assert.equal(offerFromValidation("X", { valid: false }), null);
  assert.equal(offerFromValidation("X", { valid: true, isPromo: false, discountCents: 1000 }), null);
  assert.equal(offerFromValidation("X", { valid: true, isPromo: true, discountCents: 0 }), null);
  const ok = offerFromValidation("KED1212", { valid: true, isPromo: true, discountCents: 6778, allowedPlans: ["annual"] });
  assert.equal(ok?.plans[0].finalPrice, 12.12);
});

test("formatBRL: formato em reais", () => {
  assert.match(formatBRL(12.12), /R\$\s?12,12/);
});
