import { notFound } from "next/navigation";

import { listCategories } from "@/server/catalog-queries";
import { socialImage, SOCIAL_IMAGE_SIZE } from "@/server/social-image";
import { STORE } from "@/shared/config/store";

export const alt = `Categoría de ${STORE.name} en ${STORE.city}`;
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ categoria: string }> }) {
  const { categoria } = await params;
  const category = (await listCategories()).find((item) => item.slug === categoria);
  if (!category) notFound();
  return socialImage(category.name);
}
