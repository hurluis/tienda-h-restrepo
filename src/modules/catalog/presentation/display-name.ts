/**
 * Nombre del producto listo para mostrar. Une con un "word joiner" (U+2060) lo que va después de
 * cada barra, para que "B/N" o "A3/A4" nunca se partan en dos líneas (corrección del cliente).
 */
export const displayName = (name: string): string => name.replace(/\//g, "/\u2060");
