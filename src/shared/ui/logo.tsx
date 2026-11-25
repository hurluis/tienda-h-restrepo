import Image from "next/image";
import Link from "next/link";

import { routes } from "@/shared/config/routes";

import styles from "./logo.module.css";

/**
 * Logotipo oficial del cliente: la espiral verde sobre el nombre, sin el fondo (originales en `docs/brand`).
 * Es un activo de marca: no se recolorea, no se separa la espiral del nombre y no se deforma.
 * Ya va reducido a su tamaño de uso (WebP de 440 px para pantallas de alta densidad), sin optimizador.
 */
const LOGO = { src: "/brand/logo-jorge-h-restrepo.webp", width: 440, height: 156 } as const;

export function Logo({ name, loading = "lazy" }: { name: string; loading?: "eager" | "lazy" }) {
  return (
    <Link href={routes.home()} className={styles.logo}>
      <Image
        src={LOGO.src}
        width={LOGO.width}
        height={LOGO.height}
        alt={name}
        loading={loading}
        className={styles.image}
        unoptimized
      />
    </Link>
  );
}
