/**
 * Introducciones editables por el dueño. Responden a la búsqueda «<categoría> en Medellín» con usos
 * generales, sin prometer inventario, marcas ni envíos. Los rangos de precios los calcula el código
 * con el catálogo publicado; nunca se escriben a mano en estas introducciones.
 */
export const CATEGORY_COPY: Readonly<Record<string, string>> = {
  "impresoras-y-produccion":
    "Impresoras, multifuncionales y fotocopiadoras en Medellín. Aquí están los equipos para oficinas, papelerías y centros de copiado, nuevos, reacondicionados o importados de segunda. Compara velocidad, formato y condición en cada ficha antes de elegir.",
  guillotinas:
    "Guillotinas y cortadoras de papel en Medellín para oficinas, papelerías y centros de copiado. Revisa en cada ficha el formato y la capacidad de corte.",
  "toneres-y-suministros":
    "Tóneres, tintas y suministros de impresión en Medellín. Revisa en la ficha los modelos compatibles y confirma con la tienda la referencia que necesita tu equipo. Si el nombre de la ficha dice «original», es tóner original de la marca del equipo; si no lo dice, pregunta por WhatsApp de qué fabricante es antes de comprar.",
  laminadoras:
    "Laminadoras en Medellín para plastificar documentos, carnés y trabajos de papelería. Consulta en cada ficha el formato y las especificaciones del equipo.",
  "argolladoras-y-perforadoras":
    "Argolladoras, anilladoras y perforadoras en Medellín para encuadernar documentos. Revisa en cada ficha el sistema de argolla y las especificaciones antes de elegir.",
  "equipos-de-oficina":
    "Equipos de oficina en Medellín. Consulta las fichas publicadas o pregunta a la tienda por el equipo que necesitas.",
  identificacion:
    "Artículos de identificación en Medellín: porta carnés, brazaletes porta carné, yoyos retráctiles, porta escarapelas, reatas y papel para carnetización. Consulta materiales, medidas y usos en las especificaciones de cada producto.",
  papeleria:
    "Papelería en Medellín: papel fotográfico, agendas, libretas y artículos para imprimir y presentar documentos. Compara formatos, materiales y presentaciones en cada ficha.",
};

/** Nombres de búsqueda editables; no cambian los nombres de la base, el menú ni las migas. */
export const CATEGORY_SEARCH_NAMES: Readonly<Record<string, string>> = {
  "impresoras-y-produccion": "Impresoras, multifuncionales y fotocopiadoras",
};
