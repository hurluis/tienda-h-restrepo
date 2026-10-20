import { redirect } from "next/navigation";

import { SignInForm } from "@/modules/identity/presentation";
import { signInAction } from "@/server/actions/panel-session-actions";
import { currentPanelSession } from "@/server/panel-session";
import { panelRoutes } from "@/shared/config/panel-routes";

/** Ingreso al panel (sección 3.1). Con una sesión vigente no hay nada que hacer aquí: va a la lista. */
export default async function SignInPage() {
  if ((await currentPanelSession()) !== null) redirect(panelRoutes.home());
  return <SignInForm action={signInAction} />;
}
