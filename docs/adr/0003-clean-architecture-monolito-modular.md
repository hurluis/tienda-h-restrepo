# ADR-0003: Clean Architecture en un monolito modular

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

El sistema empieza como catálogo con pedidos por WhatsApp y debe crecer a panel de administración, pagos en línea y quizá otros canales, sin reescribirse (requisitos, sección 1 y fase 2). El equipo es pequeño: microservicios serían un costo de operación injustificado.

## Decisión

Un solo despliegue organizado en **módulos por contexto de negocio** (`src/modules/catalog`, `src/modules/ordering`, …). Cada módulo sigue Clean Architecture con cuatro capas:

| Capa             | Contiene                                                                   | Puede depender de                                                     |
| ---------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `domain`         | Entidades, objetos de valor y reglas puras                                 | `shared/kernel`                                                       |
| `application`    | Casos de uso, puertos (interfaces) y DTO                                   | su `domain`, `shared/kernel`                                          |
| `infrastructure` | Adaptadores que implementan los puertos (memoria, base de datos, WhatsApp) | capas internas, `shared/infrastructure`, API pública de otros módulos |
| `presentation`   | Componentes React y adaptadores de la URL del módulo                       | capas internas del módulo, `shared/ui`, `shared/config`               |

Fuera de los módulos:

- `src/shared/kernel`: núcleo compartido sin dependencias (dinero en pesos, fechas de Colombia, `Result`).
- `src/shared/ui`, `src/shared/config`, `src/shared/infrastructure`: kit de interfaz, configuración y adaptadores comunes.
- `src/server`: raíz de composición (conecta adaptadores con casos de uso), lecturas en caché y Server Actions.
- `src/app`: rutas de Next.js; solo componen presentación y lecturas de `src/server`.

Reglas de convivencia:

1. Las dependencias apuntan hacia adentro.
2. Un módulo usa otro solo a través de su `index.ts` (API pública) y solo desde `infrastructure`, con un adaptador que traduce los modelos (capa anticorrupción). Ejemplo: `ordering/infrastructure/catalog-orderable-products.ts`.
3. Solo `src/server/container.ts` conoce las implementaciones concretas.

## Alternativas consideradas

### Carpetas por tipo técnico (`components/`, `services/`, `hooks/`)

- A favor: lo que genera cualquier plantilla.
- En contra: mezcla todos los dominios; con el tiempo cualquier archivo importa cualquier otro.
- Rechazada: no escala y no protege las reglas de negocio.

### Capas globales sin módulos (`src/domain`, `src/application`…)

- A favor: más simple al inicio.
- En contra: un cambio de pedidos y uno de catálogo tocan las mismas carpetas; no hay fronteras entre contextos.
- Rechazada: los requisitos ya separan catálogo, pedidos y administración.

### Microservicios

- Rechazada: costo de infraestructura y operación desproporcionado para ~40 productos y un equipo pequeño. Los módulos con API pública permiten separar un servicio más adelante si hiciera falta.

## Consecuencias

- Las reglas de negocio se prueban sin navegador, sin base de datos y sin Next.js (pruebas en milisegundos).
- Cambiar la memoria por una base de datos, o WhatsApp por una pasarela, toca adaptadores y la raíz de composición, no los casos de uso.
- Hay más archivos que en una app plana. Es el costo aceptado a cambio de fronteras claras; la guía `docs/architecture/README.md` explica dónde va cada cosa.
- Las reglas se verifican de forma automática (ADR-0004).
