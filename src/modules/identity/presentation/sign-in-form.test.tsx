import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SignInForm } from "./sign-in-form";
import type { SignInFormError, SignInFormState } from "./sign-in-form-state";

/** Server Action de mentira: rechaza con el error dado y devuelve el correo escrito. */
const rejectWith = (error: SignInFormError) =>
  vi.fn(async (_state: SignInFormState, formData: FormData): Promise<SignInFormState> => ({
    error,
    email: String(formData.get("email")),
  }));

async function signIn(email = "duena@tienda.test", password = "una-clave-larga-y-unica") {
  await userEvent.type(screen.getByLabelText("Correo"), email);
  await userEvent.type(screen.getByLabelText("Contraseña"), password);
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
}

describe("SignInForm (sección 3.1)", () => {
  it("pide correo y contraseña con el autocompletado del gestor de contraseñas", () => {
    render(<SignInForm action={rejectWith({ code: "sign_in.invalid_credentials" })} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Panel de administración");
    const email = screen.getByLabelText("Correo");
    expect(email).toHaveAttribute("type", "email");
    expect(email).toHaveAttribute("autocomplete", "username");
    expect(email).toBeRequired();
    const password = screen.getByLabelText("Contraseña");
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveAttribute("autocomplete", "current-password");
    expect(password).toBeRequired();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("el botón del ojo muestra y oculta la contraseña", async () => {
    render(<SignInForm action={rejectWith({ code: "sign_in.invalid_credentials" })} />);
    const reveal = screen.getByRole("button", { name: "Mostrar contraseña" });
    expect(reveal).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(reveal);
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("type", "text");
    expect(reveal).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(reveal);
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("type", "password");
  });

  it("envía correo y contraseña; si fallan, lo anuncia, conserva el correo y enfoca la contraseña", async () => {
    const action = rejectWith({ code: "sign_in.invalid_credentials" });
    render(<SignInForm action={action} />);
    await signIn();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Correo o contraseña incorrectos. Revísalos e inténtalo de nuevo.",
    );
    const formData = action.mock.calls[0]?.[1];
    expect(formData?.get("email")).toBe("duena@tienda.test");
    expect(formData?.get("password")).toBe("una-clave-larga-y-unica");
    expect(screen.getByLabelText("Correo")).toHaveValue("duena@tienda.test");
    expect(screen.getByLabelText("Contraseña")).toHaveFocus();
    expect(screen.getByLabelText("Contraseña")).toHaveAccessibleDescription(
      /Correo o contraseña incorrectos/,
    );
  });

  it("con demasiados intentos dice cuántos minutos esperar", async () => {
    render(
      <SignInForm action={rejectWith({ code: "sign_in.throttled", retryAfterSeconds: 90 })} />,
    );
    await signIn();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Demasiados intentos. Espera 2 minutos e inténtalo de nuevo.",
    );
  });

  it("al enviar vuelve a ocultar la contraseña", async () => {
    render(<SignInForm action={rejectWith({ code: "sign_in.unavailable" })} />);
    await userEvent.click(screen.getByRole("button", { name: "Mostrar contraseña" }));
    await signIn();
    expect(await screen.findByRole("alert")).toHaveTextContent(/No pudimos verificar el ingreso/);
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Mostrar contraseña" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});
