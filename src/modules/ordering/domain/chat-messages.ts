/** Mensajes de WhatsApp que no son pedidos: los arma el servidor, nunca el navegador. */

export const composeContactMessage = (storeName: string): string =>
  `Hola, vengo de la página web de ${storeName} y quiero más información.`;

/** Pregunta por un producto agotado: igual, similar o fecha de llegada. */
export const composeAvailabilityQuestion = (
  product: { readonly name: string; readonly reference: string; readonly url: string },
  storeName: string,
): string =>
  `Hola, vengo de la página web de ${storeName}. Vi que ${product.name} (Ref: ${product.reference}) aparece agotado. ¿Tienen otro igual o similar?\n${product.url}`;

/** Búsqueda sin resultados en el catálogo. */
export const composeSearchQuestion = (search: string, storeName: string): string =>
  `Hola, vengo de la página web de ${storeName}. Busco ${search.trim() || "un equipo"} y no lo encontré en el catálogo.`;
