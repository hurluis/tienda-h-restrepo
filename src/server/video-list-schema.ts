import { z } from "zod";

import {
  PRODUCT_MAX_VIDEOS,
  VIDEO_TITLE_MAX_LENGTH,
  VIDEO_URL_MAX_LENGTH,
} from "@/modules/catalog";

/**
 * Forma de la lista de videos tal como llega del panel: cuántos, y el tamaño de cada enlace y título. Si no
 * cumple, el formulario se trata como alterado (la pantalla ya limita estos mismos valores). Que el enlace
 * sea de YouTube, de Vimeo o del almacenamiento de la tienda lo vuelven a decidir el dominio y la base.
 */
export const videoListSchema = z
  .array(
    z.object({
      url: z.string().trim().min(1).max(VIDEO_URL_MAX_LENGTH),
      title: z.string().trim().max(VIDEO_TITLE_MAX_LENGTH),
    }),
  )
  .max(PRODUCT_MAX_VIDEOS);
