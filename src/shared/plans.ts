// Planos/produtos vendáveis. Para criar um novo produto elegível a cupons,
// basta adicionar uma entrada aqui (e tratá-lo no checkout).
export const PLAN_OPTIONS = [
  { id: "pass", label: "Passe Viagem" },
  { id: "annual", label: "Pro Anual" },
  { id: "founders_lifetime", label: "Founders Pass" },
] as const;

export type PlanId = (typeof PLAN_OPTIONS)[number]["id"];

// Preço de tabela de cada plano, em reais (o servidor cobra os mesmos valores em centavos).
export const PLAN_BASE_PRICES: Record<PlanId, number> = {
  pass: 29.9,
  annual: 79.9,
  founders_lifetime: 149.9,
};

const VALID_IDS = new Set<string>(PLAN_OPTIONS.map((p) => p.id));

// allowed_plans é guardado como texto separado por vírgula. Vazio/null = vale para todos.
export function parseAllowedPlans(raw: string | null | undefined): PlanId[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is PlanId => VALID_IDS.has(s));
}

export function serializeAllowedPlans(plans: unknown): string | null {
  if (!Array.isArray(plans)) return null;
  const clean = [...new Set(plans.filter((p): p is string => typeof p === "string" && VALID_IDS.has(p)))];
  return clean.length > 0 && clean.length < PLAN_OPTIONS.length ? clean.join(",") : null;
}

export function isCouponValidForPlan(raw: string | null | undefined, plan: string): boolean {
  const list = parseAllowedPlans(raw);
  return list.length === 0 || list.includes(plan as PlanId);
}

// Versão para quem já tem a lista de planos (ex.: resposta da API). Lista vazia = vale para todos.
export function isPlanEligible(allowedPlans: readonly string[], plan: string): boolean {
  return allowedPlans.length === 0 || allowedPlans.includes(plan);
}

// Menor valor cobrado por qualquer plano (mesmo piso aplicado no servidor: R$ 10,00).
export const MIN_CHARGE_REAIS = 10;

// Preço exibido após o cupom. Se o cupom não vale para o plano, o preço não muda;
// se vale, nunca fica abaixo do piso de cobrança (evita preço negativo na tela).
export function priceAfterCoupon(basePrice: number, discount: number, eligible: boolean): number {
  if (!eligible) return basePrice;
  return Math.max(MIN_CHARGE_REAIS, Number((basePrice - discount).toFixed(2)));
}
