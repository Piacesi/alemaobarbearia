<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All editable site copy lives in one document (`site_content.content`), shaped by the zod schema in `src/lib/site-content.ts`; add a field there with a default and a control in `src/routes/admin.tsx` instead of hard-coding copy. Why: the owner must be able to edit everything.
- The owner signs in with a username and password stored in `admin_account` (PBKDF2 hash, `src/lib/password.ts`) and an encrypted cookie session (`src/lib/admin-auth.server.ts`); no Supabase Auth or Lovable Auth. Why: the user asked for a username/password the owner can change.
- Every write goes through a server function that calls `requireAdmin()` first and then uses the service-role client; the browser never writes to the database. Why: `admin_account` and writes have no RLS path for visitors.
- Uploaded images go to the private `site-images` bucket and are served by `/api/public/imagem/$file`. Why: public buckets are blocked in this workspace.
- `src/components/ui/elias-author-hero.tsx` is a pasted third-party block with its own embedded CSS and `ea-` tokens; keep edits there minimal. Why: it was integrated as given.
