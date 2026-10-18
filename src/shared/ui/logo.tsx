import Link from "next/link";

import { routes } from "@/shared/config/routes";

import styles from "./logo.module.css";

const COIL_PATH =
  "M2 24c6 0 14-6 16-13c1.5-5-1-8.5-4-8.5c-3.5 0-5.5 3.5-4.5 7.5c1.3 5.5 7.5 13.5 18.5 14c6 0 14-6 16-13c1.5-5-1-8.5-4-8.5c-3.5 0-5.5 3.5-4.5 7.5c1.3 5.5 7.5 13.5 18.5 14c6 0 14-6 16-13c1.5-5-1-8.5-4-8.5c-3.5 0-5.5 3.5-4.5 7.5c1.3 5.5 7.5 13.5 18.5 14c6 0 14-6 16-13c1.5-5-1-8.5-4-8.5c-3.5 0-5.5 3.5-4.5 7.5c1.3 5.5 7.5 13.5 18.5 14c6 0 14-6 16-13c1.5-5-1-8.5-4-8.5c-3.5 0-5.5 3.5-4.5 7.5c1.3 5.5 7.5 13.5 18.5 14";

/**
 * Logotipo: espiral lima de cinco vueltas sobre la palabra en Archivo condensada.
 * Los colores del degradado son parte del activo de marca (como un archivo de imagen), no tokens de interfaz.
 * ponytail: recreación vectorial; reemplazar por el archivo original del cliente cuando lo entregue.
 * `gradientId` debe ser único en la página si el logo aparece más de una vez.
 */
export function Logo({ name, gradientId = "logo-coil" }: { name: string; gradientId?: string }) {
  return (
    <Link href={routes.home()} className={styles.logo} aria-label={`${name}, ir al inicio`}>
      <svg className={styles.coil} viewBox="0 0 134 28" aria-hidden focusable={false}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b8e86a" />
            <stop offset=".45" stopColor="#96d63e" />
            <stop offset="1" stopColor="#4e8a1e" />
          </linearGradient>
        </defs>
        <path
          d={COIL_PATH}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </svg>
      <span className={styles.word}>{name}</span>
    </Link>
  );
}
