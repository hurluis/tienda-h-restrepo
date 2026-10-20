import "server-only";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { type AdminDto, parseSessionToken, type SessionToken } from "@/modules/identity";
import { panelRoutes } from "@/shared/config/panel-routes";

import { container } from "./container";
import { errorSummary } from "./error-summary";
import {
  PANEL_SESSION_COOKIE,
  PANEL_SESSION_COOKIE_ATTRIBUTES,
  PANEL_SESSION_MAX_AGE_SECONDS,
} from "./panel-cookie";

/*
 * Sesión del panel (ADR-0020). Se valida en el servidor en cada página y cada acción del panel (sección
 * 3.1.5), nunca dentro de `"use cache"`: la respuesta es de una sola persona.
 */

/**
 * IP del cliente para el límite de intentos: el primer valor de `x-forwarded-for` o, si no viene,
 * `x-real-ip`; vacío si no hay ninguno. En Vercel los pone la plataforma, no el navegador.
 */
export function clientAddress(requestHeaders: Pick<Headers, "get">): string {
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return forwarded !== "" ? forwarded : (requestHeaders.get("x-real-ip")?.trim() ?? "");
}

export async function requestClientAddress(): Promise<string> {
  return clientAddress(await headers());
}

/** Solo desde Server Actions: guarda el token de una sesión recién abierta. */
export async function savePanelSession(token: SessionToken): Promise<void> {
  (await cookies()).set(PANEL_SESSION_COOKIE, token, {
    ...PANEL_SESSION_COOKIE_ATTRIBUTES,
    maxAge: PANEL_SESSION_MAX_AGE_SECONDS,
  });
}

/** Solo desde Server Actions. */
export async function clearPanelSession(): Promise<void> {
  (await cookies()).delete({ name: PANEL_SESSION_COOKIE, ...PANEL_SESSION_COOKIE_ATTRIBUTES });
}

/** El token que trae la cookie, si tiene la forma de uno. */
export async function readPanelSessionToken(): Promise<SessionToken | null> {
  return parseSessionToken((await cookies()).get(PANEL_SESSION_COOKIE)?.value);
}

export interface PanelSession {
  readonly admin: AdminDto;
  readonly token: SessionToken;
}

// Una sola consulta por render aunque la pidan el layout y la página (`cache` de React vive lo que la
// petición). En una Server Action no memoriza: cada acción vuelve a validar. `connection()` deja la
// validación para la petición real: una precarga del enrutador no consulta ni renueva la sesión.
const readPanelSession = cache(async (): Promise<PanelSession | null> => {
  await connection();
  const token = await readPanelSessionToken();
  if (token === null) return null;
  const admin = await container().identity.findCurrentAdmin(token);
  return admin === null ? null : { admin, token };
});

/** La sesión vigente o `null`, sin redirigir (ingreso y barra del panel). */
export async function currentPanelSession(): Promise<PanelSession | null> {
  return readPanelSession();
}

/** La sesión vigente; si no hay, venció o se cerró, lleva al ingreso. */
export async function requireAdmin(): Promise<PanelSession> {
  const session = await readPanelSession();
  if (session === null) redirect(panelRoutes.signIn());
  return session;
}

/**
 * `requireAdmin` para Server Actions: si la base no responde al validar la sesión, devuelve `"failed"` en
 * lugar de lanzar, para que el formulario muestre el aviso genérico y la persona no pierda lo escrito.
 */
export async function requireAdminForAction(): Promise<PanelSession | "failed"> {
  let session: PanelSession | null;
  try {
    session = await readPanelSession();
  } catch (error) {
    console.error("No se pudo validar la sesión del panel", errorSummary(error));
    return "failed";
  }
  if (session === null) redirect(panelRoutes.signIn());
  return session;
}
