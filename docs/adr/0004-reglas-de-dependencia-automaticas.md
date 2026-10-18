# ADR-0004: Reglas de dependencia verificadas automáticamente

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

Una arquitectura que solo vive en un documento se degrada con el primer apuro. Hace falta que una importación prohibida rompa el chequeo local y la integración continua.

## Decisión

- **dependency-cruiser** (`.dependency-cruiser.cjs`, `npm run arch`) verifica las fronteras entre capas y módulos: núcleo puro, dominio sin dependencias externas, casos de uso sin infraestructura, módulos que se hablan por su API pública, código de producción que no importa pruebas ni devDependencies, y ausencia de ciclos. Además: solo `src/server/container.ts` instancia adaptadores, las rutas no leen el entorno ni usan la API de un módulo salvo para tipos, y las pruebas de dominio y casos de uso usan dobles de los puertos (no adaptadores reales).
- **ESLint** añade la regla de que dominio y aplicación no importan React ni Next.js, para avisar en el editor mientras se escribe.
- Ambos corren en `npm run verify`, en el hook `pre-push` y en CI.

Cada regla se probó inyectando una violación a propósito y comprobando que se detecta. Durante esa prueba apareció un defecto en la configuración: `exclude` sacaba `node_modules` del análisis y las reglas no veían los paquetes npm. Se corrigió dejando solo `doNotFollow`.

## Alternativas consideradas

- **eslint-plugin-boundaries**: integra todo en ESLint, pero sus reglas entre módulos son menos expresivas y depende de más plugins. Rechazada.
- **Solo revisión de código**: depende de la memoria de quien revisa. Rechazada como único control.

## Consecuencias

- Agregar un módulo no requiere tocar las reglas: los patrones usan `src/modules/<nombre>/<capa>`.
- Si una regla bloquea algo legítimo, se cambia la regla en un PR con su justificación, no se desactiva en silencio.
- `npm run arch:graph` genera un diagrama Mermaid de dependencias entre capas.
