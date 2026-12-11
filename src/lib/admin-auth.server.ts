import { useSession } from "@tanstack/react-start/server";

import { hashPassword, normalizeUsername, verifyPassword } from "./password";

type AdminSession = { admin?: boolean; version?: number };

// Built per call: env is injected per request. SameSite=None so the preview iframe keeps the cookie.
function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password) throw new Error("SESSION_SECRET is not set");
  return {
    password,
    name: "salao-admin",
    maxAge: 60 * 60 * 24 * 14,
    cookie: { httpOnly: true, secure: true, sameSite: "none" as const, path: "/" },
  };
}

async function readAccount() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("admin_account")
    .select("username, password_salt, password_hash, password_changed, session_version")
    .eq("id", 1)
    .single();
  if (error) {
    console.error("Could not read the admin account", error);
    throw new Error("Não foi possível acessar a conta agora. Tente de novo.");
  }
  return data;
}

/** The owner's account when the request carries a valid, current session; otherwise null. */
export async function getSignedInAdmin() {
  const session = await useSession<AdminSession>(sessionConfig());
  if (!session.data.admin) return null;
  const account = await readAccount();
  // Changing the password bumps the version, which signs out every other device.
  if (session.data.version !== account.session_version) return null;
  return account;
}

export async function requireAdmin() {
  const account = await getSignedInAdmin();
  if (!account) throw new Error("Sua sessão expirou. Entre de novo.");
  return account;
}

export async function signIn(username: string, password: string): Promise<boolean> {
  const account = await readAccount();
  const passwordOk = await verifyPassword(password, account.password_salt, account.password_hash);
  const usernameOk = normalizeUsername(username) === normalizeUsername(account.username);
  if (!passwordOk || !usernameOk) return false;
  const session = await useSession<AdminSession>(sessionConfig());
  await session.update({ admin: true, version: account.session_version });
  return true;
}

export async function signOut() {
  const session = await useSession<AdminSession>(sessionConfig());
  await session.clear();
}

type Result = { ok: true } | { ok: false; error: string };

export async function updateUsername(currentPassword: string, username: string): Promise<Result> {
  const account = await requireAdmin();
  if (!(await verifyPassword(currentPassword, account.password_salt, account.password_hash))) {
    return { ok: false, error: "A senha atual não confere." };
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("admin_account")
    .update({ username: username.normalize("NFC").trim(), updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) {
    console.error("Could not update the admin username", error);
    return { ok: false, error: "Não foi possível salvar. Tente de novo." };
  }
  return { ok: true };
}

export async function updatePassword(currentPassword: string, newPassword: string): Promise<Result> {
  const account = await requireAdmin();
  if (!(await verifyPassword(currentPassword, account.password_salt, account.password_hash))) {
    return { ok: false, error: "A senha atual não confere." };
  }
  const { salt, hash } = await hashPassword(newPassword);
  const version = account.session_version + 1;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("admin_account")
    .update({
      password_salt: salt,
      password_hash: hash,
      password_changed: true,
      session_version: version,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error) {
    console.error("Could not update the admin password", error);
    return { ok: false, error: "Não foi possível salvar. Tente de novo." };
  }
  const session = await useSession<AdminSession>(sessionConfig());
  await session.update({ admin: true, version });
  return { ok: true };
}
