import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useActionState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "./legal-consent-cookie";
import { useLegalConsentGate } from "./use-legal-consent-gate";

function Order() {
  const { onSubmit, notice } = useLegalConsentGate();
  return (
    <>
      <form aria-label="Pedido" onSubmit={onSubmit}>
        <button data-whatsapp-order>Pedir</button>
        <button>Agregar al carrito</button>
      </form>
      {notice}
    </>
  );
}

function ActionOrder({
  action,
  buttonAction,
}: {
  action: (state: null, data: FormData) => Promise<null>;
  buttonAction: boolean;
}) {
  const [, formAction] = useActionState(action, null);
  const { onSubmit, notice } = useLegalConsentGate();
  return (
    <>
      <form onSubmit={onSubmit} action={buttonAction ? undefined : formAction}>
        <input type="hidden" name="quantity" value="3" />
        <button data-whatsapp-order formAction={buttonAction ? formAction : undefined}>
          Pedir
        </button>
      </form>
      {notice}
    </>
  );
}

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value: vi.fn(function (this: HTMLDialogElement) {
      this.open = true;
    }),
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value: vi.fn(function (this: HTMLDialogElement) {
      this.open = false;
    }),
  });
});
afterEach(() => {
  document.cookie = `${LEGAL_CONSENT_COOKIE}=; Max-Age=0; Path=/`;
});

function submit(name = "Pedir") {
  const button = screen.getByRole("button", { name });
  button.focus();
  return fireEvent(
    screen.getByRole("form", { name: "Pedido" }),
    new SubmitEvent("submit", {
      bubbles: true,
      cancelable: true,
      submitter: button,
    }),
  );
}

describe("aceptación al enviar el pedido", () => {
  it.each([false, true])(
    "React no ejecuta la acción antes de aceptar y la reanuda una sola vez (formAction: %s)",
    async (buttonAction) => {
      const action = vi.fn(async (_state: null, _data: FormData) => null);
      render(<ActionOrder action={action} buttonAction={buttonAction} />);
      await userEvent.click(screen.getByRole("button", { name: "Pedir" }));
      expect(screen.getByRole("dialog")).toBeVisible();
      expect(action).not.toHaveBeenCalled();
      for (const checkbox of screen.getAllByRole("checkbox")) await userEvent.click(checkbox);
      await userEvent.click(screen.getByRole("button", { name: "Aceptar y continuar a WhatsApp" }));
      await vi.waitFor(() => expect(action).toHaveBeenCalledOnce());
      expect(action.mock.calls[0]?.[1].get("quantity")).toBe("3");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    },
  );

  it("sin cookie cancela el envío y abre un modal fuera del formulario", () => {
    render(<Order />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(submit()).toBe(false);
    const dialog = screen.getByRole("dialog", { name: "Antes de enviar tu pedido" });
    expect(dialog).toBeVisible();
    expect(dialog.closest("form")).toBeNull();
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
  });

  it("con aceptación vigente no cancela el envío ni abre el aviso", () => {
    document.cookie = `${LEGAL_CONSENT_COOKIE}=${legalConsentValue(CURRENT_LEGAL_VERSIONS)}; Path=/`;
    render(<Order />);
    expect(submit()).toBe(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("agregar al carrito o enviar sin botón no pide aceptación", () => {
    render(<Order />);
    expect(submit("Agregar al carrito")).toBe(true);
    expect(fireEvent.submit(screen.getByRole("form"))).toBe(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("aceptar las dos casillas guarda la cookie y reenvía con el mismo botón", async () => {
    const requestSubmit = vi
      .spyOn(HTMLFormElement.prototype, "requestSubmit")
      .mockImplementation(() => {});
    render(<Order />);
    const button = screen.getByRole("button", { name: "Pedir" });
    submit();
    const accept = screen.getByRole("button", { name: "Aceptar y continuar a WhatsApp" });
    expect(accept).toBeDisabled();
    await userEvent.click(
      screen.getByRole("checkbox", { name: "Acepto los Términos y condiciones" }),
    );
    expect(accept).toBeDisabled();
    await userEvent.click(
      screen.getByRole("checkbox", { name: "Acepto la Política de privacidad" }),
    );
    expect(accept).toBeEnabled();
    await userEvent.click(accept);
    expect(document.cookie).toContain(
      `${LEGAL_CONSENT_COOKIE}=${legalConsentValue(CURRENT_LEGAL_VERSIONS)}`,
    );
    expect(requestSubmit).toHaveBeenCalledExactlyOnceWith(button);
    expect(requestSubmit.mock.instances[0]).toBe(screen.getByRole("form"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it.each(["Cancelar", "Escape"])(
    "%s no guarda ni envía; devuelve el foco y reinicia las casillas",
    async (method) => {
      const requestSubmit = vi
        .spyOn(HTMLFormElement.prototype, "requestSubmit")
        .mockImplementation(() => {});
      render(<Order />);
      submit();
      await userEvent.click(
        screen.getByRole("checkbox", { name: "Acepto los Términos y condiciones" }),
      );
      if (method === "Cancelar")
        await userEvent.click(screen.getByRole("button", { name: method }));
      else fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(document.cookie).not.toContain(LEGAL_CONSENT_COOKIE);
      expect(requestSubmit).not.toHaveBeenCalled();
      expect(screen.getByRole("button", { name: "Pedir" })).toHaveFocus();
      submit();
      for (const checkbox of screen.getAllByRole("checkbox")) expect(checkbox).not.toBeChecked();
    },
  );
});
