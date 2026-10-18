# Tienda Jorge H. Restrepo

Tienda en línea de fotocopiadoras, impresoras y suministros en Medellín: equipos nuevos, como nuevos y de segunda mano, ofertas con fecha y pedidos por WhatsApp con el mensaje ya escrito. Construida para crecer hacia pagos en línea sin reescribirse.

## Inicio rápido

Requisitos: Node.js 24 o superior (`nvm use` toma la versión de `.nvmrc`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abre http://localhost:3000. El catálogo de ejemplo (30 productos) se carga en memoria; no hace falta base de datos.

## Comandos

| Comando                           | Qué hace                                                             |
| --------------------------------- | -------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo                                               |
| `npm run build` / `npm start`     | Compilación y servidor de producción                                 |
| `npm run verify`                  | Tipos, lint, reglas de arquitectura, formato y pruebas con cobertura |
| `npm test`                        | Pruebas unitarias y de componentes (Vitest)                          |
| `npm run test:e2e`                | Pruebas de extremo a extremo (Playwright, móvil y escritorio)        |
| `npm run arch`                    | Verifica que las dependencias respeten la arquitectura               |
| `npm run arch:graph`              | Diagrama Mermaid de dependencias entre capas                         |
| `npm run lint` / `npm run format` | ESLint y Prettier                                                    |

Los hooks de git corren lint y formato antes de cada commit, y tipos, arquitectura y pruebas antes de cada push.

## Tecnología

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript 6 estricto · CSS Modules con tokens · zod · Vitest + Testing Library · Playwright · dependency-cruiser. Razones y alternativas: [docs/adr](docs/adr).

## Arquitectura

Clean Architecture en un monolito modular. Cada módulo de negocio (`src/modules/catalog`, `src/modules/ordering`) tiene dominio, casos de uso, adaptadores y presentación; las dependencias solo apuntan hacia adentro y se verifican en cada cambio.

```
src/
├── app/             Rutas de Next.js (solo componen)
├── server/          Raíz de composición, caché y Server Actions
├── modules/
│   ├── catalog/     Productos, condición, ofertas, precio vigente
│   └── ordering/    Pedidos y mensaje de WhatsApp
└── shared/
    ├── kernel/      Pesos, fechas de Colombia, Result (sin dependencias)
    ├── ui/          Tokens y componentes base
    ├── config/      Datos del negocio y rutas
    └── infrastructure/  Reloj y variables de entorno
```

Guía completa: [docs/architecture/README.md](docs/architecture/README.md).

## Despliegue

Plataforma recomendada: Vercel (ver [ADR-0002](docs/adr/0002-react-con-nextjs.md)).

1. Variables de entorno de producción (validadas al arrancar, ver `.env.example`): `NEXT_PUBLIC_SITE_URL` con https y `WHATSAPP_BUSINESS_NUMBER`. En Vercel la producción se detecta sola (`VERCEL_ENV`); si se autoaloja, agrega `APP_ENV=production`. Sin ellas el servidor no arranca.
2. Las vistas previas de Vercel usan su propia URL si no se define `NEXT_PUBLIC_SITE_URL`.
3. **Antes de recibir pedidos reales**: hoy los pedidos se guardan en memoria y se pierden al reiniciar. Conecta la base de datos y aplica el límite de frecuencia y las reglas de firewall de [ADR-0013](docs/adr/0013-proteccion-de-la-superficie-publica.md).

## Documentación

- [docs/README.md](docs/README.md): índice de toda la documentación.
- [PRODUCT.md](PRODUCT.md) y [DESIGN.md](DESIGN.md): producto y sistema de diseño aprobado.
- [docs/roadmap.md](docs/roadmap.md): fases, pendientes del cliente y deuda técnica.
- [CONTRIBUTING.md](CONTRIBUTING.md): cómo trabajar en el proyecto.

## Estado

Fase 0 terminada: arquitectura, reglas de negocio de catálogo y pedidos, y un esqueleto de interfaz que prueba todas las capas de punta a punta. La interfaz aprobada completa es la fase 1. Los datos de productos y contacto son de ejemplo.

## Licencia

Software propietario. Copyright (c) 2026 Luis Miguel Giraldo Hurtado. Todos los derechos reservados. Uso, copia o modificación solo con autorización escrita del autor; el cliente Jorge H. Restrepo tiene permiso de uso para su tienda. Ver [LICENSE](LICENSE).
