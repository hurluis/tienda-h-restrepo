import "server-only";

import { serverEnv } from "@/shared/infrastructure/env";

/**
 * ponytail: las cotizaciones se guardan en memoria hasta conectar el correo (ADR-0017). En producción se
 * perderían al reiniciar, así que allí no se muestra el formulario ni se reciben datos personales.
 * Al conectar el adaptador de correo en `container.ts`, esta función y su uso desaparecen.
 */
export const quoteFormEnabled = (): boolean => !serverEnv().isProductionDeployment;
