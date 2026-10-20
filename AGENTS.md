<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Instrucciones del proyecto

Proyecto: tienda en línea de Jorge H. Restrepo (fotocopiadoras e impresoras, Medellín). Responde y documenta en **español**; el código va en inglés ([ADR-0010](docs/adr/0010-idioma-del-codigo.md)).

## Antes de cambiar algo

1. Lee [docs/architecture/README.md](docs/architecture/README.md) (capas, dónde va cada cosa) y los ADR relacionados en [docs/adr](docs/adr).
2. El alcance lo define [docs/product/requisitos-funcionales.md](docs/product/requisitos-funcionales.md); los pendientes, [docs/roadmap.md](docs/roadmap.md).
3. Para interfaz: [DESIGN.md](DESIGN.md) y el prototipo aprobado en `docs/design/prototipo-aprobado/index.html`. Las correcciones del cliente ([ADR-0016](docs/adr/0016-correcciones-del-cliente.md)) prevalecen sobre el prototipo: paleta clara, verde #96d63e, sin el texto "30 productos" y sin WhatsApp en las tarjetas.
4. Next.js 16 cambió APIs (Cache Components, `proxy.ts`, tipos `PageProps`): consulta `node_modules/next/dist/docs/` antes de escribir código de framework.

## Arquitectura (resumen obligatorio)

- Módulos en `src/modules/<nombre>/{domain,application,infrastructure,presentation,testing}` + `index.ts` como API pública.
- Dependencias hacia adentro: `app → server → modules → shared/kernel`. Dominio y aplicación no importan React, Next, zod ni paquetes npm.
- Un módulo usa otro solo vía su `index.ts` y desde `infrastructure` (adaptador anticorrupción).
- Solo `src/server/container.ts` instancia adaptadores. La caché (`"use cache"`) vive en `src/server`, no en casos de uso; al guardar desde el panel se invalida con `updateTag(CATALOG_CACHE_TAG)`.
- `src/app` no lee el entorno ni llama casos de uso: usa `src/server` (lecturas, acciones, `siteUrl()`).
- Enlaces internos con `routes`, `catalogHref` o, en el panel, `panelRoutes`; nunca URLs escritas a mano.
- Errores de negocio con `Result` y `code`; textos para personas en `presentation`.
- "Hoy" llega por el puerto `Clock` o como parámetro; nunca `new Date()` en dominio ni en render fuera de caché.
- El precio que se cobra lo calcula el servidor; el navegador solo envía ids y cantidades.

## Comandos

```bash
npm run verify     # tipos + lint + arquitectura + formato + pruebas con cobertura
npm run test:e2e   # Playwright sobre compilación de producción
npm run arch       # solo reglas de arquitectura
npm run dev        # servidor de desarrollo (http://localhost:3000)
```

Nada se da por terminado sin `npm run verify` en verde. Si una regla de `npm run arch` estorba, se corrige el diseño o se propone un ADR; no se desactiva.

## Forma de trabajar

- Cambios pequeños y verificables; prueba primero en dominio y casos de uso.
- Comentarios solo para el porqué. Simplificaciones con techo conocido: comentario `ponytail:` con el techo y cuándo cambiarla.
- Sin dependencias nuevas si la librería estándar o la plataforma lo resuelven; si se agrega una, justificarla en el PR.
- Para trabajo grande o con varias partes: planificar, repartir por capas y auditar cada entrega contra la arquitectura y los requisitos antes de darla por terminada.
- No hacer commits ni push sin que el usuario lo pida.
