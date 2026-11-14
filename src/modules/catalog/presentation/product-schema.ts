import { absoluteUrl, routes } from "@/shared/config/routes";

/** El grupo no tiene una página canónica: cada variante tiene su propia ficha (ADR-0024). */
export const productGroupId = (siteUrl: string, id: string) =>
  absoluteUrl(siteUrl, `${routes.home()}#grupo-${encodeURIComponent(id)}`);

const DIMENSIONS: Readonly<Record<string, string>> = {
  color: "color",
  tamaño: "size",
  talla: "size",
  material: "material",
  patrón: "pattern",
  estampado: "pattern",
  condición: "itemCondition",
};

export function schemaDimension(name: string): string | undefined {
  const normalized = name.trim().toLocaleLowerCase("es-CO");
  return Object.hasOwn(DIMENSIONS, normalized) ? DIMENSIONS[normalized] : undefined;
}

export function variantProperties(options: Readonly<Record<string, string>>) {
  const properties: Record<string, string> = {};
  const additionalProperty: { "@type": "PropertyValue"; name: string; value: string }[] = [];
  for (const [name, value] of Object.entries(options)) {
    const property = schemaDimension(name);
    if (property === undefined) additionalProperty.push({ "@type": "PropertyValue", name, value });
    // La condición se publica con su enumeración de schema.org, nunca con el rótulo del selector.
    else if (property !== "itemCondition") properties[property] = value;
  }
  return { ...properties, ...(additionalProperty.length > 0 && { additionalProperty }) };
}
