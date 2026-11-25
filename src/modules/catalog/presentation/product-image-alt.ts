/** Conserva la vista descrita por el dueño y distingue las fotos sin inventar su contenido. */
export function productImageAlt(
  name: string,
  description: string,
  index = 0,
  total = 1,
  context: "photo" | "thumbnail" | "expanded" = "photo",
): string {
  const detail = description
    .trim()
    .replace(/,\s*foto\s+\d+$/i, "")
    .trim();
  const normalizedName = name.toLocaleLowerCase("es-CO");
  const normalizedDetail = detail.toLocaleLowerCase("es-CO");
  const subject = normalizedDetail.includes(normalizedName)
    ? detail
    : normalizedName.includes(normalizedDetail)
      ? name
      : `${name}: ${detail}`;
  const prefix =
    context === "thumbnail" ? "Miniatura: " : context === "expanded" ? "Ampliación: " : "";
  return `${prefix}${subject}${total > 1 ? `, foto ${index + 1} de ${total}` : ""}`;
}
