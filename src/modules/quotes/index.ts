/**
 * API pública del módulo de cotizaciones (requisito C9).
 * Otros módulos y la capa web solo importan desde aquí, nunca desde carpetas internas.
 */
export * from "./application";
export { QUOTE_MESSAGE_MAX, type QuoteField, type QuoteRequestInput } from "./domain";
