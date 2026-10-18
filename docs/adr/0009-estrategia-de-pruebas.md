# ADR-0009: Estrategia de pruebas

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

Las reglas de negocio (precios, ofertas por fecha, piezas únicas, mensaje de WhatsApp) son el corazón del sistema y deben protegerse contra regresiones sin volver lenta la suite.

## Decisión

Pirámide de pruebas (detalle en `docs/architecture/testing.md`):

1. **Núcleo (Vitest, entorno Node)**: dominio, casos de uso y adaptadores. Rápidas y deterministas (reloj fijo). Cobertura mínima exigida en dominio, aplicación y núcleo: 95 % de líneas, funciones y sentencias; 90 % de ramas.
2. **Contratos de puertos**: una misma batería para cada implementación de un repositorio.
3. **Interfaz (Vitest + Testing Library, jsdom)**: componentes con lógica visible (precio, formulario de pedido), probados como los usa una persona (roles y textos).
4. **Extremo a extremo (Playwright)**: recorridos clave sobre la compilación de producción en móvil y escritorio, incluido el pedido por WhatsApp completo.

Los casos de uso se prueban con dobles de los puertos (`modules/*/testing`), no con la infraestructura real; así la prueba también vigila la dirección de las dependencias.

## Alternativas consideradas

- **Jest**: más lento y con configuración extra para ESM y TypeScript. Rechazada.
- **Solo pruebas de extremo a extremo**: lentas y frágiles para cubrir todas las reglas de precio. Rechazada como base.

## Consecuencias

- `npm run verify` corre tipos, lint, arquitectura, formato y pruebas con cobertura; CI además compila y corre Playwright.
- Los Server Components asíncronos no se prueban con Vitest (no lo soporta); se cubren con Playwright.
