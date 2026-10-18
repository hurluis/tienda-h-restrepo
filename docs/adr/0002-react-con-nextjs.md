# ADR-0002: React con Next.js (App Router) como framework

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

El dueño del proyecto definió React como framework principal. Los requisitos que más pesan en la elección:

- **N1 y N2**: cada producto debe tener una URL propia generada en el servidor y aparecer en Google ("impresoras Medellín").
- La mayoría de clientes entra desde el celular, a veces con mala señal: la primera carga debe ser HTML útil, no un JavaScript que pinta la página.
- El precio vigente se calcula en el servidor (sección 2.5) y el panel necesita lógica de servidor con sesión (sección 3.1).
- En la fase 2 llegan pagos en línea con pasarela.

## Decisión

Next.js 16 con App Router, TypeScript estricto y React 19. Se usan Server Components por defecto, Client Components solo donde hay interacción, Server Actions para las mutaciones y el modelo de Cache Components (ADR-0006).

## Alternativas consideradas

### React con Vite (SPA)

- A favor: simple, sin servidor.
- En contra: el contenido se pinta en el navegador; peor SEO y peor primera carga en celulares lentos; habría que montar un backend aparte para precios y panel.
- Rechazada por N1, N2 y el rendimiento móvil.

### React Router v7 en modo framework (antes Remix)

- A favor: SSR sólido, loaders y actions basados en estándares web, menos dependencia de un proveedor.
- En contra: ecosistema y documentación más pequeños para tiendas; sin optimización de imágenes integrada.
- Rechazada por poco margen: Next.js trae optimización de imágenes, prerender incremental y despliegue directo en Vercel, que es lo que más pesa para una tienda pequeña sin equipo de operaciones.

### Astro con islas de React

- A favor: el mejor rendimiento para páginas de contenido.
- En contra: React quedaría como invitado y el panel de administración es una aplicación interactiva completa.
- Rechazada porque React es el framework principal por decisión del proyecto.

## Consecuencias

- El framework queda en las capas externas (`src/app`, `src/server`); el núcleo de negocio no importa React ni Next (ADR-0003, ADR-0004), así que un cambio de framework no toca las reglas de negocio.
- Next.js 16 trae cambios de API respecto a versiones anteriores. Antes de escribir código de framework se consulta la documentación incluida en `node_modules/next/dist/docs/` (ver `AGENTS.md`).
