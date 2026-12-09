// Planos/produtos vendáveis. Para criar um novo produto elegível a cupons,
// basta adicionar uma entrada aqui (e tratá-lo no checkout).
export const PLAN_OPTIONS = [
  { id: "pass", label: "Passe Viagem" },
  { id: "annual", label: "Pro Anual" },
  { id: "founders_lifetime", label: "Founders Pass" },
] as const;

export type PlanId = (typeof PLAN_OPTIONS)[number]["id"];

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
