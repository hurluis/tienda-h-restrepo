import "server-only";

import { connection } from "next/server";

import {
  composeAvailabilityQuestion,
  composeContactMessage,
  composeSearchQuestion,
} from "@/modules/ordering";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";

import { container } from "./container";
import { siteAbsoluteUrl } from "./site";

/*
 * Enlaces de WhatsApp con el mensaje escrito en el servidor (el número vive en el entorno).
 * En caché: el contenedor se crea con la hora actual y las páginas prerenderizadas no pueden leerla
 * fuera de "use cache".
 */

export async function contactChatLink(): Promise<string> {
  "use cache";
  return container().ordering.chatLink(composeContactMessage(STORE.name));
}

export async function availabilityChatLink(product: {
  readonly name: string;
  readonly reference: string;
  readonly slug: string;
}): Promise<string> {
  "use cache";
  return container().ordering.chatLink(
    composeAvailabilityQuestion(
      {
        name: product.name,
        reference: product.reference,
        url: siteAbsoluteUrl(routes.product(product.slug)),
      },
      STORE.name,
    ),
  );
}

/**
 * Pregunta por una categoría sin productos visibles. En caché: el nombre sale de la lista de categorías
 * de la tienda (ocho), no de lo que escribe el visitante.
 */
export async function categoryChatLink(categoryName: string): Promise<string> {
  "use cache";
  return container().ordering.chatLink(
    composeSearchQuestion(`algo de la categoría ${categoryName}`, STORE.name),
  );
}

/** Pregunta por una oferta cuando no hay ninguna vigente. */
export async function offersChatLink(): Promise<string> {
  "use cache";
  return container().ordering.chatLink(composeSearchQuestion("algo en oferta", STORE.name));
}

/**
 * Sin caché: la búsqueda la escribe el visitante y cada texto distinto crearía su propia entrada.
 * Solo se usa en resultados que ya dependen de la URL; `connection()` lo deja para la petición real.
 */
export async function searchChatLink(search: string): Promise<string> {
  await connection();
  return container().ordering.chatLink(composeSearchQuestion(search, STORE.name));
}
