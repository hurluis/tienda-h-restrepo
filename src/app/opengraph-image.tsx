import { socialImage, SOCIAL_IMAGE_SIZE } from "@/server/social-image";
import { STORE } from "@/shared/config/store";

export const alt = `${STORE.name}: impresión y papelería en ${STORE.city}`;
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return socialImage("Impresión, equipos y papelería");
}
