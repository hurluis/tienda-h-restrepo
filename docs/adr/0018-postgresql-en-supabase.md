# ADR-0018: PostgreSQL en Supabase con postgres.js, esquema propio y rol de mínimo privilegio

## Estado

Aceptada. Implementa lo que dejó abierto el [ADR-0008](0008-persistencia-detras-de-puertos.md). El registro de pedidos (tablas `orders` y `order_lines`, secuencia `order_number_seq`, `INSERT` de `tienda_app` sobre ellas y la función `tienda.place_order` pendiente) fue reemplazado por el [ADR-0019](0019-pedidos-solo-por-whatsapp.md): los pedidos no se guardan. El [ADR-0020](0020-panel-de-administracion.md) agrega las tablas del panel y las funciones `security definer` con las que `tienda_app` escribe el catálogo y las fotos; el resto del modelo sigue vigente. La sección **Siembra** (punto 16) quedó reemplazada por el [ADR-0021](0021-videos-categorias-y-condiciones.md): el catálogo de ejemplo (5 categorías, 30 productos y 90 fotos) lo borra una migración, `supabase/seed.sql` carga hoy el catálogo real (8 categorías y 10 productos, de forma idempotente) y ya no existe la semilla en TypeScript ni la prueba que la comparaba. Ese ADR también agrega la tabla `product_videos` a las del punto 5, con `select` para `tienda_app`.

## Fecha

2026-10-19

## Contexto

- Los pedidos, el catálogo y las cotizaciones vivían en memoria (ADR-0008): se perdían al reiniciar y no se compartían entre instancias. No servía para producción.
- El proyecto de Supabase ya existe (`sehqyucqizmfbfkphgpy`, us-east-1, PostgreSQL 17) y la tienda se desplegará en Vercel (serverless).
- Un pedido son dos tablas (pedido y líneas) que deben guardarse juntas.
- El cliente pide guardar la prueba de la autorización de datos de cada cotización (Ley 1581 de 2012).

## Decisión

### Acceso

1. La tienda habla con PostgreSQL directamente con **postgres.js** (dependencia nueva, `postgres@3.4.9`, sin dependencias propias), por el **pooler de Supabase en modo transacción** (puerto 6543), con la variable `DATABASE_URL`. El cliente se crea en `src/shared/infrastructure/database.ts` y solo lo usa `src/server/container.ts`.
2. Opciones del cliente:
   - `ssl: "require"`: postgres.js no cifra por defecto y por la conexión pasan datos personales. Hoy cifra sin validar el certificado; validar (`ssl: { ca }` con el certificado de Supabase) y activar "Enforce SSL" en el proyecto queda pendiente. (2026-11-05: reemplazado por `ssl: { ca: SUPABASE_ROOT_CA, rejectUnauthorized: true }`. La raíz "Supabase Root 2021 CA" está en `src/shared/infrastructure/supabase-ca.ts`, con su huella SHA-256 comprobada contra la cadena que presenta el pooler, y vence el 2031-04-26; `database.test.ts` avisa 90 días antes. Una opción explícita gana sobre un `?sslmode=` de la URL, y vale igual para `DATABASE_URL_TEST`, que usa el mismo pooler. Sigue pendiente activar "Enforce SSL" en el proyecto.)
   - `prepare: false`: cada transacción puede ir a una conexión distinta del servidor.
   - `max_pipeline: 0`: con el pooler, la segunda consulta encolada en la misma conexión nunca recibe respuesta y la petición se cuelga. Lo detectó la prueba de contrato de pedidos (20 números pedidos a la vez). Consecuencia: `sql.begin` deja de funcionar (postgres.js reserva la conexión en un paso que esa opción salta). Una escritura atómica va en **una sola sentencia** (el pedido y sus líneas se insertan con un `with ... insert`); si el panel necesita una transacción de varias sentencias, usará `sql.reserve()` y `begin`/`commit` explícitos.
   - `max: 5` conexiones por instancia, con cierre por inactividad.
3. Sin `DATABASE_URL` (pruebas y desarrollo sin base de datos), el contenedor usa los adaptadores en memoria con el catálogo de ejemplo. En producción (`VERCEL_ENV` o `APP_ENV` en `production`) la variable es obligatoria y el servidor no arranca sin ella (`env-schema.ts`); el mensaje de error nunca muestra la URL, que lleva la contraseña.

### Esquema

4. Todo vive en el esquema **`tienda`**, no en `public`: la API de datos de Supabase (PostgREST) solo expone `public` y no lo ve.
5. Tablas: `categories`, `products` (precio en pesos como `bigint`; condición, estado, oferta, destacado y financiamiento como columnas; `highlights` y `specifications` en `jsonb`), `product_images` (ordenadas por `position`), `orders`, `order_lines` (copia de cada producto al pedir, sin llave foránea al catálogo, para que el historial no cambie), la secuencia `order_number_seq` y `quote_requests` (con versión y hora de aceptación de los Términos y de la Política de privacidad).
6. Restricciones `check` que repiten las reglas del dominio que tienen sentido en la base: formatos de referencia, slug y número de pedido; precio positivo; oferta completa, menor que el precio y con descuento de máximo 90 %; periodos de oferta y destacado; cantidades de 1 a 99; celular y correo de la cotización. El dominio sigue validando cada producto al leerlo (`createProduct`).
7. Índices para slug (único), categoría y estado. En una base recién creada el asesor de Supabase los marca como "sin usar" (informativo): con decenas de productos PostgreSQL prefiere leer la tabla; se dejan porque el de categoría cubre la llave foránea y los demás sirven al panel y al crecer el catálogo.
8. Las migraciones están versionadas en `supabase/migrations/*.sql` con el mismo número de versión que registra Supabase, y se aplican con `apply_migration`. Una migración nueva que cree tablas debe repetir el `revoke` a `anon` y `authenticated` y dar a `tienda_app` solo lo necesario.

### Seguridad

9. **RLS activa en todas las tablas.** Sin una política, nadie distinto del dueño ve ni escribe nada.
10. **Rol `tienda_app`** (`LOGIN`, sin atributos especiales), el único que usa la tienda:
    - `SELECT` en `categories`, `products` (también los ocultos: decidir qué es público es del caso de uso) y `product_images`;
    - `INSERT` en `orders` (solo pedidos `pending` por `whatsapp`, por política), `order_lines` y `quote_requests`;
    - `USAGE` en la secuencia (`nextval`, sin `setval`);
    - nada de DDL, `UPDATE`, `DELETE` ni lectura de pedidos o cotizaciones.
11. Se revoca todo a `anon`, `authenticated` y `public` en el esquema.
12. Tiempos máximos por rol, asignados fuera de las migraciones (como la contraseña): `tienda_app` con `statement_timeout` de 5 s e `idle_in_transaction_session_timeout` de 10 s; `tienda_test` con 60 s y a lo sumo 10 conexiones.
13. En producción, `env-schema.ts` rechaza una `DATABASE_URL` con el usuario administrador `postgres`.
14. Al leer, un producto que no cumple el dominio (por ejemplo, editado a mano sin fotos) se omite y se registra, en lugar de tumbar el catálogo y la compilación. Si una cotización no se puede guardar, la persona ve un aviso y no pierde lo que escribió; el error que se registra no lleva la fila con sus datos personales.
15. La contraseña de `tienda_app` se generó en el equipo del desarrollador y se asignó con un verificador SCRAM-SHA-256: nunca pasó en claro por la base, los registros ni el repositorio. Vive solo en `.env.local` (ignorado por git) y, en producción, en las variables de Vercel. El usuario del pooler tiene la forma `tienda_app.<ref del proyecto>`.

### Siembra

16. El catálogo de ejemplo (5 categorías, 30 productos y sus 90 fotos de `/public`) está en `supabase/seed.sql`, separado de las migraciones. Se generó desde `src/modules/catalog/infrastructure/seed/*.seed.ts` tomando como "hoy" el **2026-10-19**: **las fechas relativas de esa semilla (ofertas, destacado, recién llegados) quedaron absolutas**. Las ofertas de ejemplo vencen solas en noviembre de 2026, como cualquier oferta real; el catálogo en memoria sigue calculándolas desde el día en que arranca el proceso. Una prueba de integración verifica que `seed.sql` y la semilla en TypeScript coinciden.

### Pruebas de integración

17. El proyecto de Vitest `integration` corre los contratos de los repositorios contra PostgreSQL solo si existe `DATABASE_URL_TEST`, fuera de `npm test` y de `npm run verify`.
18. En lugar de un esquema `tienda_pruebas` dentro de la base de producción, se usa una **base de datos aparte, `tienda_pruebas`, en la misma instancia** (sin costo), cuyo dueño es el rol `tienda_test`. Ventajas: las migraciones se aplican tal cual (el esquema se sigue llamando `tienda`, sin reescribir nombres), los adaptadores no necesitan un parámetro de esquema y el rol de pruebas no tiene ningún permiso sobre los datos reales. Antes de cada corrida, `vitest.setup.integration.ts` rehace el esquema con las migraciones; se niega a correr si la conexión no es el rol `tienda_test` (sin privilegios de administrador) sobre `tienda_pruebas`. Solo su dueño puede conectarse a esa base.

## Alternativas consideradas

- **supabase-js por PostgREST**: no hace falta conexión directa, pero no tiene transacciones (un pedido son dos tablas) y obliga a exponer el esquema en la API de datos. Rechazada.
- **Esquema `public`**: queda expuesto por PostgREST con las llaves `anon`; habría que cuidar cada tabla. Rechazada.
- **Conexión directa (puerto 5432) o pooler en modo sesión**: en serverless agota las conexiones. Rechazada.
- **Usar el rol `postgres`**: la tienda tendría permisos de DDL y de borrado. Rechazada.
- **Esquema `tienda_pruebas` en la base de producción**: exige reescribir las migraciones al aplicarlas y un rol de pruebas con permiso para crear esquemas en producción. Se prefirió la base aparte.
- **PostgreSQL local (Docker) o ramas de Supabase**: Docker no está en el equipo de desarrollo; las ramas de Supabase cuestan. La suite funciona igual contra cualquier PostgreSQL con los roles de Supabase.

## Consecuencias

- La compilación lee el catálogo de la base (ADR-0006): sin conexión no compila con `DATABASE_URL` definida. Con la base real, inicio, catálogo, categorías y fichas siguen prerenderizadas (comprobado con `next build`).
- `npm run test:e2e` corre con `DATABASE_URL` vacía (memoria): no depende de la red ni deja pedidos de prueba en Supabase.
- Las cotizaciones ya no se pierden: el formulario de contacto se muestra también en producción (ADR-0017). El aviso por correo al negocio sigue pendiente.
- Antes de recibir pedidos reales siguen pendientes el límite de frecuencia por IP y la deduplicación del ADR-0013.
- `tienda_test` puede conectarse a la base `postgres` como cualquier rol con `LOGIN`, pero no tiene permisos en `tienda`. Comparte disco y CPU con producción: si la suite pasa a CI, conviene una base de pruebas en otro proyecto o un PostgreSQL local.
- Las pruebas de integración corren como dueño de la base de pruebas, así que no ejercen RLS; los permisos de `tienda_app` se verifican aparte (consultas de privilegios) y se probó a mano, como `tienda_app`, un pedido del carrito y una cotización en producción (borrados después), además de los rechazos de RLS en la base de pruebas.
- Con la credencial de `tienda_app` se podrían agregar líneas a un pedido existente (la política de `order_lines` no puede ver el pedido). Pendiente antes del panel: una función `tienda.place_order` (`security definer`) que valide líneas y total, y quitar el `INSERT` directo.
- Mientras `.env.local` apunte a producción, lo que se pida desde el equipo de desarrollo queda en la base real; en Vercel, `DATABASE_URL` va solo en el entorno Production.
