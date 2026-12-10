/** Conta principal do produto (mesma regra do servidor em src/routes/admin.ts). */
const MAIN_ADMIN_EMAIL = "theoked25@gmail.com";
const MAIN_ADMIN_ID = 1;

export interface RoleCheckUser {
  id?: number;
  email?: string;
  role?: string;
}

/**
 * Quem vê o painel Super Admin: cargo "superadmin", a conta principal (id 1)
 * ou o e-mail principal. Espelha `isSuperAdmin` do servidor.
 */
export function isSuperAdminUser(user?: RoleCheckUser | null): boolean {
  if (!user) return false;
  const email = (user.email || "").toLowerCase().trim();
  return user.role === "superadmin" || user.id === MAIN_ADMIN_ID || email === MAIN_ADMIN_EMAIL;
}
