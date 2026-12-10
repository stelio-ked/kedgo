/** Planos que uma sessão de pagamento da Stripe pode ativar. */
export const ACTIVATABLE_PLANS = ["pass", "annual", "founders_lifetime", "pro_lifetime"] as const;
export type ActivatablePlan = (typeof ACTIVATABLE_PLANS)[number];

/** Janela em que uma sessão paga ainda pode ativar um plano (a Stripe reenvia webhooks por até 3 dias). */
export const SESSION_ACTIVATION_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

export function parseActivatablePlan(value: unknown): ActivatablePlan | null {
  return typeof value === "string" && (ACTIVATABLE_PLANS as readonly string[]).includes(value)
    ? (value as ActivatablePlan)
    : null;
}

/** `createdSeconds` é o campo `created` da sessão da Stripe (segundos desde 1970). */
export function isSessionFresh(createdSeconds: number, nowMs: number = Date.now()): boolean {
  if (!Number.isFinite(createdSeconds) || createdSeconds <= 0) return false;
  const age = nowMs - createdSeconds * 1000;
  return age >= 0 && age <= SESSION_ACTIVATION_WINDOW_MS;
}

/** Só uma sessão marcada como paga, de quem está logado, pode ser conferida pelo app. */
export function sessionBelongsToUser(metadataUserId: unknown, userId: number | undefined): boolean {
  return userId !== undefined && Number(metadataUserId) === userId;
}
