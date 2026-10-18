# ADR-0007: Estilos con CSS Modules y tokens de diseño

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

El cliente aprobó un prototipo escrito en CSS plano con variables (`docs/design/prototipo-aprobado/`). Su sistema está documentado en `DESIGN.md`. El sitio debe ser liviano en celulares.

## Decisión

- Los tokens (colores, radios, sombras, tipografías) viven en `src/shared/ui/tokens.css` como variables CSS. Ningún componente usa colores literales.
- Cada componente tiene su `*.module.css` al lado.
- Las fuentes (Figtree y Archivo) se sirven desde el propio dominio con `next/font`.
- La tienda tiene un solo tema claro, como los referentes de retail aprobados.

## Alternativas consideradas

- **Tailwind CSS**: rápido para prototipar, pero obliga a reescribir todo el CSS aprobado como clases utilitarias y llena el JSX de clases. Rechazada.
- **CSS-in-JS en tiempo de ejecución**: no funciona bien con Server Components y suma JavaScript. Rechazada.
- **vanilla-extract**: tipado y sin costo en tiempo de ejecución, pero agrega compilación y una dependencia más para un beneficio menor. Rechazada.

## Consecuencias

- Portar el prototipo es casi copiar sus reglas a módulos, cambiando los literales por tokens.
- Los defectos que encontró la auditoría del prototipo (colores fuera de tokens, borde de controles con contraste 1.55:1) se corrigen al portar: por ejemplo, `--line-strong` (3.47:1) para el borde de campos y chips.
