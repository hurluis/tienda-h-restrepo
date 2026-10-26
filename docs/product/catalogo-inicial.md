# Catálogo inicial

Los 10 productos con los que sale la tienda, que carga `supabase/seed.sql` ([ADR-0021](../adr/0021-videos-categorias-y-condiciones.md)). Este documento es para el dueño: **los precios y los estados de abajo son provisionales** y hay que confirmarlos. La tienda no dice "provisional" en ninguna parte: quien la visita ve estos precios como definitivos, así que conviene corregirlos antes de abrirla al público.

Todos los precios son en pesos colombianos con IVA incluido. Todos los productos entran disponibles, sin oferta, sin destacado y sin financiamiento.

## Productos

| Producto                                             | Referencia  | Categoría               | Estado visible       | Precio (COP) | Provisional |
| ---------------------------------------------------- | ----------- | ----------------------- | -------------------- | ------------ | ----------- |
| Multifuncional Kyocera ECOSYS MA4000x                | `MA4000X`   | Impresoras y producción | Nuevo                | $ 2.600.000  | Sí          |
| Multifuncional Kyocera ECOSYS MA5500ifx              | `MA5500IFX` | Impresoras y producción | Nuevo                | $ 6.300.000  | Sí          |
| Multifuncional Ricoh Aficio MP 301SPF                | `MP301SPF`  | Impresoras y producción | Importada de segunda | $ 1.300.000  | Sí          |
| Multifuncional Ricoh Aficio MP 4001                  | `MP4001`    | Impresoras y producción | Importada de segunda | $ 1.700.000  | Sí          |
| Multifuncional a color A3 Ricoh MP C2003             | `MPC2003`   | Impresoras y producción | Importada de segunda | $ 3.000.000  | Sí          |
| Multifuncional Ricoh Aficio MP 5001                  | `MP5001`    | Impresoras y producción | Importada de segunda | $ 2.200.000  | Sí          |
| Impresora LED Ricoh P 502                            | `P502`      | Impresoras y producción | Nuevo                | $ 2.500.000  | Sí          |
| Guillotina cortadora de papel A4 de palanca          | `A4-12X10`  | Guillotinas             | Nuevo                | $ 80.000     | Sí          |
| Laminadora térmica A3 Yatai YT-320                   | `YT-320`    | Laminadoras             | Nuevo                | $ 330.000    | Sí          |
| Papel fotográfico brillante JoJo A4 200 g (20 hojas) | `WG258-154` | Papelería               | Nuevo                | $ 12.000     | Sí          |

El papel se vende por paquete de 20 hojas. Las otras 4 categorías (Tóneres y suministros, Argolladoras y perforadoras, Equipos de oficina e Identificación) no tienen productos todavía: se ven en el menú y muestran un aviso con el botón de WhatsApp (ADR-0021).

## Estados (condiciones)

Cada producto tiene uno de tres estados. El cliente los ve como una insignia en el catálogo y en la ficha, y como filtro.

| Estado               | Qué significa para el cliente                                                  | Productos que lo tienen hoy                               |
| -------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------- |
| Nuevo                | Producto sin uso.                                                              | MA4000X, MA5500IFX, P502, A4-12X10, YT-320, WG258-154 (6) |
| Reacondicionada      | Equipo usado que nuestro taller revisó y restauró antes de ponerlo a la venta. | Ninguno por ahora                                         |
| Importada de segunda | Equipo usado traído de otro país. Puede tener señales de uso.                  | MP301SPF, MP4001, MPC2003, MP5001 (4)                     |

- Reacondicionada e Importada de segunda son **piezas únicas**: se vende una unidad y, al venderse, hay que marcarla como Agotada desde el panel.
- En la ficha, bajo "Sobre este artículo", la línea de garantía dice: "Antes de comprar te confirmamos por WhatsApp el estado y la garantía." La tienda no afirma garantía de fábrica ni revisión en el taller de ningún equipo: eso lo confirmas tú por WhatsApp con cada comprador.
- Los códigos internos siguen siendo `new`, `like_new` y `used`; solo cambiaron los nombres que ve el cliente.

## Cómo se fijaron los precios

Son una referencia, no una cotización. Se tomaron de referencias públicas de Colombia de octubre de 2026 y se redondearon a miles. En los usados, además, el precio real depende de cada unidad (contador de páginas, piezas cambiadas), que la tienda no conoce.

**Confianza baja** en el MP 5001 y en la laminadora YT-320: conviene cotizarlos antes de dejar el precio.

## Cómo corregir precio, estado y disponibilidad

Entra al panel en `/trastienda-k7m2q9` con tu cuenta. Los cambios se ven en la tienda en la siguiente visita.

### Precio

1. En la lista de productos, busca el producto y pulsa su precio (tiene un lápiz al lado).
2. Escribe el precio en pesos, solo números y con IVA incluido (por ejemplo `2600000`).
3. Pulsa "Guardar".

También puedes hacerlo desde "Editar", en la sección "Precio", con "Guardar precio". Si el producto tiene una oferta y el precio nuevo queda por debajo de ella, el panel te avisa y te deja quitar la oferta o ajustarla; nunca la borra en silencio.

### Estado (condición)

1. En la lista, pulsa "Editar" en el producto.
2. En la sección "Condición" elige Nuevo, Reacondicionada o Importada de segunda.
3. Si no es nuevo, aparece "Estado del equipo (opcional)": escribe el contador de páginas, las piezas cambiadas o los detalles estéticos. Se muestra en la ficha.
4. Pulsa "Guardar condición".

### Disponibilidad

- En la lista, "Visible" oculta o muestra el producto en la tienda, y "Agotado" lo deja a la vista pero sin poder pedirlo.
- También en "Editar", sección "Estado en la tienda": Disponible, Agotado u Oculto. Un toque guarda.

## Cómo agregar videos

Cada producto puede tener hasta 6 videos. Se ven en la galería de la ficha después de las fotos y no cargan nada de YouTube ni de Vimeo hasta que el cliente pulsa para reproducirlos.

1. Consigue el enlace del video:
   - **YouTube** (la vía recomendada): sube el video con visibilidad "No listado" y copia su enlace.
   - **Vimeo**: copia el enlace del video.
   - **Archivo propio** (`.mp4` o `.webm`): en el panel de Supabase, abre Storage, sube el archivo a un bucket **público** y copia su URL pública. Tiene que empezar por `https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/`. Antes de subir videos pesados, revisa los topes de almacenamiento, tamaño por archivo y transferencia del plan en la página de precios de Supabase.
2. En el panel, abre "Editar" en el producto y busca la sección "Videos".
3. En "Agregar un video", pega el enlace en "Enlace del video", escribe un título corto (opcional: si lo dejas vacío se usa el nombre del producto) y pulsa "Agregar a la lista".
4. Ordena los videos (el primero sale primero después de las fotos) y quita los que sobren.
5. Pulsa "Guardar videos". Hasta que lo hagas, nada se guarda.

Si el panel rechaza un enlace es porque no es de YouTube, de Vimeo ni del almacenamiento de la tienda. Si más adelante quitas un video en YouTube o en Vimeo, el enlace queda roto en la tienda: cámbialo o quítalo desde la misma sección.

## Pendientes del dueño

1. **Confirmar los precios** de los 10 productos, en especial el MP 5001 y la YT-320 (cotizarlos).
2. **Confirmar el estado de cada unidad**: cuáles son realmente Importada de segunda y si alguna es Reacondicionada.
3. **Foto real del MP 4001.** Hoy usa una foto de catálogo de la misma familia en la que se lee "MP 5001", y el MP 5001 usa esa misma foto.
4. **Fotos reales de las unidades usadas** (requisito C14): MP 301SPF, MP 4001, MP C2003 y MP 5001. Las actuales son de catálogo y no de la unidad física. La del MP C2003 muestra un rótulo "MP C2503", un modelo hermano.
5. **Referencia interna de la guillotina.** La actual, `A4-12X10`, sale de la leyenda impresa en la caja. Si tienes un código interno, cámbialo en "Editar", sección "Fotos y datos". La dirección de la ficha (URL) no cambia.
6. **Confirmar las definiciones de las condiciones** (la tabla de arriba) y pedir a un abogado que revise los textos: la Ley 1480 de 2011 exige informar claramente cuando un bien es usado o reparado.
7. **Derechos de uso de las fotos de catálogo.** Las fotos de los equipos vienen de catálogos; hay que confirmar que se pueden publicar o reemplazarlas por fotos propias.
8. **Tensión y tóner de cada equipo.** La tienda no publica la tensión ni el código del tóner porque cambian según el país de origen; confírmalos en la etiqueta de cada unidad antes de responder por WhatsApp.

## Si hay que volver a cargar la semilla

`supabase/seed.sql` se corre una vez, sobre la base ya limpiada. Volver a correrlo es seguro, pero **devuelve esas 8 categorías y esos 10 productos a los datos de este documento**: pierdes los precios, estados, ofertas, fotos y videos que hayas cambiado en ellos. Los productos que hayas creado tú desde el panel no se tocan.

## Estado de la carga en Supabase

Este estado lo actualiza quien aplique los cambios en el proyecto.

| Paso                                                                      | Estado                                          |
| ------------------------------------------------------------------------- | ----------------------------------------------- |
| Migración `20261026135933_tienda_videos.sql` (tabla de videos)            | Escrita; pendiente de aplicar en el proyecto    |
| Migración `20261026135944_tienda_catalogo_de_ensayo_fuera.sql` (limpieza) | Escrita; pendiente de aplicar en el proyecto    |
| Respaldo en JSON de las filas de ensayo, antes de borrarlas               | Pendiente (lo hace el maestro antes de aplicar) |
| `supabase/seed.sql` (8 categorías y 10 productos)                         | Pendiente de cargar                             |

Mientras no se apliquen, la base de producción sigue con el catálogo de ensayo.
