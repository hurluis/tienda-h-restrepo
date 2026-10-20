import { findProductPhoto } from "@/server/photos";

/**
 * Fotos que sube el panel (ADR-0020, decisión 13). Son públicas e inmutables: una foto distinta tiene otro
 * id, así que el navegador y la CDN la guardan un año sin volver a preguntar. El tipo es el que validó el
 * servidor por la firma del archivo, y `nosniff` impide que el navegador lo interprete como otra cosa.
 */
export async function GET(_request: Request, { params }: RouteContext<"/fotos/[id]">) {
  const { id } = await params;
  const photo = await findProductPhoto(id);
  if (photo === null) {
    return new Response("Foto no encontrada", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff" },
    });
  }
  return new Response(photo.content, {
    headers: {
      "Content-Type": photo.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
