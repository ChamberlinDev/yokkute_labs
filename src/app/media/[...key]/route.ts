import { getFile } from "@/lib/storage";

/**
 * Sert les fichiers du bucket public MinIO (logos, photos, visuels).
 * MinIO reste sur le réseau interne ; seul ce point d'accès est exposé.
 */
export async function GET(_request: Request, { params }: RouteContext<"/media/[...key]">) {
  const { key: parts } = await params;
  const key = parts.join("/");
  if (!/^[\w\-/.]+$/.test(key) || key.includes("..")) return new Response("Not found", { status: 404 });

  try {
    const object = await getFile("public", key);
    if (!object.Body) return new Response("Not found", { status: 404 });
    return new Response(object.Body.transformToWebStream(), {
      headers: {
        "Content-Type": object.ContentType ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        ...(object.ContentLength ? { "Content-Length": String(object.ContentLength) } : {}),
        "X-Content-Type-Options": "nosniff",
        // Empêche l'exécution de scripts éventuels dans un SVG ouvert directement.
        "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
