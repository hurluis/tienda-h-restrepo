# Producto

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 (App Router) + React 19 + TypeScript, con Clean Architecture por módulos de negocio. Ver `docs/architecture/README.md` y `docs/adr/`.

## Users

- Principal: compradores desde el celular (móvil primero es obligatorio): dueños y empleados de papelerías y centros de copiado, compras de oficinas y personas que montan un negocio de fotocopias. A menudo con señal débil, con una mano, desde su propio mostrador.
- Secundario: el dueño de la tienda, que actualiza productos, precios y ofertas desde el celular y el computador por igual, y atiende los pedidos en su WhatsApp.

## Product Purpose

Tienda en línea de Jorge H. Restrepo, empresa de soluciones en impresión digital y fotocopiado en Medellín. Vende impresoras y fotocopiadoras nuevas, reacondicionadas e importadas de segunda, equipos de producción y otros equipos y suministros de oficina e impresión (guillotinas, laminadoras, argolladoras y perforadoras, identificación, tóneres y papelería), repartidos en 8 categorías. Por ahora no se paga en la página: el cliente arma su pedido y lo envía por WhatsApp con todos los datos ya escritos. La arquitectura queda lista para pagos en línea sin rehacer el sistema. Requisitos completos: `docs/product/requisitos-funcionales.md`.

## Positioning

Una tienda de verdad, sobria y rápida, con el precio vigente de cada equipo a la vista, su condición explicada sin rodeos y un pedido que llega completo al WhatsApp del negocio.

## Operating Context

- Pedidos por WhatsApp; la tienda no los guarda: el mensaje llega completo al WhatsApp del negocio y ahí se atiende ([ADR-0019](docs/adr/0019-pedidos-solo-por-whatsapp.md)).
- Cada mensaje dice que la persona viene de la página e incluye nombre, referencia, condición, cantidad, precio aplicado, financiamiento y enlace de cada producto.
- Precios en pesos colombianos con IVA incluido; ofertas con fecha de fin que vencen a medianoche en hora de Colombia.
- Los equipos reacondicionados y los importados de segunda suelen ser piezas únicas. La condición se dice con tres nombres: Nuevo, Reacondicionada e Importada de segunda ([ADR-0021](docs/adr/0021-videos-categorias-y-condiciones.md)).
- Los datos personales requieren autorización según la Ley 1581 de 2012.

## Capabilities and Constraints

- Web pública sin cuentas de cliente: inicio con producto destacado, catálogo con filtros (categoría, condición, oferta, financiamiento, búsqueda), ficha con fotos y videos, carrito, contacto.
- Las 8 categorías del cliente se ven siempre; las que aún no tienen productos muestran un aviso con el botón de WhatsApp. Los videos (YouTube, Vimeo o un archivo en el almacenamiento de la tienda) no cargan nada de terceros hasta que la persona pulsa reproducir.
- Panel en ruta oculta para dos usuarios: productos con sus fotos y videos, estados, condición, destacado, ofertas, financiamiento y descuentos por categoría. Sin historial de pedidos.
- Rendimiento en conexiones lentas como requisito de primer nivel; una URL por producto para Google.
- Movimiento mínimo: el cliente rechazó animaciones de scroll.

## Brand Commitments

- Nombre comercial: JORGE H. RESTREPO.
- Logo: el oficial del cliente, espiral verde de cinco vueltas sobre el nombre JORGE H. RESTREPO en gris oscuro (originales en `docs/brand`). Se puede quitar el fondo; la espiral y el nombre se conservan exactamente.
- Paleta clara al estilo Apple: fondo gris muy suave, tarjetas blancas, texto casi negro y el verde del cliente **#96d63e** en botones y acentos, sin tonos oscuros de fondo ([ADR-0016](docs/adr/0016-correcciones-del-cliente.md)). Sistema vigente: `DESIGN.md`.
- Tipografía con tamaños y pesos medidos en Amazon, en Roboto.
- Tono: profesional, directo y sobrio; sin exageraciones ni reseñas inventadas.

## Evidence on Hand

- El catálogo inicial son 33 productos reales en 7 de las 8 categorías (Equipos de oficina sigue vacía), con precios de referencia y fotos de catálogo en los equipos usados (aún no son de la unidad física), que el dueño confirma y completa desde el panel: [docs/product/catalogo-inicial.md](docs/product/catalogo-inicial.md). Los datos de contacto (dirección, teléfono, WhatsApp y correo), el NIT y el logo son los reales.
- No hay testimonios, cifras de clientes ni años de experiencia confirmados: no se inventan.

## Product Principles

1. Precio y producto verdaderos primero: cada producto muestra su precio vigente y su referencia.
2. Una mano y una raya de señal: todo lo importante funciona en un celular de gama media con mala conexión.
3. Cada contacto lleva contexto: los mensajes llegan con lo que el cliente eligió.
4. El dueño mantiene la tienda al día en menos de un minuto, desde cualquier dispositivo.
5. Construir la base una vez: arquitectura lista para vender en línea sin reescribir.

## Accessibility & Inclusion

WCAG 2.2 AA. Nunca se bloquea el zoom. Objetivos táctiles de al menos 44 px. Español de Colombia en todo.
