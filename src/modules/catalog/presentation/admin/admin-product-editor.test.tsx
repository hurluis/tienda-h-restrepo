import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { AdminProductDto } from "../../application";

import type {
  PhotoUploadResult,
  ProductChangeState,
  VideoUploadRequestResult,
} from "./admin-form-state";
import { AdminProductEditor } from "./admin-product-editor";

const product: AdminProductDto = {
  id: "toner",
  reference: "TN-401",
  slug: "toner-tn-401",
  name: "Tóner negro",
  category: { id: "suministros", name: "Tóner y suministros" },
  condition: "like_new",
  status: "available",
  image: { src: "/fotos/a.webp", alt: "Tóner negro" },
  price: 289_000,
  currentPrice: 245_700,
  promotion: {
    price: 245_700,
    startsOn: null,
    endsOn: "2026-10-31",
    status: "active",
    discountPercent: 15,
  },
  featured: null,
  financing: { accepted: false, note: "" },
  conditionNotes: "Contador: 1.200 páginas.",
  description: "Rinde 12.000 páginas.",
  highlights: ["Original", "Alto rendimiento"],
  specifications: [{ label: "Rendimiento", value: "12.000 páginas" }],
  images: [
    { src: "/fotos/a.webp", alt: "Tóner negro" },
    { src: "/fotos/b.webp", alt: "Tóner negro, foto 2" },
  ],
  videos: [
    {
      kind: "youtube",
      source: "dQw4w9WgXcQ",
      title: "Cambio de tóner",
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    },
  ],
  variant: null,
  createdOn: "2026-10-10",
};

const categories = [
  { id: "multifuncionales", slug: "multifuncionales", name: "Multifuncionales" },
  { id: "suministros", slug: "suministros", name: "Tóner y suministros" },
];

const saved = vi.fn(
  async (_state: ProductChangeState, _formData: FormData): Promise<ProductChangeState> => ({
    status: "saved",
    error: null,
  }),
);
const upload = vi.fn(async (_formData: FormData): Promise<PhotoUploadResult> => ({
  status: "failed",
}));

const requestVideoUpload = vi.fn(async (): Promise<VideoUploadRequestResult> => ({
  status: "failed",
}));

function renderEditor(changeAction = saved, overrides: Partial<AdminProductDto> = {}) {
  return render(
    <AdminProductEditor
      product={{ ...product, ...overrides }}
      categories={categories}
      today="2026-10-16"
      changeAction={changeAction}
      uploadPhotoAction={upload}
      requestVideoUploadAction={requestVideoUpload}
      videoUploadAvailable
      variantGroups={[]}
      variantAction={async () => ({ status: "saved", error: null })}
      listHref="/catalogo"
    />,
  );
}

const section = (name: string) => screen.getByRole("region", { name });
const sent = (action: typeof saved) =>
  [...((action.mock.lastCall?.[1] as FormData | undefined)?.entries() ?? [])].map(
    ([key, value]) => [key, String(value)],
  );

describe("editor de producto del panel", () => {
  it("muestra el producto con su referencia, condición y enlace a la ficha pública", () => {
    renderEditor();
    expect(screen.getByRole("heading", { level: 1, name: "Tóner negro" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver en la tienda/ })).toHaveAttribute(
      "href",
      "/producto/toner-tn-401",
    );
    expect(screen.getByRole("link", { name: "Productos" })).toHaveAttribute("href", "/catalogo");
  });

  it("un producto oculto no enlaza a la tienda", () => {
    renderEditor(saved, { status: "hidden" });
    expect(screen.queryByRole("link", { name: /Ver en la tienda/ })).not.toBeInTheDocument();
  });

  it("cambia el estado con un toque (A3, A4)", async () => {
    renderEditor();
    const status = section("Estado en la tienda");
    expect(within(status).getByRole("button", { name: "Disponible" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(within(status).getByRole("button", { name: "Oculto" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual([
        ["productId", "toner"],
        ["change", "status"],
        ["status", "hidden"],
      ]),
    );
    expect(await within(status).findByRole("status")).toHaveTextContent("Cambios guardados.");
  });

  it("muestra la vista previa de la oferta mientras se escribe (A10)", async () => {
    renderEditor();
    const offer = section("Oferta");
    expect(within(offer).getByText(/Oferta vigente: \$ 245\.700 \(-15 %\)/)).toBeInTheDocument();
    await userEvent.click(within(offer).getByLabelText("Porcentaje"));
    const value = within(offer).getByLabelText("Descuento (%)");
    await userEvent.type(value, "20");
    expect(within(offer).getByText("$ 231.200")).toBeInTheDocument();
    expect(within(offer).getByText(/-20 %/)).toBeInTheDocument();
    expect(
      within(offer).getByText(/Termina el 31 de octubre al final del día/),
    ).toBeInTheDocument();
    await userEvent.clear(value);
    await userEvent.type(value, "95");
    expect(
      within(offer).getByText("El descuento debe ser un número entero entre 1 % y 90 %."),
    ).toBeInTheDocument();
  });

  it("guarda la oferta con lo que se vio en la vista previa", async () => {
    renderEditor(saved, { promotion: null, currentPrice: 289_000 });
    const offer = section("Oferta");
    await userEvent.type(within(offer).getByLabelText("Descuento (%)"), "15");
    await userEvent.type(within(offer).getByLabelText("Hasta el"), "2026-10-31");
    await userEvent.click(within(offer).getByRole("button", { name: "Guardar oferta" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual([
        ["productId", "toner"],
        ["change", "promotion"],
        ["discountKind", "percentage"],
        ["discountValue", "15"],
        ["endsOn", "2026-10-31"],
        ["startsOn", ""],
      ]),
    );
    expect(within(offer).queryByRole("button", { name: "Quitar oferta" })).not.toBeInTheDocument();
  });

  it("quita la oferta en cualquier momento (A12)", async () => {
    renderEditor();
    await userEvent.click(within(section("Oferta")).getByRole("button", { name: "Quitar oferta" }));
    await vi.waitFor(() => expect(sent(saved)).toContainEqual(["change", "remove_promotion"]));
  });

  it("si el precio nuevo deja la oferta inválida, explica y ofrece quitarla o ajustarla", async () => {
    const rejected = vi.fn(async (): Promise<ProductChangeState> => ({
      status: "rejected",
      error: {
        code: "product.invalid",
        issues: [{ field: "promotion", code: "promotion.not_a_discount" }],
      },
    }));
    renderEditor(rejected);
    const price = section("Precio");
    const input = within(price).getByLabelText("Precio normal (COP, IVA incluido)");
    await userEvent.clear(input);
    await userEvent.type(input, "200000");
    await userEvent.click(within(price).getByRole("button", { name: "Guardar precio" }));
    expect(await within(price).findByRole("alert")).toHaveTextContent(
      "La oferta debe quedar por debajo del precio normal.",
    );
    expect(within(price).getByRole("link", { name: "Ajustar la oferta" })).toHaveAttribute(
      "href",
      "#oferta",
    );
    expect(within(price).getByRole("button", { name: "Guardar y quitar la oferta" })).toBeEnabled();
    expect(input).toHaveValue("200000");
  });

  it("destaca con fecha de fin opcional (A9) y, destacado, ofrece quitarlo", async () => {
    const { unmount } = renderEditor();
    const featured = section("Destacado en el inicio");
    expect(within(featured).getByText("No está destacado.")).toBeInTheDocument();
    await userEvent.type(within(featured).getByLabelText(/Hasta el/), "2026-10-30");
    await userEvent.click(within(featured).getByRole("button", { name: "Destacar" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual([
        ["productId", "toner"],
        ["change", "feature"],
        ["featuredUntil", "2026-10-30"],
      ]),
    );
    unmount();

    renderEditor(saved, {
      featured: { since: "2026-10-12", until: null, ended: false, onHome: true },
    });
    const current = section("Destacado en el inicio");
    expect(within(current).getByText(/Destacado desde el 12 de octubre/)).toBeInTheDocument();
    await userEvent.click(within(current).getByRole("button", { name: "Quitar destacado" }));
    await vi.waitFor(() => expect(sent(saved)).toContainEqual(["change", "unfeature"]));
  });

  it("un producto agotado no se puede destacar", () => {
    renderEditor(saved, { status: "sold_out" });
    const featured = section("Destacado en el inicio");
    expect(within(featured).getByRole("button", { name: "Destacar" })).toBeDisabled();
    expect(
      within(featured).getByText("Solo se puede destacar un producto disponible."),
    ).toBeInTheDocument();
  });

  it("financiamiento con nota opcional (A11)", async () => {
    renderEditor();
    const financing = section("Financiamiento");
    expect(within(financing).queryByLabelText(/Nota/)).not.toBeInTheDocument();
    await userEvent.click(within(financing).getByLabelText("Acepta financiamiento"));
    await userEvent.type(within(financing).getByLabelText(/Nota/), "Hasta 12 cuotas");
    await userEvent.click(
      within(financing).getByRole("button", { name: "Guardar financiamiento" }),
    );
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual([
        ["productId", "toner"],
        ["change", "financing"],
        ["financingAccepted", "on"],
        ["financingNote", "Hasta 12 cuotas"],
      ]),
    );
  });

  it("condición y estado del equipo (A6): un nuevo no lleva notas", async () => {
    renderEditor();
    const condition = section("Condición");
    expect(within(condition).getByLabelText(/Estado del equipo/)).toHaveValue(
      "Contador: 1.200 páginas.",
    );
    await userEvent.click(within(condition).getByLabelText("Nuevo"));
    expect(within(condition).queryByLabelText(/Estado del equipo/)).not.toBeInTheDocument();
    await userEvent.click(within(condition).getByRole("button", { name: "Guardar condición" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual([
        ["productId", "toner"],
        ["change", "condition"],
        ["condition", "new"],
      ]),
    );
  });

  it("ordena y quita fotos, y guarda los datos con las fotos en ese orden (A1)", async () => {
    renderEditor();
    const details = section("Fotos y datos");
    await userEvent.click(within(details).getByRole("button", { name: "Mover la foto 2 antes" }));
    expect(within(details).getByRole("button", { name: "Mover la foto 1 antes" })).toBeDisabled();
    await userEvent.click(within(details).getByRole("button", { name: "Quitar la foto 2" }));
    await userEvent.click(within(details).getByRole("button", { name: "Guardar fotos y datos" }));
    await vi.waitFor(() => expect(saved).toHaveBeenCalled());
    const fields = sent(saved);
    expect(fields.filter(([key]) => key === "imageSrc")).toEqual([["imageSrc", "/fotos/b.webp"]]);
    expect(fields).toContainEqual(["highlights", "Original\nAlto rendimiento"]);
    expect(fields).toContainEqual(["specifications", "Rendimiento: 12.000 páginas"]);
    expect(fields).toContainEqual(["categoryId", "suministros"]);
  });

  it("guarda los videos desde su propia sección, con su único botón lima (videos)", async () => {
    renderEditor();
    const videos = section("Videos");
    expect(within(videos).getByText("Cambio de tóner")).toBeInTheDocument();
    expect(within(videos).getAllByRole("button", { name: /^Guardar/ })).toHaveLength(1);
    await userEvent.type(
      within(videos).getByLabelText("Enlace del video"),
      "https://vimeo.com/76979871",
    );
    await userEvent.click(within(videos).getByRole("button", { name: "Agregar a la lista" }));
    expect(saved).not.toHaveBeenCalled();
    await userEvent.click(within(videos).getByRole("button", { name: "Guardar videos" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual([
        ["productId", "toner"],
        ["change", "videos"],
        ["videoUrl", "https://www.youtube.com/watch?v=dQw4w9WgXcQ"],
        ["videoTitle", "Cambio de tóner"],
        ["videoUrl", "https://vimeo.com/76979871"],
        ["videoTitle", ""],
      ]),
    );
  });

  it("marca los campos con error, lleva el foco al primero y conserva lo escrito", async () => {
    const rejected = vi.fn(async (): Promise<ProductChangeState> => ({
      status: "rejected",
      error: { code: "admin_product.reference_taken", reference: "MF-4501" },
    }));
    renderEditor(rejected);
    const details = section("Fotos y datos");
    const reference = within(details).getByLabelText("Referencia");
    await userEvent.clear(reference);
    await userEvent.type(reference, "MF-4501");
    await userEvent.click(within(details).getByRole("button", { name: "Guardar fotos y datos" }));
    expect(
      await within(details).findByText(
        "La referencia MF-4501 ya la usa otro producto. Escribe otra.",
      ),
    ).toBeInTheDocument();
    expect(reference).toHaveFocus();
    expect(reference).toHaveAttribute("aria-invalid", "true");
    expect(reference).toHaveValue("MF-4501");
  });

  it("si no se pudo guardar, lo dice y se puede reintentar", async () => {
    const failed = vi.fn(async (): Promise<ProductChangeState> => ({
      status: "failed",
      error: null,
    }));
    renderEditor(failed);
    const financing = section("Financiamiento");
    await userEvent.click(
      within(financing).getByRole("button", { name: "Guardar financiamiento" }),
    );
    expect(await within(financing).findByRole("alert")).toHaveTextContent(/No se pudo guardar/);
  });
});
