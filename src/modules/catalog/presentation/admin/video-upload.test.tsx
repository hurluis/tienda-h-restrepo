import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AdminProductDto } from "../../application";

import type {
  ProductChangeState,
  VideoUploadRequestAction,
  VideoUploadRequestResult,
} from "./admin-form-state";
import { VideoSection } from "./video-manager";

const MB = 1_048_576;
const PUBLIC_URL =
  "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/videos/8b6f7a52-2b3e-4a52-9f0a-5c6f2d3a1e10.mp4";
const UPLOAD_URL =
  "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/upload/sign/videos/8b6f7a52-2b3e-4a52-9f0a-5c6f2d3a1e10.mp4?token=abcdefghijklmnop";
const ready: VideoUploadRequestResult = {
  status: "ready",
  uploadUrl: UPLOAD_URL,
  publicUrl: PUBLIC_URL,
};

/** XMLHttpRequest de mentira: la prueba decide cuándo avanza, termina o falla la subida. */
class FakeXhr {
  static all: FakeXhr[] = [];
  upload: { onprogress: ((event: ProgressEvent) => void) | null } = { onprogress: null };
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  ontimeout: (() => void) | null = null;
  onabort: (() => void) | null = null;
  status = 0;
  responseText = "";
  method = "";
  url = "";
  body: FormData | null = null;
  abort = vi.fn(() => this.onabort?.());
  constructor() {
    FakeXhr.all.push(this);
  }
  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }
  send(body: FormData) {
    this.body = body;
  }
  progress(loaded: number, total: number) {
    act(() => this.upload.onprogress?.({ loaded, total, lengthComputable: true } as ProgressEvent));
  }
  finish(status: number, responseText = "") {
    this.status = status;
    this.responseText = responseText;
    act(() => this.onload?.());
  }
}
const lastXhr = () => FakeXhr.all.at(-1);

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
  url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
} as const;

const clip = (name = "Recorrido del taller.mp4", type = "video/mp4", size = 12 * MB) => {
  const file = new File([new Uint8Array(8)], name, { type });
  Object.defineProperty(file, "size", { value: Math.round(size) });
  return file;
};

const saved = vi.fn(
  async (_state: ProductChangeState, _formData: FormData): Promise<ProductChangeState> => ({
    status: "saved",
    error: null,
  }),
);

function setup({
  videos = [],
  available = true,
  request = vi.fn(async () => ready),
}: {
  videos?: AdminProductDto["videos"];
  available?: boolean;
  request?: VideoUploadRequestAction;
} = {}) {
  const user = userEvent.setup({ applyAccept: false });
  const view = render(
    <VideoSection
      product={{ ...base, videos }}
      changeAction={saved}
      requestVideoUploadAction={request}
      videoUploadAvailable={available}
    />,
  );
  const region = screen.getByRole("region", { name: "Videos" });
  const box = () =>
    within(region).getByRole("group", { name: "Subir un video desde tu dispositivo" });
  return {
    user,
    region,
    unmount: view.unmount,
    request: vi.mocked(request),
    box,
    input: () => within(box()).getByLabelText("Elegir un video") as HTMLInputElement,
    choose: (file: File) => user.upload(within(box()).getByLabelText("Elegir un video"), file),
    upload: () =>
      user.click(within(box()).getByRole("button", { name: /^(Subir video|Reintentar)$/ })),
    titleField: () => within(box()).getByRole("textbox", { name: /^Título/ }) as HTMLInputElement,
    rows: () => within(region).queryAllByRole("listitem"),
  };
}

/** Elige el archivo y pulsa "Subir video"; deja la subida a mitad, esperando al navegador. */
async function startUpload(ui: ReturnType<typeof setup>, file = clip()) {
  await ui.choose(file);
  await ui.upload();
  await waitFor(() => expect(lastXhr()).toBeDefined());
  return lastXhr() as FakeXhr;
}

beforeEach(() => {
  FakeXhr.all = [];
  vi.stubGlobal("XMLHttpRequest", FakeXhr);
});

describe("subir un video como archivo: el selector", () => {
  it("ofrece un botón grande que en el celular abre galería y cámara, y en el computador el selector de archivos", () => {
    const ui = setup();
    const input = ui.input();
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("accept", "video/mp4,video/webm");
    // `capture` obligaría a abrir la cámara y quitaría la galería.
    expect(input).not.toHaveAttribute("capture");
    expect(input).not.toHaveAttribute("multiple");
    expect(input.closest("label")).toHaveTextContent("Elegir un video");
    expect(input).toHaveAccessibleDescription(
      "Formato MP4 o WebM, de hasta 50 MB. En el celular elige un video de la galería. En Android también puedes grabarlo con la cámara; los .mov del iPhone no se admiten.",
    );
    expect(ui.box()).not.toHaveTextContent("Subir video");
  });

  it("sin la clave de servicio dice que no está disponible y no ofrece el selector", () => {
    const ui = setup({ available: false });
    expect(ui.box()).toHaveTextContent(
      "La subida de archivos no está disponible en este entorno; pega un enlace.",
    );
    expect(within(ui.box()).queryByLabelText("Elegir un video")).not.toBeInTheDocument();
    // Pegar un enlace sigue funcionando.
    expect(within(ui.region).getByLabelText("Enlace del video")).toBeEnabled();
  });

  it("con 6 videos no deja elegir y lo explica", () => {
    const ui = setup({
      videos: Array.from({ length: 6 }, (_, index) => ({ ...youtube, title: `Video ${index}` })),
    });
    expect(ui.input()).toBeDisabled();
    expect(ui.input()).toHaveAccessibleDescription(/Ya tienes 6 videos, el máximo por producto\./);
    expect(ui.input().closest("label")).toHaveAttribute("aria-disabled", "true");
  });
});

describe("subir un video como archivo: validación antes de subir", () => {
  it("un archivo válido muestra su nombre, su tamaño con el máximo y propone el título sin la extensión", async () => {
    const ui = setup();
    await ui.choose(clip("Recorrido del taller.mp4", "video/mp4", 12.4 * MB));
    expect(ui.box()).toHaveTextContent("Recorrido del taller.mp4");
    expect(ui.box()).toHaveTextContent("12,4 MB (máximo 50 MB)");
    expect(ui.titleField()).toHaveValue("Recorrido del taller");
    expect(ui.titleField()).toHaveAttribute("maxlength", "120");
    expect(within(ui.box()).getByRole("button", { name: "Subir video" })).toBeEnabled();
    expect(within(ui.region).queryByRole("alert")).not.toBeInTheDocument();
    expect(ui.request).not.toHaveBeenCalled();
  });

  it("el título propuesto cabe en el límite del servidor", async () => {
    const ui = setup();
    await ui.choose(clip(`${"x".repeat(200)}.webm`, "video/webm"));
    expect(ui.titleField()).toHaveValue("x".repeat(120));
  });

  it("un .mov del iPhone se rechaza con su propio mensaje, sin pedir permiso", async () => {
    const ui = setup();
    await ui.choose(clip("IMG_2041.MOV", "video/quicktime", 30 * MB));
    expect(await within(ui.region).findByRole("alert")).toHaveTextContent(
      "Los videos .mov del iPhone no se admiten: elige un video en formato MP4 o WebM, o pega un enlace de YouTube o Vimeo.",
    );
    expect(within(ui.box()).queryByRole("button", { name: "Subir video" })).not.toBeInTheDocument();
    expect(ui.request).not.toHaveBeenCalled();
    expect(FakeXhr.all).toHaveLength(0);
  });

  it("un archivo de más de 50 MB dice cuánto pesa y cuál es el máximo", async () => {
    const ui = setup();
    await ui.choose(clip("largo.mp4", "video/mp4", 63.2 * MB));
    expect(await within(ui.region).findByRole("alert")).toHaveTextContent(
      "El video pesa 63,2 MB y el máximo es 50 MB. Elige uno más corto o de menor calidad, o pega un enlace de YouTube o Vimeo.",
    );
    expect(ui.request).not.toHaveBeenCalled();
  });

  it("acepta justo 50 MB", async () => {
    const ui = setup();
    await ui.choose(clip("justo.mp4", "video/mp4", 50 * MB));
    expect(within(ui.region).queryByRole("alert")).not.toBeInTheDocument();
    expect(ui.box()).toHaveTextContent("50 MB (máximo 50 MB)");
  });

  it("un archivo vacío, de otro formato o con la extensión cambiada se explica", async () => {
    const ui = setup();
    await ui.choose(clip("vacio.mp4", "video/mp4", 0));
    expect(await within(ui.region).findByRole("alert")).toHaveTextContent("El archivo está vacío.");
    await ui.choose(clip("manual.pdf", "application/pdf", MB));
    expect(await within(ui.region).findByRole("alert")).toHaveTextContent(
      "Ese tipo de archivo no se admite. Elige un video en formato MP4 o WebM",
    );
    await ui.choose(clip("clip.webm", "video/mp4", MB));
    expect(await within(ui.region).findByRole("alert")).toHaveTextContent(
      "debe terminar en .mp4 o .webm",
    );
    expect(ui.request).not.toHaveBeenCalled();
  });

  it("un .mp4 que el sistema no declaró se acepta por su extensión y se sube con su tipo", async () => {
    const ui = setup();
    await startUpload(ui, clip("grabacion.mp4", ""));
    expect(ui.request).toHaveBeenCalledWith({
      fileName: "grabacion.mp4",
      mimeType: "video/mp4",
      sizeBytes: 12 * MB,
    });
  });

  it("un archivo bueno después de uno malo quita el error", async () => {
    const ui = setup();
    await ui.choose(clip("IMG.mov", "video/quicktime"));
    expect(await within(ui.region).findByRole("alert")).toBeInTheDocument();
    await ui.choose(clip());
    expect(within(ui.region).queryByRole("alert")).not.toBeInTheDocument();
    expect(ui.titleField()).toHaveValue("Recorrido del taller");
  });

  it("si se cierra el selector sin elegir nada, no cambia lo que había", async () => {
    const ui = setup();
    await ui.choose(clip());
    fireEvent.change(ui.input(), { target: { files: [] } });
    expect(ui.box()).toHaveTextContent("Recorrido del taller.mp4");
  });
});

describe("subir un video como archivo: la subida", () => {
  it("pide permiso con los datos del archivo y sube directo a la URL firmada con un PUT", async () => {
    const ui = setup();
    const xhr = await startUpload(ui);
    expect(ui.request).toHaveBeenCalledExactlyOnceWith({
      fileName: "Recorrido del taller.mp4",
      mimeType: "video/mp4",
      sizeBytes: 12 * MB,
    });
    expect(xhr.method).toBe("PUT");
    expect(xhr.url).toBe(UPLOAD_URL);
    const file = xhr.body?.get("") as File;
    expect(file).toBeInstanceOf(Blob);
    expect(file.type).toBe("video/mp4");
  });

  it("muestra el avance con porcentaje y MB, y deja el resto del formulario quieto", async () => {
    const ui = setup({ videos: [youtube] });
    const xhr = await startUpload(ui);
    const bar = await within(ui.box()).findByRole("progressbar", {
      name: "Avance de la subida del video",
    });
    expect(bar).toHaveAttribute("value", "0");
    expect(ui.box()).toHaveTextContent("Subiendo el video…");

    xhr.progress(3 * MB, 12 * MB);
    expect(bar).toHaveAttribute("value", "25");
    expect(ui.box()).toHaveTextContent("25 % · 3 MB de 12 MB");
    xhr.progress(9 * MB, 12 * MB);
    expect(bar).toHaveAttribute("value", "75");
    expect(ui.box()).toHaveTextContent("75 % · 9 MB de 12 MB");

    // Nada se puede duplicar ni guardar mientras tanto.
    expect(ui.input()).toBeDisabled();
    expect(ui.titleField()).toBeDisabled();
    expect(within(ui.region).getByLabelText("Enlace del video")).toBeDisabled();
    expect(within(ui.region).getByRole("button", { name: "Agregar a la lista" })).toBeDisabled();
    expect(within(ui.region).getByRole("button", { name: "Guardar videos" })).toBeDisabled();
    expect(within(ui.region).getByRole("button", { name: "Quitar el video 1" })).toBeDisabled();
    expect(within(ui.region).getByRole("button", { name: "Cancelar" })).toHaveFocus();
    expect(within(ui.box()).queryByRole("button", { name: "Subir video" })).not.toBeInTheDocument();
  });

  it("el avance nunca pasa de 100 % aunque el total de la petición incluya el formulario", async () => {
    const ui = setup();
    const xhr = await startUpload(ui);
    xhr.progress(12 * MB + 300, 12 * MB + 300);
    expect(await within(ui.box()).findByRole("progressbar")).toHaveAttribute("value", "100");
    expect(ui.box()).toHaveTextContent("100 % · 12 MB de 12 MB");
  });

  it("avisa antes de cerrar la página mientras sube, y deja de avisar al terminar", async () => {
    const ui = setup();
    const xhr = await startUpload(ui);
    const during = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(during);
    expect(during.defaultPrevented).toBe(true);

    xhr.finish(200);
    await within(ui.box()).findByText(/Video subido/);
    const after = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });

  it("al terminar confirma, agrega el video a la lista con su título y deja guardar", async () => {
    const ui = setup({ videos: [youtube] });
    const xhr = await startUpload(ui);
    xhr.finish(200);

    await waitFor(() =>
      expect(within(ui.box()).getByRole("status")).toHaveTextContent(
        "Video subido. Recuerda guardar el producto para publicarlo.",
      ),
    );
    expect(ui.rows()).toHaveLength(2);
    expect(ui.rows()[1]).toHaveTextContent("Archivo de video");
    expect(ui.rows()[1]).toHaveTextContent("Recorrido del taller");
    expect(ui.rows()[1]).toHaveTextContent(PUBLIC_URL);
    // El foco vuelve al selector: la confirmación y la vista previa siguen a la vista.
    expect(ui.input()).toHaveFocus();
    expect(within(ui.region).getByText("Hay cambios sin guardar.")).toBeInTheDocument();
    expect(ui.input()).toBeEnabled();
    expect(within(ui.region).getByRole("button", { name: "Guardar videos" })).toBeEnabled();
    expect(within(ui.region).queryByRole("alert")).not.toBeInTheDocument();
    // Una vista previa desde el almacenamiento de la tienda, que se carga solo si se pulsa reproducir.
    expect(within(ui.box()).getByLabelText("Vista previa del video subido")).toHaveAttribute(
      "src",
      PUBLIC_URL,
    );

    await userEvent.click(within(ui.region).getByRole("button", { name: "Guardar videos" }));
    await vi.waitFor(() =>
      expect(
        [...((saved.mock.lastCall?.[1] as FormData).entries() ?? [])]
          .filter(([key]) => key.startsWith("video"))
          .map(([key, value]) => [key, String(value)]),
      ).toEqual([
        ["videoUrl", youtube.url],
        ["videoTitle", youtube.title],
        ["videoUrl", PUBLIC_URL],
        ["videoTitle", "Recorrido del taller"],
      ]),
    );
  });

  it("usa el título que la persona escribió, y vacío deja que el servidor use el nombre del producto", async () => {
    const ui = setup();
    await ui.choose(clip());
    await ui.user.clear(ui.titleField());
    await ui.user.type(ui.titleField(), "  Vista general ");
    await ui.upload();
    await waitFor(() => expect(lastXhr()).toBeDefined());
    lastXhr()?.finish(200);
    expect(await within(ui.region).findByText("Vista general")).toBeInTheDocument();

    await ui.choose(clip("otro.webm", "video/webm"));
    await ui.user.clear(ui.titleField());
    await ui.upload();
    await waitFor(() => expect(FakeXhr.all).toHaveLength(2));
    lastXhr()?.finish(200);
    expect(await within(ui.region).findByText(/Sin título/)).toBeInTheDocument();
  });

  it("Enter en el título sube el video y no guarda el formulario", async () => {
    const ui = setup();
    await ui.choose(clip());
    await ui.user.type(ui.titleField(), "{Enter}");
    await waitFor(() => expect(FakeXhr.all).toHaveLength(1));
    expect(saved).not.toHaveBeenCalled();
  });

  it("no deja subir dos veces a la vez", async () => {
    const ui = setup();
    await startUpload(ui);
    fireEvent.keyDown(ui.titleField(), { key: "Enter" });
    expect(ui.request).toHaveBeenCalledOnce();
    expect(FakeXhr.all).toHaveLength(1);
  });

  it("con 5 videos el sexto sube y entonces ya no deja agregar más", async () => {
    const ui = setup({
      videos: Array.from({ length: 5 }, (_, index) => ({ ...youtube, title: `Video ${index}` })),
    });
    (await startUpload(ui)).finish(200);
    await waitFor(() => expect(ui.rows()).toHaveLength(6));
    expect(ui.input()).toBeDisabled();
    expect(ui.rows()[5]).toHaveFocus();
  });
});

describe("subir un video como archivo: lo que devuelve el servidor se vuelve a comprobar", () => {
  it.each([
    [
      "una subida a otro sitio",
      { uploadUrl: "https://atacante.test/storage/v1/object/upload/sign/videos/a.mp4?token=t" },
    ],
    ["un enlace público de otro sitio", { publicUrl: "https://atacante.test/storage/v1/a.mp4" }],
    [
      "un enlace público que no es un archivo de la tienda",
      { publicUrl: "https://youtu.be/dQw4w9WgXcQ" },
    ],
  ])(
    "con %s no manda el archivo ni muestra nada: da el aviso de preparación",
    async (_name, patch) => {
      const ui = setup({ request: vi.fn(async () => ({ ...ready, ...patch })) });
      await ui.choose(clip());
      await ui.upload();
      expect(await within(ui.region).findByRole("alert")).toHaveTextContent(
        "No se pudo preparar la subida. Revisa la conexión e inténtalo de nuevo.",
      );
      expect(FakeXhr.all).toHaveLength(0);
      expect(ui.rows()).toHaveLength(0);
      expect(
        within(ui.box()).queryByLabelText("Vista previa del video subido"),
      ).not.toBeInTheDocument();
      expect(within(ui.box()).getByRole("button", { name: "Reintentar" })).toHaveFocus();
    },
  );
});

describe("subir un video como archivo: avisos a lectores de pantalla", () => {
  it("hay una sola región viva y su texto cambia en su lugar, sin regiones anidadas", async () => {
    const ui = setup();
    const xhr = await startUpload(ui);
    expect(within(ui.box()).getAllByRole("status")).toHaveLength(1);
    const status = within(ui.box()).getByRole("status");
    expect(status).toHaveTextContent("Subiendo el video…");
    expect(ui.box().querySelector("[aria-live]")).toBeNull();
    expect(status.querySelector("[role=status], [aria-live]")).toBeNull();

    xhr.finish(200);
    await waitFor(() => expect(status).toHaveTextContent("Video subido."));
    expect(within(ui.box()).getAllByRole("status")).toHaveLength(1);
    expect(within(ui.box()).getByRole("status")).toBe(status);
  });
});

describe("subir un video como archivo: cancelar", () => {
  it("cancelar aborta la subida, lo dice y no agrega nada; se puede volver a intentar con el mismo archivo", async () => {
    const ui = setup();
    const xhr = await startUpload(ui);
    xhr.progress(2 * MB, 12 * MB);
    await ui.user.click(within(ui.box()).getByRole("button", { name: "Cancelar" }));

    expect(xhr.abort).toHaveBeenCalledOnce();
    expect(await within(ui.box()).findByRole("status")).toHaveTextContent(
      "Subida cancelada. No se agregó ningún video.",
    );
    expect(ui.rows()).toHaveLength(0);
    expect(within(ui.region).queryByRole("alert")).not.toBeInTheDocument();
    const retry = within(ui.box()).getByRole("button", { name: "Subir video" });
    expect(retry).toHaveFocus();
    expect(ui.titleField()).toHaveValue("Recorrido del taller");

    await ui.user.click(retry);
    await waitFor(() => expect(FakeXhr.all).toHaveLength(2));
  });

  it("cancelar mientras se prepara la subida no llega a mandar el archivo", async () => {
    let answer: (result: VideoUploadRequestResult) => void = () => {};
    const request = vi.fn(
      () => new Promise<VideoUploadRequestResult>((resolve) => (answer = resolve)),
    );
    const ui = setup({ request });
    await ui.choose(clip());
    await ui.upload();
    expect(await within(ui.box()).findByText("Preparando la subida…")).toBeInTheDocument();

    await ui.user.click(within(ui.box()).getByRole("button", { name: "Cancelar" }));
    expect(within(ui.box()).getByRole("button", { name: "Cancelar" })).toBeDisabled();
    expect(ui.box()).toHaveTextContent("Cancelando…");
    await act(async () => answer(ready));

    expect(await within(ui.box()).findByText(/Subida cancelada/)).toBeInTheDocument();
    expect(FakeXhr.all).toHaveLength(0);
    expect(ui.rows()).toHaveLength(0);
  });
});

describe("subir un video como archivo: errores", () => {
  it.each([
    [
      "no hay conexión",
      (xhr: FakeXhr) => act(() => xhr.onerror?.()),
      "Se perdió la conexión y el video no se subió completo. Revisa tu señal e inténtalo de nuevo.",
    ],
    [
      "Storage dice que pesa demasiado",
      (xhr: FakeXhr) => xhr.finish(413),
      "El video pesa 12 MB y el máximo es 50 MB.",
    ],
    [
      "venció el permiso",
      (xhr: FakeXhr) => xhr.finish(403),
      "El permiso para subir este video venció. Pulsa Reintentar para pedir uno nuevo.",
    ],
    [
      "Storage no lo acepta",
      (xhr: FakeXhr) => xhr.finish(500),
      "El almacenamiento no aceptó el video. Inténtalo de nuevo",
    ],
  ])(
    "si %s, lo dice con una alerta, no agrega el video y deja reintentar",
    async (_name, fail, message) => {
      const ui = setup();
      const xhr = await startUpload(ui);
      fail(xhr);
      const alert = await within(ui.region).findByRole("alert");
      expect(alert).toHaveTextContent(message);
      expect(alert).not.toHaveTextContent(/token|supabase|https?:/i);
      expect(ui.rows()).toHaveLength(0);
      expect(within(ui.box()).getByRole("button", { name: "Reintentar" })).toHaveFocus();
      expect(within(ui.region).getByRole("button", { name: "Guardar videos" })).toBeEnabled();
      expect(ui.input()).toBeEnabled();
    },
  );

  it("reintentar pide un permiso nuevo y, si sale bien, agrega el video y quita el error", async () => {
    const ui = setup();
    (await startUpload(ui)).finish(500);
    expect(await within(ui.region).findByRole("alert")).toBeInTheDocument();

    await ui.upload();
    await waitFor(() => expect(FakeXhr.all).toHaveLength(2));
    expect(ui.request).toHaveBeenCalledTimes(2);
    expect(within(ui.region).queryByRole("alert")).not.toBeInTheDocument();
    lastXhr()?.finish(200);
    expect(await within(ui.box()).findByText(/Video subido/)).toBeInTheDocument();
    expect(ui.rows()).toHaveLength(1);
  });

  it.each([
    [
      "el servidor rechaza el archivo",
      { status: "rejected", error: { code: "video_upload.too_large", maxBytes: 50 * MB } },
      "pesa 12 MB y el máximo es 50 MB",
    ],
    [
      "el servidor no tiene la clave",
      { status: "rejected", error: { code: "video_upload.unavailable" } },
      "La subida de archivos no está disponible en este entorno; pega un enlace.",
    ],
    [
      "la solicitud llega alterada",
      { status: "rejected", error: { code: "admin_form.unreadable" } },
      "No pudimos leer la solicitud",
    ],
    [
      "el servidor falla",
      { status: "failed" },
      "No se pudo preparar la subida. Revisa la conexión e inténtalo de nuevo.",
    ],
  ] as const)("si %s, lo dice y no sube nada", async (_name, result, message) => {
    const ui = setup({ request: vi.fn(async () => result) });
    await ui.choose(clip());
    await ui.upload();
    expect(await within(ui.region).findByRole("alert")).toHaveTextContent(message);
    expect(FakeXhr.all).toHaveLength(0);
    expect(within(ui.box()).getByRole("button", { name: "Reintentar" })).toHaveFocus();
  });

  it("si la llamada al servidor se corta, da el aviso genérico", async () => {
    const ui = setup({
      request: vi.fn(async () => {
        throw new Error("Failed to fetch");
      }),
    });
    await ui.choose(clip());
    await ui.upload();
    expect(await within(ui.region).findByRole("alert")).toHaveTextContent(
      "No se pudo preparar la subida.",
    );
    expect(FakeXhr.all).toHaveLength(0);
  });

  it("si se sale del editor con una subida en curso, la cancela", async () => {
    const ui = setup();
    const xhr = await startUpload(ui);
    expect(xhr.abort).not.toHaveBeenCalled();
    // Desmontar el árbol de React es lo que ocurre al pasar a otra página del panel.
    ui.unmount();
    expect(xhr.abort).toHaveBeenCalledOnce();
  });
});
