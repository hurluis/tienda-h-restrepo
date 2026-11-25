import { socialImage, SOCIAL_IMAGE_SIZE } from "@/server/social-image";
import { SOCIAL_IMAGE_ALT } from "@/shared/seo/metadata";

export const alt = SOCIAL_IMAGE_ALT;
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return socialImage("Impresión, equipos y papelería");
}
