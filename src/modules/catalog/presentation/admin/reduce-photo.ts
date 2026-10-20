import { PHOTO_MAX_BYTES } from "../../domain";

/*
 * Reducción de fotos en el navegador antes de subirlas (sección 4.2, ADR-0020): un cuadrado de
 * 1200 × 1200 px con fondo blanco, la foto entera centrada y codificada en WebP. Aquí está la parte que
 * se puede probar sin navegador; el dibujo en el lienzo lo hace el selector de fotos.
 */

export const PHOTO_EDGE = 1200;
/** Fondo de las fotos de producto (sección 4.2). Es un dato de la imagen, no un color de la interfaz. */
export const PHOTO_BACKGROUND = "#ffffff";
/** Calidad de partida y las siguientes, por si una foto con mucho detalle pasa del tope. */
export const PHOTO_QUALITIES = [0.85, 0.72, 0.6] as const;

export interface PhotoBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Dónde dibujar la foto para que quepa entera y centrada en el cuadrado (sin recortar ni deformar). */
export function fitInSquare(width: number, height: number, edge = PHOTO_EDGE): PhotoBox {
  const scale = edge / Math.max(width, height, 1);
  const fitted = { width: Math.round(width * scale), height: Math.round(height * scale) };
  return {
    x: Math.round((edge - fitted.width) / 2),
    y: Math.round((edge - fitted.height) / 2),
    ...fitted,
  };
}

/**
 * Codifica el lienzo en WebP. Si el navegador no sabe hacerlo (Safari antiguo devuelve PNG, que pesa
 * varias veces más), usa JPEG. Baja la calidad mientras la foto pase de 1,5 MB.
 */
export async function encodePhoto(
  encode: (type: string, quality: number) => Promise<Blob | null>,
): Promise<Blob | null> {
  let type = "image/webp";
  let last: Blob | null = null;
  for (const quality of PHOTO_QUALITIES) {
    let blob = await encode(type, quality);
    if (blob !== null && blob.type !== type) {
      type = "image/jpeg";
      blob = await encode(type, quality);
    }
    if (blob === null) return null;
    if (blob.size <= PHOTO_MAX_BYTES) return blob;
    last = blob;
  }
  // Ni con la calidad más baja cupo: el servidor la rechazará con un mensaje claro.
  return last;
}

/** Nombre del archivo que se sube, con la extensión de su tipo. */
export const photoFileName = (blob: Blob): string =>
  blob.type === "image/webp" ? "foto.webp" : "foto.jpg";
