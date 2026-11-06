import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { AdminProductDto } from "../../application";

import type { ProductChangeState, VideoUploadRequestResult } from "./admin-form-state";
import { VideoSection } from "./video-manager";

const YOUTUBE = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const VIMEO = "https://vimeo.com/76979871";
const FILE = "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/videos/demo.mp4";

const base: AdminProductDto = {
  id: "toner",
  reference: "TN-401",
  slug: "toner-tn-401",
  name: "Tóner negro",
  category: { id: "suministros", name: "Tóner y suministros" },
  condition: "new",
  status: "available",
  image: { src: "/fotos/a.webp", alt: "Tóner negro" },
  price: 289_000,
  currentPrice: 289_000,
  promotion: null,
  featured: null,
  financing: { accepted: false, note: "" },
  conditionNotes: "",
  description: "",
  highlights: [],
  specifications: [],
  images: [{ src: "/fotos/a.webp", alt: "Tóner negro" }],
  videos: [],
  modelKey: null,
  createdOn: "2026-10-10",
};

const youtube = {
  kind: "youtube",
  source: "dQw4w9WgXcQ",
  title: "Cambio de tóner",
  url: YOUTUBE,
} as const;
const vimeo = { kind: "vimeo", source: "76979871", title: "Recorrido", url: VIMEO } as const;
const file = { kind: "file", source: FILE, title: "Demostración", url: FILE } as const;

const saved = vi.fn(
  async (_state: ProductChangeState, _formData: FormData): Promise<ProductChangeState> => ({
    status: "saved",
    error: null,
  }),
);

const noUpload = vi.fn(async (): Promise<VideoUploadRequestResult> => ({ status: "failed" }));

function renderSection(videos: AdminProductDto["videos"] = [], action = saved) {
  render(
    <VideoSection
      product={{ ...base, videos }}
      changeAction={action}
      requestVideoUploadAction={noUpload}
      videoUploadAvailable
    />,
  );
  return screen.getByRole("region", { name: "Videos" });
}

const sent = (action: typeof saved) =>
  [...((action.mock.lastCall?.[1] as FormData | undefined)?.entries() ?? [])].map(
    ([key, value]): [string, string] => [key, String(value)],
  );

const rows = (region: HTMLElement) => within(region).queryAllByRole("listitem");
const addVideo = async (region: HTMLElement, url: string, title = "") => {
  await userEvent.type(within(region).getByLabelText("Enlace del video"), url);
  if (title !== "") await userEvent.type(within(region).getByLabelText(/^Título/), title);
  await userEvent.click(within(region).getByRole("button", { name: "Agregar a la lista" }));
};

describe("videos del producto en el editor del panel", () => {
  it("sin videos muestra un vacío corto y deja agregar", () => {
    const region = renderSection();
    expect(within(region).getByText("Este producto aún no tiene videos.")).toBeInTheDocument();
    expect(rows(region)).toHaveLength(0);
    expect(within(region).getByRole("button", { name: "Guardar videos" })).toBeEnabled();
    expect(within(region).getByRole("button", { name: "Agregar a la lista" })).toBeEnabled();
  });

  it("lista cada video con su título, origen y enlace como texto, sin cargar nada de terceros", () => {
    const region = renderSection([youtube, vimeo, file]);
    const [first, second, third] = rows(region);
    expect(first).toHaveTextContent("Video 1");
    expect(first).toHaveTextContent("YouTube");
    expect(first).toHaveTextContent("Cambio de tóner");
    expect(first).toHaveTextContent(YOUTUBE);
    expect(second).toHaveTextContent("Vimeo");
    expect(third).toHaveTextContent("Archivo de video");
    expect(third).toHaveTextContent(FILE);
    expect(region.querySelector("iframe, video, img, a")).toBeNull();
  });

  it("agrega a la lista sin guardar, avisa que falta guardar y manda los campos en orden", async () => {
    const region = renderSection([youtube]);
    await addVideo(region, VIMEO, "Recorrido");
    expect(saved).not.toHaveBeenCalled();
    expect(rows(region)).toHaveLength(2);
    expect(rows(region)[1]).toHaveTextContent("Vimeo");
    expect(rows(region)[1]).toHaveTextContent("Recorrido");
    expect(within(region).getByLabelText("Enlace del video")).toHaveValue("");
    expect(within(region).getByLabelText("Enlace del video")).toHaveFocus();
    expect(within(region).getByText("Hay cambios sin guardar.")).toBeInTheDocument();
    expect(region).toHaveTextContent("Video 2 agregado a la lista.");

    await userEvent.click(within(region).getByRole("button", { name: "Guardar videos" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual([
        ["productId", "toner"],
        ["change", "videos"],
        ["videoUrl", YOUTUBE],
        ["videoTitle", "Cambio de tóner"],
        ["videoUrl", VIMEO],
        ["videoTitle", "Recorrido"],
      ]),
    );
    expect(await within(region).findByRole("status")).toHaveTextContent("Cambios guardados.");
  });

  it("Enter en un campo agrega a la lista en vez de guardar", async () => {
    const region = renderSection();
    await userEvent.type(within(region).getByLabelText("Enlace del video"), `${YOUTUBE}{Enter}`);
    expect(saved).not.toHaveBeenCalled();
    expect(rows(region)).toHaveLength(1);
    // Sin título, el servidor le pone el nombre del producto: el panel lo dice.
    expect(rows(region)[0]).toHaveTextContent("Sin título");
  });

  it("sin enlace no agrega: lo dice y lleva el foco al campo", async () => {
    const region = renderSection();
    await userEvent.click(within(region).getByRole("button", { name: "Agregar a la lista" }));
    const field = within(region).getByLabelText("Enlace del video");
    expect(rows(region)).toHaveLength(0);
    expect(field).toHaveFocus();
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(within(region).getByText("Pega el enlace del video.")).toBeInTheDocument();
    await userEvent.type(field, "h");
    expect(within(region).queryByText("Pega el enlace del video.")).not.toBeInTheDocument();
  });

  it("un video recién agregado muestra si se va a aceptar", async () => {
    const region = renderSection();
    await addVideo(region, "https://example.com/demo.mp4");
    await addVideo(region, "hola");
    expect(rows(region)[0]).toHaveTextContent("Sitio no admitido");
    expect(rows(region)[1]).toHaveTextContent("Enlace no válido");
  });

  it("los campos limitan el enlace y el título como el servidor", () => {
    const region = renderSection();
    expect(within(region).getByLabelText("Enlace del video")).toHaveAttribute("type", "url");
    expect(within(region).getByLabelText("Enlace del video")).toHaveAttribute("maxlength", "2048");
    expect(within(region).getByLabelText(/^Título/)).toHaveAttribute("maxlength", "120");
  });

  it("ordena y quita, y guarda la lista en ese orden", async () => {
    const region = renderSection([youtube, vimeo, file]);
    expect(within(region).getByRole("button", { name: "Mover el video 1 antes" })).toBeDisabled();
    expect(within(region).getByRole("button", { name: "Mover el video 3 después" })).toBeDisabled();

    await userEvent.click(within(region).getByRole("button", { name: "Mover el video 3 antes" }));
    // El foco sigue al video que se movió, en el mismo botón.
    expect(within(region).getByRole("button", { name: "Mover el video 2 antes" })).toHaveFocus();
    expect(rows(region)[1]).toHaveTextContent("Archivo de video");
    await userEvent.click(within(region).getByRole("button", { name: "Mover el video 2 antes" }));
    expect(within(region).getByRole("button", { name: "Mover el video 1 después" })).toHaveFocus();
    expect(rows(region)[0]).toHaveTextContent("Archivo de video");

    await userEvent.click(within(region).getByRole("button", { name: "Quitar el video 2" }));
    expect(rows(region)).toHaveLength(2);
    expect(rows(region)[1]).toHaveFocus();
    expect(rows(region)[1]).toHaveTextContent("Vimeo");

    await userEvent.click(within(region).getByRole("button", { name: "Guardar videos" }));
    await vi.waitFor(() =>
      expect(sent(saved).filter(([key]) => key.startsWith("video"))).toEqual([
        ["videoUrl", FILE],
        ["videoTitle", "Demostración"],
        ["videoUrl", VIMEO],
        ["videoTitle", "Recorrido"],
      ]),
    );
  });

  it("al quitar el último video, el foco va al campo del enlace y se puede guardar la lista vacía", async () => {
    const region = renderSection([youtube]);
    await userEvent.click(within(region).getByRole("button", { name: "Quitar el video 1" }));
    expect(within(region).getByText("Este producto aún no tiene videos.")).toBeInTheDocument();
    expect(within(region).getByLabelText("Enlace del video")).toHaveFocus();
    await userEvent.click(within(region).getByRole("button", { name: "Guardar videos" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual([
        ["productId", "toner"],
        ["change", "videos"],
      ]),
    );
  });

  it("con 6 videos no deja agregar y lo explica; al quitar uno vuelve a dejar", async () => {
    const region = renderSection(
      Array.from({ length: 5 }, (_, index) => ({ ...youtube, title: `Video ${index}` })),
    );
    await addVideo(region, VIMEO, "El sexto");
    expect(rows(region)).toHaveLength(6);
    // El foco no se pierde con el campo que se deshabilita: va al video que se agregó.
    expect(rows(region)[5]).toHaveFocus();
    const add = within(region).getByRole("button", { name: "Agregar a la lista" });
    expect(add).toBeDisabled();
    expect(add).toHaveAccessibleDescription("Ya tienes 6 videos, el máximo por producto.");
    expect(within(region).getByLabelText("Enlace del video")).toBeDisabled();
    expect(within(region).getByLabelText(/^Título/)).toBeDisabled();
    expect(within(region).getByRole("button", { name: "Guardar videos" })).toBeEnabled();

    await userEvent.click(within(region).getByRole("button", { name: "Quitar el video 6" }));
    expect(within(region).queryByText(/Ya tienes 6 videos/)).not.toBeInTheDocument();
    expect(within(region).getByRole("button", { name: "Agregar a la lista" })).toBeEnabled();
  });

  it("un enlace rechazado se explica en una alerta y el foco va a la fila del video con problema", async () => {
    const rejected = vi.fn(async (): Promise<ProductChangeState> => ({
      status: "rejected",
      error: { code: "admin_product.invalid_video", index: 1, reason: "host_not_allowed" },
    }));
    const region = renderSection([youtube, vimeo, file], rejected);
    await userEvent.click(within(region).getByRole("button", { name: "Guardar videos" }));
    expect(await within(region).findByRole("alert")).toHaveTextContent(
      "El video 2 está en un sitio que la tienda no admite.",
    );
    expect(rows(region)[1]).toHaveFocus();
    expect(rows(region)[1]).toHaveClass(/invalid/);

    // Al cambiar la lista, la marca ya no apunta a un video que cambió de lugar.
    await userEvent.click(within(region).getByRole("button", { name: "Quitar el video 1" }));
    expect(rows(region).some((row) => /invalid/.test(row.className))).toBe(false);
  });

  it("un error sin video concreto no mueve el foco de la lista", async () => {
    const failed = vi.fn(async (): Promise<ProductChangeState> => ({
      status: "failed",
      error: null,
    }));
    const region = renderSection([youtube], failed);
    await userEvent.click(within(region).getByRole("button", { name: "Guardar videos" }));
    expect(await within(region).findByRole("alert")).toHaveTextContent(/No se pudo guardar/);
    expect(rows(region)[0]).not.toHaveFocus();
    expect(rows(region)[0]).not.toHaveClass(/invalid/);
  });

  it("explica de dónde sacar el enlace", () => {
    const region = renderSection();
    expect(region).toHaveTextContent(
      "Pega un enlace de YouTube o Vimeo (recomendado: súbelo como no listado), o el enlace público de un archivo .mp4 o .webm del almacenamiento de la tienda en Supabase. En la ficha se ven después de las fotos y solo se cargan cuando el cliente pulsa reproducir.",
    );
  });
});
