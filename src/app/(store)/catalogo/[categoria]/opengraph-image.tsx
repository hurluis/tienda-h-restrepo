import { notFound } from "next/navigation";

import { listCategories } from "@/server/catalog-queries";
import { socialImage, SOCIAL_IMAGE_SIZE } from "@/server/social-image";
import { CATEGORY_SEARCH_NAMES } from "@/shared/config/category-copy";
import { STORE } from "@/shared/config/store";

export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

// Next también la llama al compilar con parámetros que no son categorías: ahí no puede usar notFound().
export async function generateImageMetadata({ params }: { params: { categoria: string } }) {
  const category = (await listCategories()).find((item) => item.slug === params.categoria);
  const name = category && (CATEGORY_SEARCH_NAMES[category.slug] ?? category.name);
  return [
    {
      id: "category",
      alt: name ? `${name} en ${STORE.city} | ${STORE.name}` : `Categoría de ${STORE.name}`,
      size,
      contentType,
    },
  ];
}

export default async function Image({ params }: { params: Promise<{ categoria: string }> }) {
  const { categoria } = await params;
  const category = (await listCategories()).find((item) => item.slug === categoria);
  if (!category) notFound();
  return socialImage(category.name);
}
