/**
 * E2E dos cupons por plano. Roda contra o servidor local + Postgres de teste.
 *   docker compose --env-file .env.test -f docker-compose.test.yml up -d
 *   npx tsx --env-file=.env.test server.ts          (outro terminal)
 *   npx tsx --env-file=.env.test scripts/e2e-cupons.ts
 * Recusa rodar se DATABASE_URL não apontar para localhost.
 */
import pg from "pg";
import bcrypt from "bcryptjs";

const BASE = process.env.E2E_BASE_URL || "http://localhost:3000";
const dbUrl = process.env.DATABASE_URL || "";
if (!/@(localhost|127\.0\.0\.1)(:|\/)/.test(dbUrl)) {
  console.error("Abortado: DATABASE_URL não é local.");
  process.exit(2);
}

const results: { name: string; ok: boolean; detail: string }[] = [];
const check = (name: string, ok: boolean, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASSOU" : "FALHOU"} - ${name}${detail ? " :: " + detail : ""}`);
};

async function api(method: string, path: string, token?: string, body?: unknown) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json: any = null;
  try { json = await res.json(); } catch {}
  return { status: res.status, json };
}

async function main() {
  const suffix = Date.now().toString(36);
  const email = `superadmin-${suffix}@teste.local`;
  const password = "Senha-Teste-123";
  const pool = new pg.Pool({ connectionString: dbUrl, ssl: false });

  // 1. Superadmin de teste (inserido direto no banco local, login real pela API)
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO users (email, password_hash, name, role, is_verified) VALUES ($1,$2,$3,'superadmin',true)`,
    [email, hash, "Super Admin Teste"],
  );
  const login = await api("POST", "/api/auth/login", undefined, { email, password });
  const token = login.json?.token as string;
  check("login do superadmin de teste", login.status === 200 && !!token, `status ${login.status}`);
  if (!token) throw new Error("sem token");

  const annualCode = `E2EANUAL${suffix}`.toUpperCase();
  const openCode = `E2EABERTO${suffix}`.toUpperCase();

  // 2. Cupom restrito a annual
  const created = await api("POST", "/api/admin/coupons", token, { code: annualCode, discountCents: 1500, allowedPlans: ["annual"] });
  const id = created.json?.coupon?.id;
  check("criar cupom restrito a annual", created.status === 200 && created.json?.coupon?.allowedPlans === "annual", `status ${created.status}, allowedPlans=${created.json?.coupon?.allowedPlans}`);

  // 3. validate
  const val = await api("GET", `/api/referral/validate/${annualCode}`);
  check("validate retorna allowedPlans [annual]", val.json?.valid === true && JSON.stringify(val.json?.allowedPlans) === '["annual"]', JSON.stringify(val.json));

  // 4. checkout: pass deve ser recusado
  const pass = await api("POST", "/api/stripe/create-checkout-session", token, { plan: "pass", discountCode: annualCode });
  check("checkout plan=pass com cupom annual -> 400 'válido apenas para'", pass.status === 400 && /válido apenas para/.test(pass.json?.error || ""), `status ${pass.status}: ${pass.json?.error}`);

  // 5. checkout: annual passa da validação (Stripe pode falhar por chave fictícia)
  const ann = await api("POST", "/api/stripe/create-checkout-session", token, { plan: "annual", discountCode: annualCode });
  const blockedByCoupon = ann.status === 400 && /válido apenas para/.test(ann.json?.error || "");
  check("checkout plan=annual passa da validação de cupom", !blockedByCoupon, `status ${ann.status}${ann.json?.error ? " (" + String(ann.json.error).slice(0, 120) + ")" : ""}${ann.json?.url ? " url gerada" : ""} [falha do Stripe com chave fictícia é esperada]`);

  // 6. PATCH plans vazio libera para todos
  const patch = await api("PATCH", `/api/admin/coupons/${id}/plans`, token, { allowedPlans: [] });
  check("PATCH plans [] libera para todos", patch.status === 200 && (patch.json?.coupon?.allowedPlans ?? null) === null, `allowedPlans=${JSON.stringify(patch.json?.coupon?.allowedPlans)}`);
  const passAfter = await api("POST", "/api/stripe/create-checkout-session", token, { plan: "pass", discountCode: annualCode });
  check("após liberar, plan=pass não é mais barrado pelo cupom", !(passAfter.status === 400 && /válido apenas para/.test(passAfter.json?.error || "")), `status ${passAfter.status}`);

  // 7. toggle pausa e reativa
  const t1 = await api("PUT", `/api/admin/coupons/${id}/toggle`, token);
  const v1 = await api("GET", `/api/referral/validate/${annualCode}`);
  check("toggle pausa o cupom", t1.status === 200 && t1.json?.coupon?.isActive === false && v1.json?.valid === false, `isActive=${t1.json?.coupon?.isActive}, validate.valid=${v1.json?.valid}`);
  const t2 = await api("PUT", `/api/admin/coupons/${id}/toggle`, token);
  const v2 = await api("GET", `/api/referral/validate/${annualCode}`);
  check("toggle reativa o cupom", t2.status === 200 && t2.json?.coupon?.isActive === true && v2.json?.valid === true, `isActive=${t2.json?.coupon?.isActive}, validate.valid=${v2.json?.valid}`);

  // 8. cupom sem restrição vale para os três planos
  const open = await api("POST", "/api/admin/coupons", token, { code: openCode, discountCents: 1000 });
  check("criar cupom sem restrição", open.status === 200 && (open.json?.coupon?.allowedPlans ?? null) === null, `allowedPlans=${JSON.stringify(open.json?.coupon?.allowedPlans)}`);
  for (const plan of ["pass", "annual", "founders_lifetime"]) {
    const r = await api("POST", "/api/stripe/create-checkout-session", token, { plan, discountCode: openCode });
    check(`cupom sem restrição aceito em plan=${plan}`, !(r.status === 400 && /válido apenas para/.test(r.json?.error || "")), `status ${r.status}${r.json?.error ? " (" + String(r.json.error).slice(0, 80) + ")" : ""}`);
  }

  // limpeza dos dados criados
  await pool.query(`DELETE FROM promo_coupons WHERE code = ANY($1)`, [[annualCode, openCode]]);
  await pool.query(`DELETE FROM users WHERE email = $1`, [email]);
  await pool.end();

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passaram`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error("Erro no e2e:", e.message); process.exit(1); });
