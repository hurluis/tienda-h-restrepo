import { contactChatLink } from "@/server/whatsapp";
import { STORE } from "@/shared/config/store";
import { buttonClass } from "@/shared/ui/button";
import { ClockIcon, InstagramIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/shared/ui/icons";

import { StoreStatus } from "./store-status";
import styles from "./visit-store.module.css";

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.address)}`;

/**
 * "Visita la tienda en Medellín" del prototipo: estado, dirección, horario, cómo llegar, redes y mapa.
 * `stacked`: mapa debajo del texto (columnas angostas, como en contacto).
 */
export async function VisitStore({
  titleId,
  stacked = false,
}: {
  titleId: string;
  stacked?: boolean;
}) {
  const whatsappHref = await contactChatLink();
  return (
    <div className={`${styles.visit} ${stacked ? "" : styles.split}`}>
      <div>
        <h2 id={titleId} className={styles.title}>
          Visita la tienda en {STORE.city}
        </h2>
        <StoreStatus />
        <dl className={styles.list}>
          <div>
            <dt>
              <PinIcon />
              Dirección
            </dt>
            <dd>
              {STORE.address} <span className={styles.example}>(ejemplo)</span>
            </dd>
          </div>
          <div>
            <dt>
              <ClockIcon />
              Horario
            </dt>
            <dd>
              {STORE.hours.map((slot) => (
                <span key={slot.days} className={styles.line}>
                  {slot.days}, {slot.time}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt>
              <PhoneIcon />
              Teléfono y WhatsApp
            </dt>
            <dd>{STORE.phoneDisplay}</dd>
          </div>
        </dl>
        <div className={styles.buttons}>
          <a className={buttonClass()} href={MAPS_URL} target="_blank" rel="noopener noreferrer">
            <PinIcon />
            Cómo llegar
          </a>
          <a
            className={buttonClass({ variant: "outline" })}
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon />
            WhatsApp
          </a>
        </div>
        <p className={styles.socialLabel}>Redes sociales</p>
        <div className={styles.buttons}>
          <a
            className={buttonClass({ variant: "outline" })}
            href={STORE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <InstagramIcon />
            Instagram
          </a>
        </div>
      </div>
      <figure className={styles.map}>
        <svg
          viewBox="0 0 340 220"
          role="img"
          aria-label={`Ubicación: ${STORE.address}. ${STORE.directions}.`}
        >
          <path d="M0 40H340M0 180H340M30 0V220M310 0V220" className={styles.minor} />
          <path d="M100 0V220M240 0V220" className={styles.street} />
          <path d="M0 110H340" className={styles.avenue} />
          <path d="M0 110H340" className={styles.lane} />
          <text x="12" y="96" className={styles.labelMain}>
            CALLE 10
          </text>
          <text x="108" y="22" className={styles.label}>
            CRA 38
          </text>
          <text x="248" y="22" className={styles.label}>
            CRA 39
          </text>
          <path d="M106 145H226M106 140V150M226 140V150" className={styles.measure} />
          <text x="166" y="165" className={styles.measureText} textAnchor="middle">
            90 m
          </text>
          <g transform="translate(226 76)">
            <path
              d="M0 34s-15-13-15-25a15 15 0 0 1 30 0c0 12-15 25-15 25z"
              className={styles.pin}
            />
            <circle cy="9" r="5.5" className={styles.pinDot} />
          </g>
          <text x="226" y="60" className={styles.address} textAnchor="middle">
            # 38-90
          </text>
        </svg>
      </figure>
    </div>
  );
}
