import { PLAN_BASE_PRICES, PLAN_OPTIONS, isPlanEligible, priceAfterCoupon, type PlanId } from "../../shared/plans";

const CODE_PARAMS = ["ref", "refCode", "cupom", "coupon", "promo"] as const;

/** Código de cupom que veio no link (`?ref=`, `?cupom=`… ou `/ref/<código>`), em maiúsculas. */
export function readPromoCode(search: string, pathname: string): string | null {
  const params = new URLSearchParams(search);
  let code: string | null = null;
  for (const name of CODE_PARAMS) {
    const value = params.get(name);
    if (value && value.trim()) {
      code = value;
      break;
    }
  }
  if (!code) {
    const parts = pathname.split("/");
    if (parts.length >= 3 && parts[1].toLowerCase() === "ref" && parts[2].trim()) code = parts[2];
  }
  const clean = (code ?? "").trim().toUpperCase();
  return clean.length >= 3 ? clean : null;
}

export interface PromoPlanOffer {
  id: PlanId;
  label: string;
  originalPrice: number;
  finalPrice: number;
}

export interface PromoOffer {
  code: string;
  plans: PromoPlanOffer[];
}

/** Planos em que o cupom vale, com o preço de tabela e o preço final (mesma conta do checkout). */
export function buildPromoOffer(code: string, discountCents: number, allowedPlans: readonly string[]): PromoOffer {
  const discount = discountCents / 100;
  const plans = PLAN_OPTIONS.filter((p) => isPlanEligible(allowedPlans, p.id)).map((p) => ({
    id: p.id,
    label: p.label,
    originalPrice: PLAN_BASE_PRICES[p.id],
    finalPrice: priceAfterCoupon(PLAN_BASE_PRICES[p.id], discount, true),
  }));
  return { code, plans };
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export interface PromoValidationResponse {
  valid?: boolean;
  isPromo?: boolean;
  discountCents?: number;
  allowedPlans?: string[];
}

/** Só cupom promocional ativo vira página de promoção; código de indicação pessoal, não. */
export function offerFromValidation(code: string, data: PromoValidationResponse | null): PromoOffer | null {
  if (!data || !data.valid || !data.isPromo) return null;
  if (typeof data.discountCents !== "number" || data.discountCents <= 0) return null;
  const offer = buildPromoOffer(code, data.discountCents, Array.isArray(data.allowedPlans) ? data.allowedPlans : []);
  return offer.plans.length > 0 ? offer : null;
}
