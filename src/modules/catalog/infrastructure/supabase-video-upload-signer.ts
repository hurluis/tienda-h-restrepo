import { err, ok, type Result } from "@/shared/kernel";

import type { VideoUploadSigner, VideoUploadSignerError } from "../application/ports";

/*
 * Subida firmada a Supabase Storage (ADR-0023), solo con `fetch`: la tienda no usa supabase-js. El servidor
 * pide con la clave de servicio una URL de subida para UN objeto nuevo y el navegador sube el archivo directo
 * a Storage con ella: el archivo no pasa por Vercel (el cuerpo de una petición se limita a ~4,5 MB). La URL
 * firmada sirve para ese único objeto, no permite reemplazarlo (sin `x-upsert`) y vence a las 2 horas.
 */

export interface SupabaseStorageConfig {
  /** `https://<proyecto>.supabase.co`, sin barra final. */
  readonly origin: string;
  /** Bucket público donde caen los videos. */
  readonly bucket: string;
  /** Clave de servicio de Supabase. SECRETA: solo viaja en los encabezados de esta petición. */
  readonly serviceRoleKey: string;
}

const TIMEOUT_MS = 10_000;

// El nombre lo genera el servidor (uuid y extensión); se vuelve a comprobar para que ningún nombre con
// barras, puntos dobles o consulta pueda cambiar la ruta que se firma.
const OBJECT_NAME = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}\.(?:mp4|webm)$/;
const TOKEN = /^[A-Za-z0-9._-]{16,4096}$/;

const failed = (detail: string): Result<never, VideoUploadSignerError> =>
  err({ code: "video_upload.signing_failed", detail });

/** El token de la subida, que Storage entrega suelto (`token`) o dentro de la URL relativa (`url`). */
function tokenOf(body: unknown): string | null {
  if (typeof body !== "object" || body === null) return null;
  const { token, url } = body as { readonly token?: unknown; readonly url?: unknown };
  if (typeof token === "string") return TOKEN.test(token) ? token : null;
  if (typeof url !== "string" || !URL.canParse(url, "https://storage.invalid")) return null;
  const fromUrl = new URL(url, "https://storage.invalid").searchParams.get("token");
  return fromUrl !== null && TOKEN.test(fromUrl) ? fromUrl : null;
}

export function createSupabaseVideoUploadSigner(
  config: SupabaseStorageConfig,
  fetchImplementation: typeof fetch = fetch,
): VideoUploadSigner {
  const api = `${config.origin}/storage/v1`;
  // La clave heredada (service_role) es un JWT y va también como portadora; la nueva (sb_secret_…) no es un
  // JWT y solo va en `apikey`: la pasarela de Supabase la traduce.
  const headers: Record<string, string> = {
    apikey: config.serviceRoleKey,
    "Content-Type": "application/json",
  };
  if (config.serviceRoleKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${config.serviceRoleKey}`;
  }

  return {
    async createUpload(objectName) {
      if (!OBJECT_NAME.test(objectName)) return failed("invalid_object_name");
      const path = `${config.bucket}/${objectName}`;
      let response: Response;
      try {
        response = await fetchImplementation(`${api}/object/upload/sign/${path}`, {
          method: "POST",
          headers,
          body: "{}",
          signal: AbortSignal.timeout(TIMEOUT_MS),
          // Sin seguir redirecciones: en Node, `fetch` conserva `apikey` al saltar a otro origen. Una
          // redirección es un error de red (`storage_unreachable`), nunca una segunda petición con la clave.
          redirect: "error",
        });
      } catch {
        // El error de red no se conserva: su mensaje puede nombrar la URL y no aporta nada más.
        return failed("storage_unreachable");
      }
      if (!response.ok) return failed(`storage_http_${response.status}`);
      const token = tokenOf(await response.json().catch(() => null));
      if (token === null) return failed("storage_bad_response");
      // La URL se arma aquí con el origen y la ruta propios: de la respuesta solo se toma el token.
      return ok({
        uploadUrl: `${api}/object/upload/sign/${path}?token=${encodeURIComponent(token)}`,
        publicUrl: `${api}/object/public/${path}`,
      });
    },
  };
}
