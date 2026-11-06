# Catálogo inicial

Los 33 productos con los que sale la tienda, que carga `supabase/seed.sql` ([ADR-0021](../adr/0021-videos-categorias-y-condiciones.md)): 10 del primer lote y 23 de la carpeta de productos nuevos del dueño. Este documento es para el dueño: **los precios y los estados de abajo son de referencia** y hay que confirmarlos. La tienda no dice "provisional" en ninguna parte: quien la visita ve estos precios como definitivos, así que conviene corregirlos antes de abrirla al público.

Todos los precios son en pesos colombianos con IVA incluido. Todos los productos entran disponibles, sin oferta, sin destacado y sin financiamiento, con fecha de recibido 2026-10-26 los 10 primeros y 2026-10-31 los 23 nuevos. La tienda no carga videos todavía.

## Productos por categoría

Hay 7 de las 8 categorías con productos; "Equipos de oficina" sigue vacía. En total son 74 fotos.

### Impresoras y producción (7)

| Producto                                 | Referencia  | Categoría               | Estado visible       | Precio (COP) | Provisional | Fotos |
| ---------------------------------------- | ----------- | ----------------------- | -------------------- | ------------ | ----------- | ----- |
| Multifuncional Kyocera ECOSYS MA4000x    | `MA4000X`   | Impresoras y producción | Nuevo                | $ 2.600.000  | Sí          | 3     |
| Multifuncional Kyocera ECOSYS MA5500ifx  | `MA5500IFX` | Impresoras y producción | Nuevo                | $ 6.300.000  | Sí          | 2     |
| Multifuncional Ricoh Aficio MP 301SPF    | `MP301SPF`  | Impresoras y producción | Importada de segunda | $ 1.300.000  | Sí          | 2     |
| Multifuncional Ricoh Aficio MP 4001      | `MP4001`    | Impresoras y producción | Importada de segunda | $ 1.700.000  | Sí          | 1     |
| Multifuncional a color A3 Ricoh MP C2003 | `MPC2003`   | Impresoras y producción | Importada de segunda | $ 3.000.000  | Sí          | 2     |
| Multifuncional Ricoh Aficio MP 5001      | `MP5001`    | Impresoras y producción | Importada de segunda | $ 2.200.000  | Sí          | 1     |
| Impresora LED Ricoh P 502                | `P502`      | Impresoras y producción | Nuevo                | $ 2.500.000  | Sí          | 2     |

### Guillotinas (1)

| Producto                                    | Referencia | Categoría   | Estado visible | Precio (COP) | Provisional | Fotos |
| ------------------------------------------- | ---------- | ----------- | -------------- | ------------ | ----------- | ----- |
| Guillotina cortadora de papel A4 de palanca | `A4-12X10` | Guillotinas | Nuevo          | $ 80.000     | Sí          | 2     |

### Tóneres y suministros (3)

| Producto                                     | Referencia         | Categoría             | Estado visible | Precio (COP) | Provisional | Fotos |
| -------------------------------------------- | ------------------ | --------------------- | -------------- | ------------ | ----------- | ----- |
| Rollos de papel térmico, paquete de 6 rollos | `ROLLO-TERMICO-X6` | Tóneres y suministros | Nuevo          | $ 18.000     | Sí          | 2     |
| Tóner Integral compatible con Ricoh MP 6054  | `INTEGRAL-MP6054`  | Tóneres y suministros | Nuevo          | $ 150.000    | Sí          | 2     |
| Tóner negro compatible con Ricoh MP 3554     | `MP3554-NEGRO`     | Tóneres y suministros | Nuevo          | $ 90.000     | Sí          | 3     |

### Laminadoras (6)

| Producto                                                                         | Referencia         | Categoría   | Estado visible       | Precio (COP) | Provisional | Fotos |
| -------------------------------------------------------------------------------- | ------------------ | ----------- | -------------------- | ------------ | ----------- | ----- |
| Laminadora térmica A3 Yatai YT-320                                               | `YT-320`           | Laminadoras | Nuevo                | $ 330.000    | Sí          | 4     |
| Láminas para plastificado en caliente D911, carta, 125 micras (100 hojas)        | `D9-1`             | Laminadoras | Nuevo                | $ 45.000     | Sí          | 2     |
| Láminas para plastificar cédula Chao Tai, 70 x 100 mm, 175 micras (100 unidades) | `CHAOTAI-70X100`   | Laminadoras | Nuevo                | $ 25.000     | Sí          | 3     |
| Laminadora americana i-LAMi 280, doble carta                                     | `ILAMI-280`        | Laminadoras | Importada de segunda | $ 350.000    | Sí          | 3     |
| Rollo de película para laminación                                                | `ROLLO-LAMINACION` | Laminadoras | Nuevo                | $ 100.000    | Sí          | 2     |
| Rollo de película BOPP de 23 micras x 200 metros                                 | `BOPP-23MIC-200M`  | Laminadoras | Nuevo                | $ 120.000    | Sí          | 2     |

### Argolladoras y perforadoras (2)

| Producto                                                                               | Referencia          | Categoría                   | Estado visible | Precio (COP) | Provisional | Fotos |
| -------------------------------------------------------------------------------------- | ------------------- | --------------------------- | -------------- | ------------ | ----------- | ----- |
| Carátulas Policover para encuadernación, oficio (50 hojas)                             | `POLICOVER-OFICIO`  | Argolladoras y perforadoras | Nuevo          | $ 30.000     | Sí          | 1     |
| Tiras de encuadernación Velobinder tipo americano, 4 pines, 279 mm, negro (100 juegos) | `VELOBINDER-4P-279` | Argolladoras y perforadoras | Nuevo          | $ 65.000     | Sí          | 1     |

### Equipos de oficina (0)

Sin productos todavía: ninguna fuente trae artículos para esta categoría. La tienda la muestra con el aviso y el botón de WhatsApp (ADR-0021).

### Identificación (4)

| Producto                                                                | Referencia         | Categoría      | Estado visible | Precio (COP) | Provisional | Fotos |
| ----------------------------------------------------------------------- | ------------------ | -------------- | -------------- | ------------ | ----------- | ----- |
| Porta escarapela siliconada sencilla JING TAI T-014H, horizontal        | `T-014H`           | Identificación | Nuevo          | $ 3.000      | Sí          | 2     |
| Porta escarapela siliconada doble JING TAI T-017, vertical              | `T-017`            | Identificación | Nuevo          | $ 4.000      | Sí          | 2     |
| Yoyo retráctil porta carnet, colores surtidos                           | `YOYO-RETRACTIL`   | Identificación | Nuevo          | $ 3.000      | Sí          | 3     |
| Papel de carnetización Inks Mark para impresión láser, carta (10 hojas) | `TESLIN-CARTA-X10` | Identificación | Nuevo          | $ 85.000     | Sí          | 1     |

### Papelería (10)

| Producto                                                                  | Referencia                 | Categoría | Estado visible | Precio (COP) | Provisional | Fotos |
| ------------------------------------------------------------------------- | -------------------------- | --------- | -------------- | ------------ | ----------- | ----- |
| Papel fotográfico brillante JoJo A4 200 g (20 hojas)                      | `WG258-154`                | Papelería | Nuevo          | $ 12.000     | Sí          | 3     |
| Transparencias Fulton's para fotocopiadora y láser, carta (100 hojas)     | `168-03-00`                | Papelería | Nuevo          | $ 90.000     | Sí          | 3     |
| Papel fotográfico adhesivo brillante JoJo A4 135 g (20 hojas)             | `JS-2004-1`                | Papelería | Nuevo          | $ 14.000     | Sí          | 2     |
| Papel fotográfico brillante JoJo A4 230 g (20 hojas)                      | `WG-10`                    | Papelería | Nuevo          | $ 15.000     | Sí          | 3     |
| Agenda de bolsillo con lapicero y cierre de botón                         | `AGENDA-BOLSILLO-LAPICERO` | Papelería | Nuevo          | $ 15.000     | Sí          | 3     |
| Agenda mediana de tapa blanda con dibujos en relieve                      | `AGENDA-MEDIANA`           | Papelería | Nuevo          | $ 18.000     | Sí          | 3     |
| Agenda negra de bolsillo con pluma dorada en la tapa                      | `AGENDA-NEGRA-BOLSILLO`    | Papelería | Nuevo          | $ 8.000      | Sí          | 3     |
| Bitácora de espiral con hojas bond, 50 páginas (formato horizontal)       | `BITACORA-BOND-50`         | Papelería | Nuevo          | $ 12.000     | Sí          | 2     |
| Bolsillos protectores de hojas TOPKEY A4, 11 perforaciones (100 unidades) | `TOPKEY-A4-11H-X100`       | Papelería | Nuevo          | $ 18.000     | Sí          | 2     |
| Libreta de bolsillo con espiral superior, colores surtidos                | `LIBRETA-BOLSILLO-ESPIRAL` | Papelería | Nuevo          | $ 2.000      | Sí          | 2     |

El papel fotográfico se vende por paquete de 20 hojas; las láminas, los protectores y las transparencias, por caja o paquete de la cantidad indicada en el nombre. Los precios de los productos nuevos se estimaron sin cotización de proveedor (ver abajo).

## Estados (condiciones)

Cada producto tiene uno de tres estados. El cliente los ve como una insignia en el catálogo y en la ficha, y como filtro.

| Estado               | Qué significa para el cliente                                                  | Productos que lo tienen hoy                         |
| -------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------- |
| Nuevo                | Producto sin uso.                                                              | 28 productos: todos menos los cinco usados de abajo |
| Reacondicionada      | Equipo usado que nuestro taller revisó y restauró antes de ponerlo a la venta. | Ninguno por ahora                                   |
| Importada de segunda | Equipo usado traído de otro país. Puede tener señales de uso.                  | MP301SPF, MP4001, MPC2003, MP5001 e ILAMI-280 (5)   |

- Reacondicionada e Importada de segunda son **piezas únicas**: se vende una unidad y, al venderse, hay que marcarla como Agotada desde el panel.
- La laminadora i-LAMi 280 trae en "Estado del equipo" el texto "Usada, con desgaste visible en la pintura." Se muestra en la ficha; ajústalo cuando la revises.
- La ficha no afirma garantía de fábrica ni revisión en el taller de ningún equipo: eso lo confirmas tú por WhatsApp con cada comprador. Desde el 2026-11-05, por tu pedido, debajo de los botones ya no va la línea "Antes de comprar te confirmamos por WhatsApp el estado y la garantía." sino el aviso "Recibimos todas las tarjetas, débito y crédito.", que también sale en el carrito.
- Los códigos internos siguen siendo `new`, `like_new` y `used`; solo cambiaron los nombres que ve el cliente.

## Cómo se fijaron los precios

Son una referencia, no una cotización.

- **Los 10 primeros** se tomaron de referencias públicas de Colombia de octubre de 2026 y se redondearon a miles. En los usados, además, el precio real depende de cada unidad (contador de páginas, piezas cambiadas), que la tienda no conoce. Confianza baja en el MP 5001 y en la laminadora YT-320.
- **Los 23 nuevos** son una estimación del mercado colombiano de papelería e insumos, redondeada a miles, porque la búsqueda de precios no encontró listados colombianos comparables. Hay que cotizarlos con el proveedor. **Confianza baja**, en especial: tóneres compatibles (`INTEGRAL-MP6054`, `MP3554-NEGRO`), papel de carnetización (`TESLIN-CARTA-X10`), transparencias (`168-03-00`), laminadora usada (`ILAMI-280`), rollos de película (`BOPP-23MIC-200M`, `ROLLO-LAMINACION`: sin medidas confirmadas) y bitácora (`BITACORA-BOND-50`: el precio depende del tamaño).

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
   - **Archivo propio** (`.mp4` o `.webm`, hasta 50 MB): se sube directo desde el panel de la tienda, sin entrar al panel de Supabase (ver el paso 3). No se admiten los `.mov` del iPhone: elige un video MP4 o WebM. Si ya tienes el archivo en el bucket público de Supabase, también puedes pegar su URL pública, que tiene que empezar por `https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/`. Antes de subir videos pesados, revisa los topes de almacenamiento, tamaño por archivo y transferencia del plan en la página de precios de Supabase.
2. En el panel, abre "Editar" en el producto y busca la sección "Videos".
3. Agrega el video de una de dos maneras:
   - **Con un enlace**: en "Agregar un video", pega el enlace en "Enlace del video", escribe un título corto (opcional: si lo dejas vacío se usa el nombre del producto) y pulsa "Agregar a la lista".
   - **Subiendo el archivo**: en "Subir un video desde tu dispositivo", pulsa "Elegir un video" (en el celular elige un video de la galería; en Android también puedes grabarlo con la cámara; los `.mov` del iPhone no se admiten), revisa el título que propone el panel y pulsa "Subir video". Verás una barra de avance y puedes cancelar. Al terminar, el video aparece en la lista; recuerda guardar. Si el panel dice que la subida no está disponible en este entorno, usa un enlace ([ADR-0023](../adr/0023-subida-de-videos-desde-el-panel.md)).
4. Ordena los videos (el primero sale primero después de las fotos) y quita los que sobren.
5. Pulsa "Guardar videos". Hasta que lo hagas, nada se guarda.

Si el panel rechaza un enlace es porque no es de YouTube, de Vimeo ni del almacenamiento de la tienda. Si más adelante quitas un video en YouTube o en Vimeo, el enlace queda roto en la tienda: cámbialo o quítalo desde la misma sección.

## Imágenes descartadas

Las fotos de la carpeta se revisaron una por una; las siguientes no están en la tienda.

| Carpeta                          | Imagen                                                     | Motivo                                                                                                    |
| -------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Policover oficio                 | Foto con los cuatro colores                                | Franja superior borrosa (defecto visible). Se usa la del paquete rojo.                                    |
| Velobinder                       | `1.jpg`                                                    | Solo 250 px, borrosa.                                                                                     |
| Velobinder                       | `2.jpg`                                                    | Lleva el logo de un tercero en una esquina.                                                               |
| Teslin x10                       | Paquete blanco sin rótulo (jpg)                            | No aporta información y trae un texto suelto en la esquina.                                               |
| Láminas carta 125 micras         | Vista en perspectiva                                       | Imprime la medida como 226 x 292 mm, y la vista frontal como 228 x 292 mm: se descartó por inconsistente. |
| Láminas cédula 175 micras        | Paquete blanco sin rótulo (jpg) y bolsas envueltas en film | No se puede asegurar que sean este producto y no muestran rótulo.                                         |
| Laminadora i-LAMi 280            | Primer plano del panel (jpg)                               | Los rótulos del panel (HEATER) no coinciden con los de las otras tres fotos (POWER y MOTOR).              |
| Rollo BOPP                       | Rótulo del rollo (jpg)                                     | Dice 330 mm de ancho, y el nombre de la carpeta dice 35 cm. Mientras no se confirme, no se publica.       |
| Papel fotográfico adhesivo 135 g | `IMG_2152`                                                 | Reverso gris liso sin información.                                                                        |
| Papel fotográfico 200 g          | Paquete "Inkjet Photo Paper"                               | Producto duplicado (ver abajo).                                                                           |
| Agenda con lapicero              | `IMG_2216` y `IMG_2218`                                    | Reverso liso y vista casi igual a la frontal.                                                             |
| Agenda negra de bolsillo         | Foto con faja de otra marca y código QR (jpg), `IMG_2214`  | La faja trae marca y QR ajenos; la otra es el reverso liso.                                               |
| Rollos de papel térmico          | `IMG_2417`                                                 | Casi igual a `IMG_2418`.                                                                                  |
| Tóner MP 3554                    | `IMG_2439`                                                 | Reverso de la caja con advertencias genéricas; no aporta.                                                 |

La foto de la carpeta general de los porta escarapela muestra los dos modelos y quedó como segunda foto de cada uno.

## Carpetas sin producto

Sin ficha ni fotos; no crean productos:

- `Equipos de oficina`, `Guillotinas` e `Impresoras y producción` (categorías vacías en la carpeta nueva; las dos últimas ya tienen productos del primer lote).
- `Laminadoras/laminacion/Matricula` y `Laminadoras/laminacion/Oficio`.
- `Papelería/papel-fotografico-y-papeles-especiales/papel-fotografico/180`.

**Equipos de oficina** sigue sin productos: ninguna fuente trae artículos para ella y no se reclasificó nada. La tienda ya la muestra vacía, con el aviso y el botón de WhatsApp (ADR-0021).

## Duplicados y fichas que no son producto

- **Papel fotográfico JoJo A4 200 g**: es el mismo producto que `WG258-154` (200 g, 20 hojas, brillante, resistente al agua, inyección de tinta). No se creó producto nuevo ni se agregó su foto, porque es otro diseño de empaque ("Inkjet Photo Paper") y mezclarlo con el "Waterproof Glossy" confundiría. El de 230 g sí es un producto nuevo.
- **Porta escarapela siliconada (ficha general)**: describe la familia, no un producto. Salen dos: el sencillo `T-014H` (horizontal) y el doble `T-017` (vertical).

## Textos de las fichas que no se publicaron

Por decisión de la tienda no se publicó nada marcado como inferido, de referencia o sin confirmar: rendimientos, capacidades y espesores del producto original, medidas "típicas", gramajes sin imprimir, sellos de marketing del empaque ("Original - Garantizado", "100% Quality", "Premium") ni garantías o certificaciones. Los tóneres se llaman "compatible con Ricoh MP …" y nunca originales. El código EDP 842174 de la caja del MP 3554 no se publica (el código oficial de Ricoh es otro; hay que confirmarlo). Las marcas o lemas que no son del producto ("Fashion Notebook", "Scribbles That Matter", "Diary", "NOTE BOOK") no se usan: las agendas y libretas se describen por lo que son. Del Teslin solo se dice "Material indicado en el empaque: Teslin".

## Pendientes del dueño

Generales:

1. **Confirmar los precios** de los 33 productos; cotizar los de confianza baja (arriba).
2. **Confirmar el estado de cada unidad**: cuáles son realmente Importada de segunda y si alguna es Reacondicionada, incluida la i-LAMi 280.
3. **Fotos reales de las unidades usadas** (requisito C14): MP 301SPF, MP 4001, MP C2003 y MP 5001. Las actuales son de catálogo y no de la unidad física. La del MP C2003 muestra un rótulo "MP C2503", un modelo hermano. El MP 4001 usa una foto de la misma familia en la que se lee "MP 5001", y el MP 5001 usa esa misma foto.
4. **Referencia interna de la guillotina.** La actual, `A4-12X10`, sale de la leyenda impresa en la caja. Si tienes un código interno, cámbialo en "Editar", sección "Fotos y datos". La dirección de la ficha (URL) no cambia.
5. **Confirmar las definiciones de las condiciones** (la tabla de arriba) y pedir a un abogado que revise los textos: la Ley 1480 de 2011 exige informar claramente cuando un bien es usado o reparado.
6. **Derechos de uso de las fotos.** Las fotos de los equipos del primer lote y las de Velobinder vienen de catálogos; hay que confirmar que se pueden publicar o reemplazarlas por fotos propias.
7. **Tensión y tóner de cada equipo.** La tienda no publica la tensión ni el código del tóner porque cambian según el país de origen; confírmalos en la etiqueta de cada unidad antes de responder por WhatsApp.
8. **Equipos de oficina** sigue vacía: falta cargar su inventario.

Por producto nuevo:

| Referencia                                                                      | Pendiente                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POLICOVER-OFICIO`                                                              | Medida real del tamaño oficio y colores disponibles (la ficha los toma de las fotos).                                                                                                                                    |
| `VELOBINDER-4P-279`                                                             | Foto de la caja real: la que se usa es de catálogo y muestra una carátula y un clip que no vienen incluidos. Confirmar el código de barras, que la ficha lee de la etiqueta pero las fotos de la carpeta no lo muestran. |
| `T-014H`, `T-017`                                                               | Colores disponibles (el empaque del T-017 dice blanco, café y negro; la foto es azul) y si se venden por unidad.                                                                                                         |
| `YOYO-RETRACTIL`                                                                | Si se vende por unidad o por paquete, medidas y largo del cordón.                                                                                                                                                        |
| `TESLIN-CARTA-X10`                                                              | Confirmar con el proveedor que el material es apto para láser y el espesor.                                                                                                                                              |
| `D9-1`                                                                          | Cantidad (la foto frontal dice 100 hojas) y medida (dos fotos imprimen 226 y 228 mm).                                                                                                                                    |
| `ILAMI-280`                                                                     | Voltaje, potencia, calibres admitidos, número de rodillos, ancho útil, estado real y redacción de "Estado del equipo".                                                                                                   |
| `ROLLO-LAMINACION`                                                              | Ancho, largo, calibre y acabado: la ficha no los trae. Confirmar además si es un producto distinto del rollo BOPP.                                                                                                       |
| `BOPP-23MIC-200M`                                                               | Ancho: el nombre de la carpeta dice 35 cm y el rótulo del rollo dice 330 mm.                                                                                                                                             |
| `168-03-00`                                                                     | Nada; confirmar si hay distribuidor distinto del que figura en la caja.                                                                                                                                                  |
| `WG-10`                                                                         | Confirmar que el número de ítem del reverso corresponde a este gramaje.                                                                                                                                                  |
| `AGENDA-BOLSILLO-LAPICERO`, `AGENDA-NEGRA-BOLSILLO`, `LIBRETA-BOLSILLO-ESPIRAL` | Medidas, número de hojas y rayado.                                                                                                                                                                                       |
| `AGENDA-MEDIANA`                                                                | Medidas reales (la faja de una unidad dice A6) y colores disponibles.                                                                                                                                                    |
| `BITACORA-BOND-50`                                                              | Medidas de cada tamaño, gramaje y qué significa "Delta" en el nombre de la carpeta; cuál tamaño se vende al precio indicado.                                                                                             |
| `TOPKEY-A4-11H-X100`                                                            | El nombre de la carpeta dice "carta" y el empaque dice A4: confirmar el formato y si es liso o texturizado.                                                                                                              |
| `ROLLO-TERMICO-X6`                                                              | Ancho, diámetro, metros por rollo y gramaje.                                                                                                                                                                             |
| `INTEGRAL-MP6054`                                                               | **Color del tóner.** La carpeta decía "magenta", pero la MP 6054 es monocromática. No se afirma ningún color. Revisar la etiqueta del cartucho.                                                                          |
| `MP3554-NEGRO`                                                                  | Confirmar el código EDP de la caja (842174) y la marca del fabricante, que no figura.                                                                                                                                    |

## Si hay que volver a cargar la semilla

`supabase/seed.sql` se corre una vez, sobre la base ya limpiada. Volver a correrlo es seguro, pero **devuelve esas 8 categorías y esos 33 productos a los datos de este documento**: pierdes los precios, estados, ofertas, fotos y videos que hayas cambiado en ellos. Los productos que hayas creado tú desde el panel no se tocan. El último bloque ("Productos nuevos") se puede correr por sí solo y solo restablece los 23 productos nuevos.

## Estado de la carga en Supabase

Este estado lo actualiza quien aplique los cambios en el proyecto.

| Paso                                                            | Estado                        |
| --------------------------------------------------------------- | ----------------------------- |
| Migraciones (tabla de videos y limpieza del catálogo de ensayo) | Aplicadas                     |
| `supabase/seed.sql`: 8 categorías y los 10 primeros productos   | Cargados                      |
| `supabase/seed.sql`, bloque "Productos nuevos" (23 productos)   | Cargado (2026-10-31)          |
| Migración del bucket `videos` y clave de servicio (ADR-0023)    | Escrita; pendiente de aplicar |

El bloque nuevo se aplicó solo, en una transacción, sin tocar los 10 primeros (antes se guardó un respaldo en JSON de categorías, productos, fotos y videos, fuera del repositorio). Después de cargarlo, cada uno de los 33 productos de la base coincide con la semilla (misma huella de datos y fotos), hay 0 videos y el asesor de seguridad de Supabase no reporta nada.
