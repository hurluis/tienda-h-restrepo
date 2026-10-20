"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { SignInFormState } from "@/modules/identity/presentation";
import { panelRoutes } from "@/shared/config/panel-routes";

import { container } from "../container";
import { errorSummary } from "../error-summary";
import {
  clearPanelSession,
  readPanelSessionToken,
  requestClientAddress,
  savePanelSession,
} from "../panel-session";

// Solo se comprueba que lleguen como texto y sin tamaños absurdos; el caso de uso decide el resto.
const signInSchema = z.object({
  email: z.string().max(1_000),
  password: z.string().max(1_000),
});

/**
 * Ingreso al panel (sección 3.1). La respuesta es la misma exista o no el correo; el límite de intentos lo
 * aplica el autenticador con la IP del cliente. Si abre la sesión, guarda la cookie y lleva a la lista.
 */
export async function signInAction(
  _state: SignInFormState,
  formData: FormData,
): Promise<SignInFormState> {
  const input = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!input.success) return { error: { code: "sign_in.invalid_credentials" }, email: "" };
  const email = input.data.email.trim();
  const client = await requestClientAddress();

  let result;
  try {
    result = await container().identity.signIn({ ...input.data, client });
  } catch (error) {
    console.error("No se pudo verificar el ingreso al panel", errorSummary(error));
    return { error: { code: "sign_in.unavailable" }, email };
  }
  if (!result.ok) return { error: result.error, email };

  await savePanelSession(result.value);
  redirect(panelRoutes.home());
}

/** "Salir": cierra la sesión en el servidor, borra la cookie y vuelve al ingreso. */
export async function signOutAction(): Promise<void> {
  const token = await readPanelSessionToken();
  try {
    await container().identity.signOut(token);
  } catch (error) {
    // La cookie se borra igual: en este navegador la sesión queda cerrada aunque la base no respondiera,
    // y en la base vence sola (12 horas, o 2 sin uso).
    console.error("No se pudo cerrar la sesión del panel", errorSummary(error));
  }
  await clearPanelSession();
  redirect(panelRoutes.signIn());
}
