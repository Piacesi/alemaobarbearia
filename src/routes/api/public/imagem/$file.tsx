import { createFileRoute } from "@tanstack/react-router";

import { IMAGE_NAME, loadSiteImage } from "@/lib/site.server";

// Serves the pictures the owner uploads in the panel. They are public site images; the name is a
// random id, and anything that is not one of those names is refused before storage is touched.
export const Route = createFileRoute("/api/public/imagem/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!IMAGE_NAME.test(params.file)) return new Response("Not found", { status: 404 });
        const image = await loadSiteImage(params.file);
        if (!image) return new Response("Not found", { status: 404 });
        return new Response(image, {
          headers: {
            "Content-Type": image.type || "application/octet-stream",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
