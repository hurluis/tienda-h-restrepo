import type { Metadata } from "next";
import Link from "next/link";

import {
  CONDITION_DESCRIPTIONS,
  CONDITION_LABELS,
  PRODUCT_CONDITIONS,
} from "@/modules/catalog/presentation";
import { siteUrl } from "@/server/site";
import { routes } from "@/shared/config/routes";
import { staticPageMetadata } from "@/shared/seo/metadata";
import { STORE } from "@/shared/config/store";

import { BusinessDetails, LegalPage } from "../_components/legal-page";

export const metadata: Metadata = staticPageMetadata("terms", siteUrl());

/** Términos y condiciones de la tienda, según el Estatuto del Consumidor (Ley 1480 de 2011). */
export default function TermsPage() {
  return (
    <LegalPage title="Términos y condiciones" effectiveOn={STORE.legal.termsEffectiveOn}>
      <section aria-labelledby="terminos-alcance">
        <h2 id="terminos-alcance">1. Qué regulan estos términos</h2>
        <p>
          Estos términos regulan el uso de esta tienda en línea y los pedidos que haces a través de
          ella. Se aplican junto con el Estatuto del Consumidor (Ley 1480 de 2011), sus decretos
          reglamentarios y las demás normas de Colombia. Si algo de estos términos se opone a la
          ley, prevalece la ley.
        </p>
        <p>
          Puedes ver el catálogo, buscar productos y armar tu carrito sin registrarte. Antes de
          enviar un pedido por WhatsApp te pedimos aceptar de forma expresa estos términos y la{" "}
          <Link href={routes.privacy()}>Política de privacidad</Link>, con una casilla para cada
          documento; sin esa aceptación, la tienda no envía el pedido. Tu navegador recuerda tu
          aceptación durante un año, así que no te la pedimos en cada pedido, salvo que cambiemos
          alguno de los dos documentos.
        </p>
        <p>
          Desde tu primera visita, la tienda mide con Google Analytics cómo se usa, solo como
          estadística. La Política de privacidad explica qué datos registra y cómo evitarlo.
        </p>
      </section>

      <section aria-labelledby="terminos-proveedor">
        <h2 id="terminos-proveedor">2. Quién vende</h2>
        <p>
          La tienda es de {STORE.legal.businessName}, con tienda física en {STORE.city}. Estos son
          los datos para contactarnos:
        </p>
        <BusinessDetails />
      </section>

      <section aria-labelledby="terminos-productos">
        <h2 id="terminos-productos">3. Productos y su información</h2>
        <p>
          Vendemos impresoras y equipos de producción, guillotinas, tóneres y suministros,
          laminadoras, argolladoras y perforadoras, equipos de oficina, artículos de identificación
          y papelería. Cada producto indica su condición:
        </p>
        <ul>
          {PRODUCT_CONDITIONS.map((condition) => (
            <li key={condition}>
              <strong>{CONDITION_LABELS[condition]}:</strong> {CONDITION_DESCRIPTIONS[condition]}
            </li>
          ))}
        </ul>
        <p>
          En los equipos reacondicionados y en los importados de segunda, la ficha describe el
          estado del equipo, por ejemplo el contador de páginas o las piezas cambiadas. Si tienes
          dudas sobre un producto, pregúntanos antes de pedirlo.
        </p>
      </section>

      <section aria-labelledby="terminos-precios">
        <h2 id="terminos-precios">4. Precios</h2>
        <p>
          Los precios están en pesos colombianos e incluyen el IVA. Cuando un producto tiene oferta,
          verás el precio anterior, el precio de oferta y la fecha hasta la que es válida. La oferta
          termina al final de ese día, en hora de Colombia.
        </p>
        <p>
          El precio de tu pedido es el vigente el día en que lo haces y es el que aparece en el
          mensaje del pedido. Si tu compra necesita transporte o instalación, acordamos su costo
          contigo antes de confirmarla.
        </p>
      </section>

      <section aria-labelledby="terminos-pedidos">
        <h2 id="terminos-pedidos">5. Cómo se hace un pedido</h2>
        <ol>
          <li>
            Eliges un producto y pulsas <strong>Pedir por WhatsApp</strong>, o armas tu{" "}
            <Link href={routes.cart()}>carrito</Link> y pulsas{" "}
            <strong>Enviar pedido por WhatsApp</strong>.
          </li>
          <li>
            Si es tu primer pedido, o si cambiamos estos términos o la Política de privacidad desde
            tu última aceptación, la tienda te pide aceptar los dos documentos, con una casilla para
            cada uno, antes de continuar.
          </li>
          <li>
            La tienda arma el pedido con los productos y las cantidades que elegiste y con el precio
            vigente, que calculan nuestros servidores, y abre WhatsApp con un mensaje que incluye
            los productos, las cantidades, los precios y el total.
          </li>
          <li>
            Envías el mensaje y por el chat confirmamos contigo la disponibilidad, la forma de pago
            y la entrega. El pedido queda confirmado cuando lo acordamos en esa conversación.
          </li>
        </ol>
        <p>
          La tienda no guarda los pedidos: el mensaje que nos envías por WhatsApp es el registro de
          tu pedido, con su fecha, los productos y el precio. Consérvalo, porque te sirve para la
          garantía y para cualquier reclamo.
        </p>
        <p>
          En esta tienda no se paga en línea: el pago se acuerda por WhatsApp o en la tienda física.
          Enviar un pedido no te obliga a comprar. Nunca te pediremos contraseñas ni códigos de
          verificación.
        </p>
      </section>

      <section aria-labelledby="terminos-disponibilidad">
        <h2 id="terminos-disponibilidad">6. Disponibilidad y piezas únicas</h2>
        <p>
          La disponibilidad que muestra la tienda puede cambiar mientras haces tu pedido; la
          confirmamos en el chat. Los equipos reacondicionados e importados de segunda suelen ser
          piezas únicas: hay una sola unidad y, cuando se vende, el producto aparece como agotado.
        </p>
        <p>
          Si al confirmar tu pedido un producto ya no está disponible, te avisamos y puedes elegir
          otro o cancelar el pedido sin ningún costo.
        </p>
      </section>

      <section aria-labelledby="terminos-garantia">
        <h2 id="terminos-garantia">7. Garantía</h2>
        <p>
          Todos los productos tienen la garantía legal de calidad, idoneidad y seguridad que exige
          la Ley 1480 de 2011:
        </p>
        <ul>
          <li>
            <strong>Productos nuevos:</strong> tienen la garantía de fábrica, en el plazo y las
            condiciones del fabricante.
          </li>
          <li>
            <strong>Equipos reacondicionados e importados de segunda:</strong> tienen la garantía
            que se informa en la ficha del producto o al confirmar el pedido. Si un equipo usado se
            vende sin garantía, te lo informamos antes de la compra para que lo aceptes de forma
            expresa, como indica el artículo 8 de la Ley 1480 de 2011.
          </li>
        </ul>
        <p>
          Para hacer válida la garantía, escríbenos o visítanos con la factura o con el mensaje del
          pedido que nos enviaste por WhatsApp. Te respondemos dentro de los 15 días hábiles
          siguientes. La garantía no cubre daños por uso indebido, por no seguir las instrucciones
          del equipo o por causas ajenas a la tienda, en los términos del artículo 16 de la misma
          ley.
        </p>
      </section>

      <section aria-labelledby="terminos-retracto">
        <h2 id="terminos-retracto">8. Derecho de retracto</h2>
        <p>
          Si compras a distancia, es decir, si acuerdas la compra por WhatsApp y recibes el producto
          sin venir a la tienda, puedes retractarte dentro de los cinco (5) días hábiles siguientes
          a la entrega (artículo 47 de la Ley 1480 de 2011). Para hacerlo:
        </p>
        <ul>
          <li>Avísanos por escrito, por correo o por WhatsApp, dentro de ese plazo.</li>
          <li>
            Devuelve el producto en las mismas condiciones en que lo recibiste. El transporte de la
            devolución corre por tu cuenta.
          </li>
          <li>
            Te devolvemos todo lo que pagaste, sin descuentos ni retenciones, dentro de los 30 días
            calendario siguientes a tu aviso.
          </li>
        </ul>
        <p>
          El retracto no aplica a las compras que haces en la tienda física ni en los demás casos
          que excluye la ley, como los bienes hechos a la medida de tu pedido.
        </p>
      </section>

      <section aria-labelledby="terminos-reversion">
        <h2 id="terminos-reversion">9. Reversión del pago</h2>
        <p>
          Si pagaste con tarjeta de crédito, débito u otro medio de pago electrónico, puedes pedir
          que se reverse el pago cuando fuiste víctima de fraude, la compra no fue autorizada por
          ti, el producto no llegó, no corresponde a lo que pediste o está defectuoso (artículo 51
          de la Ley 1480 de 2011 y Decreto 587 de 2016).
        </p>
        <p>
          Debes pedirlo dentro de los cinco (5) días hábiles siguientes a la fecha en que conociste
          el problema o recibiste el producto. Avísanos a nosotros y a la entidad que emitió tu
          medio de pago. Si el motivo es un producto defectuoso o distinto, devuélvelo en las mismas
          condiciones en que lo recibiste.
        </p>
      </section>

      <section aria-labelledby="terminos-financiamiento">
        <h2 id="terminos-financiamiento">10. Financiamiento</h2>
        <p>
          Los productos marcados con <strong>Acepta financiamiento</strong> pueden comprarse a
          plazos. Esta etiqueta es informativa: la tienda no calcula cuotas ni aprueba créditos en
          línea. Las condiciones se acuerdan por WhatsApp y están sujetas a la aprobación de quien
          otorgue el crédito.
        </p>
        <p>
          Antes de que aceptes, te informamos por escrito el precio de contado, el valor total a
          pagar, la tasa de interés, el número de cuotas y su valor (artículo 45 de la Ley 1480 de
          2011).
        </p>
      </section>

      <section aria-labelledby="terminos-propiedad">
        <h2 id="terminos-propiedad">11. Propiedad intelectual</h2>
        <p>
          Los textos, fotografías, logotipo y diseño de esta tienda son de{" "}
          {STORE.legal.businessName} o se usan con autorización. No puedes copiarlos ni usarlos con
          fines comerciales sin permiso escrito. Las marcas de los fabricantes pertenecen a sus
          titulares.
        </p>
      </section>

      <section aria-labelledby="terminos-uso">
        <h2 id="terminos-uso">12. Uso de la tienda</h2>
        <p>
          No uses la tienda para enviar pedidos falsos ni para afectar su funcionamiento. Podemos
          cancelar los pedidos que tengan datos falsos o que no correspondan a una compra real.
        </p>
      </section>

      <section aria-labelledby="terminos-pqr">
        <h2 id="terminos-pqr">13. Peticiones, quejas y reclamos</h2>
        <p>
          Puedes enviarnos peticiones, quejas y reclamos por correo a{" "}
          <a href={`mailto:${STORE.email}`}>{STORE.email}</a>, por teléfono al {STORE.phoneDisplay},
          por WhatsApp o en la tienda física. Cuéntanos qué pasó e incluye, si lo tienes, el mensaje
          del pedido que nos enviaste por WhatsApp (su fecha, los productos y el precio) o la
          factura. Te respondemos dentro de los 15 días hábiles siguientes.
        </p>
        <p>
          Si no estás de acuerdo con nuestra respuesta, puedes acudir a la Superintendencia de
          Industria y Comercio (
          <a href="https://www.sic.gov.co" target="_blank" rel="noopener noreferrer">
            www.sic.gov.co
          </a>
          ).
        </p>
      </section>

      <section aria-labelledby="terminos-ley">
        <h2 id="terminos-ley">14. Ley aplicable y cambios</h2>
        <p>
          Estos términos se rigen por las leyes de Colombia. Si los cambiamos, publicamos aquí la
          nueva versión con su fecha de vigencia y te pedimos aceptarla de nuevo en tu próximo
          pedido. Cada pedido se rige por la versión vigente el día en que lo hiciste. El
          tratamiento de tus datos personales se explica en la{" "}
          <Link href={routes.privacy()}>Política de privacidad</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
