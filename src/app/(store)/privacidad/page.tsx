import type { Metadata } from "next";
import Link from "next/link";

import { CART_COOKIE } from "@/server/cart";
import { siteUrl } from "@/server/site";
import { routes } from "@/shared/config/routes";
import { staticPageMetadata } from "@/shared/seo/metadata";
import { STORE } from "@/shared/config/store";
import { LEGAL_CONSENT_COOKIE } from "@/shared/ui/legal-consent-cookie";

import { BusinessDetails, LegalPage } from "../_components/legal-page";

export const metadata: Metadata = staticPageMetadata("privacy", siteUrl());

/**
 * Política de tratamiento de datos personales (Ley 1581 de 2012 y Decreto 1377 de 2013, compilado en
 * el Decreto 1074 de 2015).
 */
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de privacidad y tratamiento de datos personales"
      effectiveOn={STORE.legal.privacyEffectiveOn}
    >
      <section aria-labelledby="privacidad-alcance">
        <h2 id="privacidad-alcance">1. Qué explica esta política</h2>
        <p>
          Esta política explica qué datos personales recogemos, para qué los usamos, con quién los
          compartimos y cómo puedes conocerlos, corregirlos o pedir que los borremos. Cumple la Ley
          1581 de 2012 y el Decreto 1377 de 2013, compilado en el Decreto 1074 de 2015.
        </p>
      </section>

      <section aria-labelledby="privacidad-responsable">
        <h2 id="privacidad-responsable">2. Responsable del tratamiento</h2>
        <p>El responsable de tus datos personales es:</p>
        <BusinessDetails />
      </section>

      <section aria-labelledby="privacidad-datos">
        <h2 id="privacidad-datos">3. Qué datos recogemos y para qué</h2>
        <p>
          <strong>Navegación en la tienda.</strong> Desde tu primera visita, Google Analytics
          registra cómo usas la tienda: las páginas que ves y lo que buscas, el sitio desde el que
          llegaste, tu tipo de dispositivo y de navegador, y la ciudad o región aproximada desde la
          que te conectas. Usamos esa información solo como estadística, para saber qué productos
          interesan y mejorar la tienda. No la usamos para identificarte ni para publicidad. Puedes
          evitar esta medición como se explica en la sección 4.
        </p>
        <p>
          <strong>Solicitud de cotización.</strong> Si llenas el formulario de{" "}
          <Link href={routes.contact()}>contacto</Link>, recogemos tu nombre, celular, correo y, si
          los escribes, tu empresa, el producto que te interesa y tu mensaje. Los usamos para
          responder tu solicitud, enviarte la cotización y contactarte sobre ella por correo,
          teléfono o WhatsApp. Guardamos también la fecha y la hora en que aceptaste estos
          documentos y la versión que aceptaste, como prueba de tu autorización.
        </p>
        <p>
          <strong>Pedidos por WhatsApp.</strong> Antes de abrir WhatsApp, la tienda te pide aceptar
          esta política y los Términos y condiciones, con una casilla para cada documento. Al pedir,
          la tienda arma el mensaje del pedido con los productos, las cantidades y los precios, sin
          pedirte datos personales, y no lo guarda. Cuando nos escribes por WhatsApp, recibimos tu
          nombre de perfil, tu número de celular y lo que nos cuentes, como la dirección de entrega
          o los datos para la factura. Los usamos para atender tu pedido, coordinar el pago y la
          entrega, facturar y responder por la garantía.
        </p>
        <p>
          No pedimos datos sensibles ni vendemos tus datos. Solo te enviaremos ofertas si nos das
          una autorización aparte para eso.
        </p>
      </section>

      <section aria-labelledby="privacidad-cookies">
        <h2 id="privacidad-cookies">4. Cookies</h2>
        <p>
          Las cookies son pequeños archivos que la tienda guarda en tu navegador. Usamos cookies
          técnicas, necesarias para que la tienda funcione, que no guardan datos personales:
        </p>
        <ul>
          <li>
            <strong>{CART_COOKIE}</strong>: guarda los productos y las cantidades de tu carrito
            durante 30 días.
          </li>
          <li>
            <strong>{LEGAL_CONSENT_COOKIE}</strong>: recuerda durante un año que, al enviar un
            pedido, aceptaste los Términos y condiciones y esta política, y en qué versión. Así no
            te lo pedimos en cada pedido.
          </li>
        </ul>
        <p>
          Y usamos cookies de medición de Google Analytics, que se guardan desde tu primera visita
          para obtener las estadísticas de la sección 3:
        </p>
        <ul>
          <li>
            <strong>_ga</strong>: distingue a los visitantes con un número aleatorio, sin tu nombre
            ni tus datos de contacto. Dura dos años.
          </li>
          <li>
            <strong>{"_ga_<identificador>"}</strong>: guarda el estado de tu visita. Dura dos años.
          </li>
        </ul>
        <p>
          Puedes bloquear o borrar las cookies de medición en la configuración de tu navegador, o
          evitar la medición con el{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout?hl=es"
            target="_blank"
            rel="noopener noreferrer"
          >
            complemento de inhabilitación de Google Analytics
          </a>
          ; la tienda sigue funcionando igual. Si bloqueas también las cookies técnicas, el carrito
          no recordará tus productos. No usamos cookies de publicidad.
        </p>
      </section>

      <section aria-labelledby="privacidad-encargados">
        <h2 id="privacidad-encargados">5. Transmisión y transferencia de datos</h2>
        <p>
          Para funcionar, la tienda usa proveedores que tratan datos por cuenta nuestra (encargados)
          y que están fuera de Colombia:
        </p>
        <ul>
          <li>
            <strong>Supabase</strong>, que aloja la base de datos en servidores ubicados en Estados
            Unidos (región us-east-1). Ahí se guardan las solicitudes de cotización; los pedidos no
            se guardan.
          </li>
          <li>
            <strong>Vercel</strong>, que aloja el sitio en Estados Unidos y en su red de servidores.
            Procesa datos técnicos de la conexión, como la dirección IP, para entregar las páginas y
            protegerlas.
          </li>
          <li>
            <strong>Google</strong> (Google Analytics), que procesa en Estados Unidos y en su red de
            servidores los datos de navegación de la sección 3 para entregarnos las estadísticas de
            uso de la tienda.
          </li>
        </ul>
        <p>
          Al aceptar esta política autorizas de forma expresa esta transmisión internacional de tus
          datos. Estos proveedores solo pueden usarlos para prestarnos su servicio. Las
          conversaciones por WhatsApp pasan por los servicios de WhatsApp (Meta), según sus propias
          condiciones.
        </p>
        <p>
          No transferimos tus datos a terceros para que los usen por su cuenta, salvo que una
          autoridad lo ordene conforme a la ley.
        </p>
      </section>

      <section aria-labelledby="privacidad-derechos">
        <h2 id="privacidad-derechos">6. Tus derechos</h2>
        <p>Como titular de tus datos tienes derecho a:</p>
        <ul>
          <li>Conocer, actualizar y rectificar tus datos.</li>
          <li>Pedir prueba de la autorización que nos diste.</li>
          <li>Saber, si lo pides, qué uso les hemos dado.</li>
          <li>
            Revocar la autorización y pedir que suprimamos tus datos, cuando no tengamos un deber
            legal o contractual de conservarlos.
          </li>
          <li>Consultar gratis tus datos.</li>
          <li>
            Presentar quejas ante la Superintendencia de Industria y Comercio, después de haber
            hecho tu consulta o reclamo ante nosotros.
          </li>
        </ul>
      </section>

      <section aria-labelledby="privacidad-procedimiento">
        <h2 id="privacidad-procedimiento">7. Cómo ejercer tus derechos</h2>
        <p>
          Escríbenos a <a href={`mailto:${STORE.email}`}>{STORE.email}</a>, llámanos al{" "}
          {STORE.phoneDisplay} o visítanos en {STORE.address}. Indica tu nombre, el dato de contacto
          que nos diste y qué necesitas.
        </p>
        <ul>
          <li>
            <strong>Consultas</strong> (saber qué datos tenemos y cómo los usamos): te respondemos
            en máximo 10 días hábiles desde que la recibimos. Si no podemos hacerlo en ese plazo, te
            explicamos el motivo y te respondemos en máximo 5 días hábiles más.
          </li>
          <li>
            <strong>Reclamos</strong> (corregir, actualizar o suprimir datos, revocar la
            autorización o avisarnos de un incumplimiento): te respondemos en máximo 15 días hábiles
            desde que lo recibimos. Si no podemos hacerlo en ese plazo, te explicamos el motivo y te
            respondemos en máximo 8 días hábiles más. Si al reclamo le falta información, te la
            pedimos dentro de los 5 días hábiles siguientes; si pasan dos meses sin que nos la
            envíes, entendemos que desististe del reclamo.
          </li>
        </ul>
      </section>

      <section aria-labelledby="privacidad-menores">
        <h2 id="privacidad-menores">8. Menores de edad</h2>
        <p>
          La tienda está dirigida a mayores de edad. No recogemos a sabiendas datos de niños, niñas
          o adolescentes. Si un menor nos escribe, sus datos se tratan respetando sus derechos y con
          la autorización de su representante legal. Si eres padre, madre o representante y crees
          que tenemos datos de un menor a tu cargo, escríbenos y los suprimimos.
        </p>
      </section>

      <section aria-labelledby="privacidad-seguridad">
        <h2 id="privacidad-seguridad">9. Seguridad</h2>
        <p>
          Protegemos tus datos con conexión cifrada (HTTPS), acceso restringido a las personas que
          los necesitan y una base de datos en la que la tienda solo tiene los permisos mínimos para
          funcionar. Si ocurre un incidente que afecte tus datos, te avisamos y lo informamos a la
          Superintendencia de Industria y Comercio, como exige la ley.
        </p>
      </section>

      <section aria-labelledby="privacidad-vigencia">
        <h2 id="privacidad-vigencia">10. Conservación, vigencia y cambios</h2>
        <p>
          Conservamos tus datos mientras sean necesarios para las finalidades de esta política y
          durante el tiempo que exijan las normas, por ejemplo las contables y tributarias.
        </p>
        <p>
          Esta política rige desde la fecha indicada arriba. Si la cambiamos, publicamos aquí la
          nueva versión con su fecha y te pedimos aceptarla de nuevo en tu próximo pedido. Las
          condiciones de compra están en los{" "}
          <Link href={routes.terms()}>Términos y condiciones</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
