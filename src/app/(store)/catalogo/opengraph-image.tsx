import { socialImage, SOCIAL_IMAGE_SIZE } from "@/server/social-image";
import { STORE } from "@/shared/config/store";

export const alt = `Catálogo de ${STORE.name} en ${STORE.city}`;
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return socialImage("Catálogo de equipos y suministros");
}
