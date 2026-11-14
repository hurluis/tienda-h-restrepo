import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ImageDto, VideoDto } from "../application";

import { ProductGallery } from "./product-gallery";

// jsdom no implementa <dialog> modal: abrir y cerrar bastan, con el evento `close` que escucha React.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new Event("close"));
};

const photos: ImageDto[] = [
  { src: "/images/productos/impresora-led-ricoh-p-502/01.webp", alt: "Impresora LED" },
  { src: "/images/productos/impresora-led-ricoh-p-502/02.webp", alt: "Impresora LED" },
];

const FILE_URL = "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/v/mf.mp4";
const youtube: VideoDto = {
  kind: "youtube",
  source: "M7lc1UVf-VE",
  title: "Demostración en YouTube",
};
const vimeo: VideoDto = { kind: "vimeo", source: "76979871", title: "Demostración en Vimeo" };
const file: VideoDto = { kind: "file", source: FILE_URL, title: "Equipo funcionando" };

/** Ancho de una diapositiva en estas pruebas: el índice de la diapositiva es `scrollLeft / 100`. */
const SLIDE_WIDTH = 100;

let scrollTo: ReturnType<typeof vi.fn>;
let play: ReturnType<typeof vi.spyOn>;
let pause: ReturnType<typeof vi.spyOn>;

function stubBrowser(reducedMotion = false) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reducedMotion, media: query }));
  scrollTo = vi.fn();
  // jsdom no implementa el desplazamiento ni mide diapositivas: se simulan las dos cosas.
  Object.defineProperty(HTMLElement.prototype, "scrollTo", {
    value: scrollTo,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    get: () => SLIDE_WIDTH,
    configurable: true,
  });
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
}

beforeEach(() => stubBrowser());

afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, "scrollTo");
  Reflect.deleteProperty(HTMLElement.prototype, "clientWidth");
});

/** Deslizar hasta la diapositiva `index` (el navegador avisa con un evento `scroll`). */
const swipeTo = (track: HTMLElement, index: number) =>
  fireEvent.scroll(track, { target: { scrollLeft: index * SLIDE_WIDTH } });

const trackOf = () => screen.getByLabelText(/del producto$/);

describe("ProductGallery con videos", () => {
  it("antes de pulsar no hay iframe, ni video, ni una sola dirección de terceros en la página", () => {
    const { container } = render(
      <ProductGallery
        title="Impresora LED Ricoh P 502"
        images={photos}
        videos={[youtube, vimeo, file]}
      />,
    );
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("video")).toBeNull();
    for (const host of ["youtube", "ytimg", "vimeo.com", "supabase.co", "mf.mp4"]) {
      expect(container.innerHTML).not.toContain(host);
    }
  });

  it("cada video es una fachada con su origen, su título y un botón de reproducir en español", () => {
    render(
      <ProductGallery
        title="Impresora LED Ricoh P 502"
        images={photos}
        videos={[youtube, vimeo, file]}
      />,
    );
    expect(screen.getByText("YouTube")).toBeInTheDocument();
    expect(screen.getByText("Vimeo")).toBeInTheDocument();
    expect(screen.getByText("Video")).toBeInTheDocument();
    expect(screen.getByText("Equipo funcionando")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reproducir video: Demostración en YouTube" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Video 2 de 3" })).toBeInTheDocument();
    expect(trackOf()).toHaveAccessibleName("Fotos y videos del producto");
  });

  it("al pulsar un video de YouTube aparece su iframe de youtube-nocookie, con permisos y sin referer cruzado", async () => {
    const { container } = render(
      <ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[youtube]} />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Demostración en YouTube" }),
    );
    const frame = container.querySelector("iframe");
    expect(frame).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?autoplay=1&rel=0&playsinline=1",
    );
    expect(frame).toHaveAttribute("title", "Demostración en YouTube");
    expect(frame).toHaveAttribute(
      "allow",
      "autoplay; encrypted-media; picture-in-picture; fullscreen",
    );
    expect(frame).toHaveAttribute("allowfullscreen");
    expect(frame).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    expect(frame).toHaveAttribute("loading", "lazy");
    expect(frame).toHaveFocus();
    expect(screen.queryByRole("button", { name: /Reproducir video/ })).not.toBeInTheDocument();
  });

  it("un video de Vimeo se abre con dnt=1", async () => {
    const { container } = render(
      <ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[vimeo]} />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Demostración en Vimeo" }),
    );
    expect(container.querySelector("iframe")).toHaveAttribute(
      "src",
      "https://player.vimeo.com/video/76979871?autoplay=1&dnt=1",
    );
  });

  it("un archivo se abre en un <video> con controles, en línea y precargando solo los metadatos, y empieza al pulsar", async () => {
    const { container } = render(
      <ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[file]} />,
    );
    expect(play).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Equipo funcionando" }),
    );
    const video = container.querySelector("video");
    expect(video).toHaveAttribute("src", FILE_URL);
    expect(video?.controls).toBe(true);
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("preload", "metadata");
    expect(video).toHaveAttribute("aria-label", "Equipo funcionando");
    expect(video).not.toHaveAttribute("autoplay");
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("cambiar de miniatura detiene el video: el reproductor se desmonta y vuelve la fachada", async () => {
    const { container } = render(
      <ProductGallery
        title="Impresora LED Ricoh P 502"
        images={photos}
        videos={[youtube, vimeo]}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Demostración en YouTube" }),
    );
    expect(container.querySelector("iframe")).not.toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Ver foto 1" }));
    expect(container.querySelector("iframe")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Reproducir video: Demostración en YouTube" }),
    ).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: "smooth" });
  });

  it("deslizar a otra diapositiva también lo detiene, y al volver no se reproduce solo", async () => {
    const { container } = render(
      <ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[file]} />,
    );
    swipeTo(trackOf(), 2);
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Equipo funcionando" }),
    );
    expect(container.querySelector("video")).not.toBeNull();

    swipeTo(trackOf(), 1);
    expect(container.querySelector("video")).toBeNull();

    swipeTo(trackOf(), 2);
    expect(container.querySelector("video")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Reproducir video: Equipo funcionando" }),
    ).toBeInTheDocument();
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("al irse a otra página (Next oculta la ficha) el video se calla y al volver no suena solo", async () => {
    const gallery = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <ProductGallery
          title="Impresora LED Ricoh P 502"
          images={photos}
          videos={[youtube, file]}
        />
      </Activity>
    );
    const { container, rerender } = render(gallery("visible"));
    swipeTo(trackOf(), 3);
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Equipo funcionando" }),
    );
    expect(play).toHaveBeenCalledTimes(1);

    rerender(gallery("hidden"));
    expect(pause).toHaveBeenCalled();

    rerender(gallery("visible"));
    expect(container.querySelector("video")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Reproducir video: Equipo funcionando" }),
    ).toBeInTheDocument();
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("un pequeño desplazamiento dentro de la misma diapositiva no detiene el video", async () => {
    const { container } = render(
      <ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[youtube]} />,
    );
    swipeTo(trackOf(), 2);
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Demostración en YouTube" }),
    );
    fireEvent.scroll(trackOf(), { target: { scrollLeft: 2 * SLIDE_WIDTH + 10 } });
    expect(container.querySelector("iframe")).not.toBeNull();
  });

  it("las flechas y las miniaturas recorren fotos y videos por igual; la actual lleva aria-current", async () => {
    render(
      <ProductGallery
        title="Impresora LED Ricoh P 502"
        images={photos}
        videos={[youtube, vimeo]}
      />,
    );
    const thumb = (name: string) => screen.getByRole("button", { name });
    expect(thumb("Ver foto 1")).toHaveAttribute("aria-current", "true");
    expect(thumb("Ver video 1: Demostración en YouTube")).toHaveAttribute("aria-current", "false");

    swipeTo(trackOf(), 3);
    expect(thumb("Ver video 2: Demostración en Vimeo")).toHaveAttribute("aria-current", "true");
    expect(thumb("Ver foto 1")).toHaveAttribute("aria-current", "false");

    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 2 * SLIDE_WIDTH, behavior: "smooth" });
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    // Ya está en la última: la flecha da la vuelta a la primera.
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: "smooth" });
    await userEvent.click(thumb("Ver video 1: Demostración en YouTube"));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 2 * SLIDE_WIDTH, behavior: "smooth" });
  });

  it("antes de la primera la flecha va a la última: no tiene tope", async () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[youtube]} />);
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 2 * SLIDE_WIDTH, behavior: "smooth" });
  });

  it("la miniatura de un video es un recuadro con un ícono de reproducir, sin foto", () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[youtube]} />);
    const thumb = screen.getByRole("button", { name: "Ver video 1: Demostración en YouTube" });
    expect(thumb.querySelector("svg")).not.toBeNull();
    expect(thumb.querySelector("img")).toBeNull();
  });

  it("con movimiento reducido el desplazamiento es inmediato", async () => {
    stubBrowser(true);
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[youtube]} />);
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(scrollTo).toHaveBeenCalledWith({ left: SLIDE_WIDTH, behavior: "auto" });
  });
});

describe("ProductGallery sin videos", () => {
  it("se ve y se nombra como antes: solo fotos, la primera con prioridad (LCP) y sin leyenda ilustrativa", () => {
    const { container } = render(
      <ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[]} />,
    );
    expect(trackOf()).toHaveAccessibleName("Fotos del producto");
    expect(screen.getByRole("button", { name: "Foto anterior" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Foto siguiente" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver foto 2" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /video/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/ilustrativa/i)).not.toBeInTheDocument();

    const slide = within(trackOf()).getAllByRole("img");
    expect(slide[0]).toHaveAttribute("alt", "Impresora LED Ricoh P 502, foto 1 de 2");
    expect(slide[0]).toHaveAttribute("loading", "eager");
    expect(slide[0]).toHaveAttribute("fetchpriority", "high");
    expect(slide[1]).toHaveAttribute("loading", "lazy");
    expect(container.querySelector("iframe, video")).toBeNull();
  });

  it("con una sola foto no hay flechas ni miniaturas", () => {
    render(
      <ProductGallery title="Impresora LED Ricoh P 502" images={photos.slice(0, 1)} videos={[]} />,
    );
    expect(screen.queryByRole("button", { name: /anterior|siguiente|Ver foto/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Ampliar foto 1 de 1" })).toBeInTheDocument();
  });

  it("con videos, la primera foto sigue siendo la que carga de inmediato", () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={photos} videos={[youtube]} />);
    expect(within(trackOf()).getAllByRole("img")[0]).toHaveAttribute("loading", "eager");
  });
});

describe("ProductGallery: panel de fotos ampliadas con lupa", () => {
  const threePhotos: ImageDto[] = [
    ...photos,
    { src: "/images/productos/impresora-led-ricoh-p-502/03.webp", alt: "Impresora LED" },
  ];
  const viewer = () => screen.getByRole("dialog", { name: "Impresora LED Ricoh P 502" });
  const open = (number: number, of = 3) =>
    userEvent.click(screen.getByRole("button", { name: `Ampliar foto ${number} de ${of}` }));
  /** La foto del panel mide 200 × 200 en estas pruebas (jsdom no mide nada). */
  function lens() {
    const button = within(viewer()).getByRole("button", { name: /^Lupa sobre la foto/ });
    vi.spyOn(button, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 200 }),
    );
    return button;
  }
  const zoomVar = (name: string) => lens().style.getPropertyValue(name);

  it("pulsar una foto abre el panel con el nombre del producto, esa foto y las miniaturas, sin lupa aún", async () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={threePhotos} videos={[]} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await open(2);
    const panel = within(viewer());
    expect(panel.getByText("Foto 2 de 3")).toBeInTheDocument();
    expect(
      panel.getByRole("img", { name: "Ampliación: Impresora LED Ricoh P 502, foto 2 de 3" }),
    ).toBeInTheDocument();
    expect(panel.getByRole("button", { name: "Ver foto 2" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(lens()).toHaveAttribute("aria-pressed", "false");
    expect(panel.getByRole("button", { name: "Alejar" })).toBeDisabled();
  });

  it("en el panel, pulsar la foto pone la lupa en ese punto y los botones acercan y alejan de a poco", async () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={threePhotos} videos={[]} />);
    await open(1);
    fireEvent.click(lens(), { clientX: 50, clientY: 150, detail: 1 });
    expect(lens()).toHaveAttribute("aria-pressed", "true");
    expect(zoomVar("--zoom-scale")).toBe("2.5");
    expect(zoomVar("--zoom-x")).toBe("25%");
    expect(zoomVar("--zoom-y")).toBe("75%");

    // Con el ratón la lupa sigue al puntero.
    fireEvent.pointerMove(lens(), { pointerType: "mouse", clientX: 180, clientY: 20 });
    expect(zoomVar("--zoom-x")).toBe("90%");

    const panel = within(viewer());
    await userEvent.click(panel.getByRole("button", { name: "Acercar" }));
    expect(zoomVar("--zoom-scale")).toBe("3.25");
    await userEvent.click(panel.getByRole("button", { name: "Acercar" }));
    expect(panel.getByRole("button", { name: "Acercar" })).toBeDisabled();
    for (let step = 0; step < 4; step++) {
      await userEvent.click(panel.getByRole("button", { name: "Alejar" }));
    }
    expect(lens()).toHaveAttribute("aria-pressed", "false");
  });

  it("con lupa el dedo arrastra la foto sin quitarla; sin lupa, deslizar pasa de foto", async () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={threePhotos} videos={[]} />);
    await open(1);
    fireEvent.click(lens(), { clientX: 100, clientY: 100, detail: 1 });
    // Arrastrar 60 px a la izquierda mueve el punto 20 puntos a la derecha (aumento de 2,5).
    fireEvent.pointerDown(lens(), { pointerType: "touch", clientX: 100, clientY: 100 });
    fireEvent.pointerMove(lens(), { pointerType: "touch", clientX: 40, clientY: 100 });
    expect(zoomVar("--zoom-x")).toBe("70%");
    fireEvent.pointerUp(lens(), { pointerType: "touch", clientX: 40, clientY: 100 });
    fireEvent.click(lens(), { clientX: 40, clientY: 100, detail: 1 });
    expect(lens()).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(lens(), { clientX: 40, clientY: 100, detail: 1 });
    fireEvent.pointerDown(lens(), { pointerType: "touch", clientX: 160, clientY: 100 });
    fireEvent.pointerMove(lens(), { pointerType: "touch", clientX: 60, clientY: 100 });
    fireEvent.pointerUp(lens(), { pointerType: "touch", clientX: 60, clientY: 100 });
    fireEvent.click(lens(), { clientX: 60, clientY: 100, detail: 1 });
    expect(within(viewer()).getByText("Foto 2 de 3")).toBeInTheDocument();
    expect(lens()).toHaveAttribute("aria-pressed", "false");
  });

  it("flechas, teclado y miniaturas recorren las fotos en círculo y cada cambio quita la lupa", async () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={threePhotos} videos={[]} />);
    await open(3);
    const panel = within(viewer());
    await userEvent.click(panel.getByRole("button", { name: "Foto siguiente" }));
    expect(panel.getByText("Foto 1 de 3")).toBeInTheDocument();
    await userEvent.click(panel.getByRole("button", { name: "Foto anterior" }));
    expect(panel.getByText("Foto 3 de 3")).toBeInTheDocument();
    fireEvent.keyDown(viewer(), { key: "ArrowRight" });
    expect(panel.getByText("Foto 1 de 3")).toBeInTheDocument();

    fireEvent.click(lens(), { detail: 0 });
    await userEvent.click(panel.getByRole("button", { name: "Ver foto 2" }));
    expect(panel.getByText("Foto 2 de 3")).toBeInTheDocument();
    expect(lens()).toHaveAttribute("aria-pressed", "false");
  });

  it("con lupa, Escape primero aleja; después cierra y la ficha muestra la foto que quedó a la vista", async () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={threePhotos} videos={[]} />);
    await open(1);
    await userEvent.click(within(viewer()).getByRole("button", { name: "Ver foto 3" }));
    fireEvent.click(lens(), { detail: 0 });

    const cancel = () => {
      // Escape lanza `cancel`; si nadie lo frena, el navegador cierra el diálogo.
      const event = new Event("cancel", { cancelable: true });
      fireEvent(viewer(), event);
      if (!event.defaultPrevented) act(() => (viewer() as HTMLDialogElement).close());
    };
    cancel();
    expect(lens()).toHaveAttribute("aria-pressed", "false");
    cancel();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ left: 2 * SLIDE_WIDTH, behavior: "smooth" });
  });

  it("el botón Cerrar y un clic en el fondo cierran el panel", async () => {
    render(<ProductGallery title="Impresora LED Ricoh P 502" images={threePhotos} videos={[]} />);
    await open(1);
    await userEvent.click(within(viewer()).getByRole("button", { name: "Cerrar fotos" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await open(1);
    fireEvent.click(viewer());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("con videos, el panel trae pestañas; en Videos cada uno es una fachada que no carga nada hasta pulsarla", async () => {
    const { container } = render(
      <ProductGallery
        title="Impresora LED Ricoh P 502"
        images={threePhotos}
        videos={[youtube, vimeo]}
      />,
    );
    await open(1);
    const panel = within(viewer());
    expect(panel.getByRole("tab", { name: "Imágenes (3)" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(panel.getByRole("tab", { name: "Videos (2)" }));
    expect(panel.getByText("Video 1 de 2")).toBeInTheDocument();
    expect(panel.getByRole("button", { name: /Demostración en Vimeo/ })).toBeInTheDocument();
    expect(container.querySelector("iframe")).toBeNull();
    expect(panel.queryByRole("button", { name: "Acercar" })).not.toBeInTheDocument();
  });

  it("el video del panel se detiene al pasar a otro, al cambiar de pestaña, al cerrar y al irse de la página", async () => {
    const gallery = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <ProductGallery
          title="Impresora LED Ricoh P 502"
          images={threePhotos}
          videos={[youtube, vimeo]}
        />
      </Activity>
    );
    const { container, rerender } = render(gallery("visible"));
    const playFirst = async () => {
      await open(1);
      await userEvent.click(within(viewer()).getByRole("tab", { name: "Videos (2)" }));
      await userEvent.click(
        within(viewer()).getByRole("button", { name: "Reproducir video: Demostración en YouTube" }),
      );
      expect(container.querySelectorAll("iframe")).toHaveLength(1);
    };
    const frames = () => container.querySelectorAll("iframe").length;

    await playFirst();
    await userEvent.click(within(viewer()).getByRole("button", { name: "Video siguiente" }));
    expect(frames()).toBe(0);

    await userEvent.click(
      within(viewer()).getByRole("button", { name: "Reproducir video: Demostración en Vimeo" }),
    );
    await userEvent.click(within(viewer()).getByRole("tab", { name: "Imágenes (3)" }));
    expect(frames()).toBe(0);

    await userEvent.click(within(viewer()).getByRole("button", { name: "Cerrar fotos" }));
    await playFirst();
    await userEvent.click(within(viewer()).getByRole("button", { name: "Cerrar fotos" }));
    expect(frames()).toBe(0);

    await playFirst();
    rerender(gallery("hidden"));
    rerender(gallery("visible"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(frames()).toBe(0);
  });

  it("con una sola foto el panel no trae flechas ni miniaturas", async () => {
    render(
      <ProductGallery title="Impresora LED Ricoh P 502" images={photos.slice(0, 1)} videos={[]} />,
    );
    await open(1, 1);
    expect(
      within(viewer()).queryByRole("button", { name: /Foto (anterior|siguiente)|Ver foto/ }),
    ).toBeNull();
  });
});
