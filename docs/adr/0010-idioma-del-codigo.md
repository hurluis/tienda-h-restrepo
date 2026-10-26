# ADR-0010: Código en inglés; negocio, interfaz y documentación en español

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

El negocio, el cliente y el equipo hablan español; las librerías, el framework y la mayoría de desarrolladores esperan código en inglés.

## Decisión

- Identificadores, nombres de archivos y carpetas de código: inglés (`quotePrice`, `like_new`, `orders`).
- Textos que ve el cliente, mensajes de error, comentarios, documentación y ADR: español de Colombia.
- Las rutas públicas están en español (`/catalogo`, `/producto/...`) porque son parte del SEO local.
- `docs/architecture/glossary.md` traduce el lenguaje del negocio al código (Como nuevo = `like_new`, Agotado = `sold_out`…).

## Alternativas consideradas

- **Todo en español**: choca con las APIs del framework y mezcla idiomas de todas formas. Rechazada.
- **Todo en inglés, incluida la documentación**: deja al cliente y a parte del equipo por fuera. Rechazada.

## Consecuencias

- Toda palabra nueva del negocio se agrega al glosario al introducirla en el código.

## Historial

- 2026-10-26: el ejemplo del glosario "Como nuevo = `like_new`" hoy se escribe "Reacondicionada = `like_new`". Los códigos no cambian; solo el rótulo ([ADR-0021](0021-videos-categorias-y-condiciones.md)).
