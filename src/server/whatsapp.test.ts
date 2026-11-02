import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("./container", () => ({
  container: () => ({
    ordering: { chatLink: (message: string) => `https://wa.me/?text=${message}` },
  }),
}));

const { availabilityChatLink, categoryChatLink, contactChatLink, offersChatLink, searchChatLink } =
  await import("./whatsapp");

describe("enlaces de WhatsApp", () => {
  it("arma el mensaje en el servidor con el nombre de la tienda y sin enlaces a la tienda", async () => {
    expect(await contactChatLink()).toContain("quiero más información");
    const availability = await availabilityChatLink({ name: "Impresora", reference: "IL-4001" });
    expect(availability).toContain("(Ref: IL-4001) aparece agotado");
    expect(availability).not.toContain("/producto/");
    expect(await searchChatLink("tóner")).toContain("Busco tóner");
  });

  it("pregunta por la categoría vacía o por una oferta sin repetir lo que escribió el visitante", async () => {
    expect(await categoryChatLink("Guillotinas")).toContain(
      "Busco algo de la categoría Guillotinas",
    );
    expect(await offersChatLink()).toContain("Busco algo en oferta");
  });
});
