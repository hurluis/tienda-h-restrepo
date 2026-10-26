import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { NewProductState, PhotoUploadResult } from "./admin-form-state";
import { NewProductForm } from "./new-product-form";

const categories = [
  { id: "multifuncionales", slug: "multifuncionales", name: "Multifuncionales" },
  { id: "suministros", slug: "suministros", name: "Tóner y suministros" },
];

const PHOTO_SRC = "/fotos/0f8fad5b-d9cb-469f-a165-70867728950e";

const rejectNameAndPhoto = vi.fn(
  async (_state: NewProductState, _formData: FormData): Promise<NewProductState> => ({
    status: "rejected",
    error: {
      code: "product.invalid",
      issues: [
        { field: "name", code: "product.name_length" },
        { field: "images", code: "product.image_required" },
      ],
    },
  }),
);
const uploaded = vi.fn(async (_formData: FormData): Promise<PhotoUploadResult> => ({
  status: "uploaded",
  src: PHOTO_SRC,
}));

function renderForm(action = rejectNameAndPhoto, uploadPhotoAction = uploaded) {
  render(
    <NewProductForm
      categories={categories}
      action={action}
      uploadPhotoAction={uploadPhotoAction}
      cancelHref="/catalogo"
    />,
  );
}

/** jsdom no decodifica ni dibuja imágenes: se simulan el decodificador y el lienzo. */
function simulateCanvas(type = "image/webp") {
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn(async () => ({ width: 4000, height: 3000, close: vi.fn() })),
  );
  const context = {
    fillStyle: "",
    imageSmoothingQuality: "low",
    fillRect: vi.fn(),
    drawImage: vi.fn(),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) =>
    callback(new Blob([new Uint8Array(100)], { type })),
  );
  return context;
}

const photo = () => new File([new Uint8Array(10)], "equipo.jpg", { type: "image/jpeg" });

describe("producto nuevo (A2)", () => {
  beforeEach(() => {
    rejectNameAndPhoto.mockClear();
    uploaded.mockClear();
  });

  it("pide solo nombre, precio, categoría y fotos; la condición es Nuevo por defecto", () => {
    renderForm();
    expect(screen.getByRole("region", { name: /Datos básicos/ })).toBeInTheDocument();
    expect(screen.getByLabelText("Nuevo")).toBeChecked();
    // La categoría es obligatoria y no viene elegida: así no se crea en una por descuido.
    expect(screen.getByLabelText("Categoría")).toHaveValue("");
    expect(screen.getByLabelText("Referencia")).toHaveAttribute(
      "placeholder",
      "Se genera sola si la dejas vacía",
    );
  });

  it("reduce la foto a 1200 px sobre blanco, la sube y la envía con el producto", async () => {
    const context = simulateCanvas();
    const created = vi.fn(
      async (_state: NewProductState, _formData: FormData): Promise<NewProductState> => ({
        status: "idle",
        error: null,
      }),
    );
    renderForm(created);
    await userEvent.type(screen.getByLabelText("Nombre"), "Tóner negro TN-512");
    await userEvent.type(screen.getByLabelText("Precio (COP, IVA incluido)"), "320000");
    await userEvent.selectOptions(screen.getByLabelText("Categoría"), "suministros");
    await userEvent.upload(screen.getByLabelText("Agregar fotos"), photo());

    expect(await screen.findByRole("img", { name: "Foto 1" })).toBeInTheDocument();
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 1200, 1200);
    expect(context.fillStyle).toBe("#ffffff");
    expect(context.drawImage).toHaveBeenCalledWith(expect.anything(), 0, 150, 1200, 900);
    const sentPhoto = uploaded.mock.lastCall?.[0].get("photo");
    expect(sentPhoto instanceof File && [sentPhoto.type, sentPhoto.name]).toEqual([
      "image/webp",
      "foto.webp",
    ]);

    await userEvent.click(screen.getByRole("button", { name: "Crear producto" }));
    await vi.waitFor(() => expect(created).toHaveBeenCalled());
    const fields = Object.fromEntries(created.mock.lastCall?.[1].entries() ?? []);
    expect(fields).toMatchObject({
      name: "Tóner negro TN-512",
      price: "320000",
      categoryId: "suministros",
      condition: "new",
      reference: "",
      imageSrc: PHOTO_SRC,
    });
  });

  it("muestra los errores en cada campo y lleva el foco al primero, sin borrar lo escrito", async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText("Precio (COP, IVA incluido)"), "320000");
    await userEvent.click(screen.getByRole("button", { name: "Crear producto" }));
    expect(await screen.findByText("Escribe un nombre de 3 a 120 caracteres.")).toBeInTheDocument();
    expect(screen.getByText("Agrega al menos una foto.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveFocus();
    expect(screen.getByLabelText("Precio (COP, IVA incluido)")).toHaveValue("320000");
  });

  it("reacondicionada o importada de segunda pide el estado del equipo", async () => {
    renderForm();
    expect(screen.queryByLabelText(/Estado del equipo/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByLabelText("Importada de segunda"));
    expect(screen.getByLabelText(/Estado del equipo/)).toBeInTheDocument();
  });

  it("si una foto no se puede leer o subir, lo dice y no la agrega", async () => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => {
        throw new Error("formato desconocido");
      }),
    );
    renderForm();
    await userEvent.upload(screen.getByLabelText("Agregar fotos"), photo());
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo leer una de las fotos.");
    expect(uploaded).not.toHaveBeenCalled();
  });

  it("si el servidor rechaza la foto, explica por qué", async () => {
    simulateCanvas();
    const rejected = vi.fn(async (): Promise<PhotoUploadResult> => ({
      status: "rejected",
      error: { code: "photo.unsupported_type" },
    }));
    renderForm(rejectNameAndPhoto, rejected);
    await userEvent.upload(screen.getByLabelText("Agregar fotos"), photo());
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Solo se aceptan fotos JPG, PNG o WebP.",
    );
    expect(screen.queryByRole("img", { name: "Foto 1" })).not.toBeInTheDocument();
  });

  it("si la subida falla por la conexión, lo dice", async () => {
    simulateCanvas("image/png");
    const failing = vi.fn(async (): Promise<PhotoUploadResult> => {
      throw new Error("sin conexión");
    });
    renderForm(rejectNameAndPhoto, failing);
    await userEvent.upload(screen.getByLabelText("Agregar fotos"), photo());
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo subir una de las fotos.",
    );
  });
});
