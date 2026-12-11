import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

import {
  getSignedInAdmin,
  requireAdmin,
  signIn,
  signOut,
  updatePassword,
  updateUsername,
} from "./admin-auth.server";
import { MIN_PASSWORD_LENGTH } from "./password";
import { readSiteContent, storeSiteImage, writeSiteContent } from "./site.server";
import { siteContentSchema, tidySiteContent } from "./site-content";

export const getSiteContent = createServerFn({ method: "GET" }).handler(async () => readSiteContent());

export const getAdminPanel = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "no-store");
  const account = await getSignedInAdmin();
  if (!account) return { signedIn: false as const };
  return {
    signedIn: true as const,
    username: account.username,
    passwordChanged: account.password_changed,
    content: await readSiteContent(),
  };
});

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ username: z.string().max(80), password: z.string().max(200) }).parse(data),
  )
  .handler(async ({ data }) => ({ ok: await signIn(data.username, data.password) }));

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  await signOut();
  return { ok: true };
});

export const saveSiteContent = createServerFn({ method: "POST" })
  .inputValidator((data) => siteContentSchema.parse(data))
  .handler(async ({ data }) => {
    await requireAdmin();
    const content = tidySiteContent(data);
    await writeSiteContent(content);
    return { ok: true, content };
  });

export const changeAdminUsername = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        currentPassword: z.string().max(200),
        username: z
          .string()
          .trim()
          .min(3, "O usuário precisa ter pelo menos 3 letras.")
          .max(40, "O usuário pode ter até 40 letras."),
      })
      .parse(data),
  )
  .handler(async ({ data }) => updateUsername(data.currentPassword, data.username));

export const changeAdminPassword = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        currentPassword: z.string().max(200),
        newPassword: z
          .string()
          .min(MIN_PASSWORD_LENGTH, `A nova senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`)
          .max(200),
      })
      .parse(data),
  )
  .handler(async ({ data }) => updatePassword(data.currentPassword, data.newPassword));

export const uploadSiteImage = createServerFn({ method: "POST" })
  .inputValidator((data) => {
    if (!(data instanceof FormData)) throw new Error("Arquivo inválido.");
    const file = data.get("file");
    if (!(file instanceof File)) throw new Error("Arquivo inválido.");
    return { file };
  })
  .handler(async ({ data }) => {
    await requireAdmin();
    return storeSiteImage(data.file);
  });
