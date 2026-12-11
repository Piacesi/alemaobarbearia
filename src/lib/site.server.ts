import { createClient } from "@supabase/supabase-js";

import type { Database, Json } from "@/integrations/supabase/types";

import { parseSiteContent, type SiteContent } from "./site-content";

const IMAGE_BUCKET = "site-images";
const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
};
export const IMAGE_NAME = /^[0-9a-f-]{36}\.(png|jpg|webp|avif)$/;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Public read through the publishable key; the table allows anyone to read it.
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export async function readSiteContent(): Promise<SiteContent> {
  const { data, error } = await publicClient()
    .from("site_content")
    .select("content")
    .eq("id", 1)
    .maybeSingle();
  if (error) console.error("Could not read the site content", error);
  return parseSiteContent(data?.content);
}

/** Caller must have verified the owner's session. */
export async function writeSiteContent(content: SiteContent) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("site_content")
    .update({ content: content as unknown as NonNullable<Json>, updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) {
    console.error("Could not save the site content", error);
    throw new Error("Não foi possível salvar. Tente de novo.");
  }
}

/** Caller must have verified the owner's session. Returns the path the site serves the image from. */
export async function storeSiteImage(
  file: File,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const extension = IMAGE_TYPES[file.type];
  if (!extension) return { ok: false, error: "Use uma imagem PNG, JPG ou WebP." };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: "A imagem precisa ter até 5 MB." };
  const name = `${crypto.randomUUID()}.${extension}`;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.storage
    .from(IMAGE_BUCKET)
    .upload(name, await file.arrayBuffer(), { contentType: file.type });
  if (error) {
    console.error("Could not store the image", error);
    return { ok: false, error: "Não foi possível enviar a imagem. Tente de novo." };
  }
  return { ok: true, url: `/api/public/imagem/${name}` };
}

export async function loadSiteImage(name: string): Promise<Blob | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage.from(IMAGE_BUCKET).download(name);
  if (error || !data) return null;
  return data;
}
