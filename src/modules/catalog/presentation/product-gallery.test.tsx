import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ImageDto, VideoDto } from "../application";

import { ProductGallery } from "./product-gallery";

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
      <ProductGallery images={photos} videos={[youtube, vimeo, file]} />,
    );
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("video")).toBeNull();
    for (const host of ["youtube", "ytimg", "vimeo.com", "supabase.co", "mf.mp4"]) {
      expect(container.innerHTML).not.toContain(host);
    }
  });

  it("cada video es una fachada con su origen, su título y un botón de reproducir en español", () => {
    render(<ProductGallery images={photos} videos={[youtube, vimeo, file]} />);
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
    const { container } = render(<ProductGallery images={photos} videos={[youtube]} />);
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
    const { container } = render(<ProductGallery images={photos} videos={[vimeo]} />);
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Demostración en Vimeo" }),
    );
    expect(container.querySelector("iframe")).toHaveAttribute(
      "src",
      "https://player.vimeo.com/video/76979871?autoplay=1&dnt=1",
    );
  });

  it("un archivo se abre en un <video> con controles, en línea y precargando solo los metadatos, y empieza al pulsar", async () => {
    const { container } = render(<ProductGallery images={photos} videos={[file]} />);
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
    const { container } = render(<ProductGallery images={photos} videos={[youtube, vimeo]} />);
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
    const { container } = render(<ProductGallery images={photos} videos={[file]} />);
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
        <ProductGallery images={photos} videos={[youtube, file]} />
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
    const { container } = render(<ProductGallery images={photos} videos={[youtube]} />);
    swipeTo(trackOf(), 2);
    await userEvent.click(
      screen.getByRole("button", { name: "Reproducir video: Demostración en YouTube" }),
    );
    fireEvent.scroll(trackOf(), { target: { scrollLeft: 2 * SLIDE_WIDTH + 10 } });
    expect(container.querySelector("iframe")).not.toBeNull();
  });

  it("las flechas y las miniaturas recorren fotos y videos por igual; la actual lleva aria-current", async () => {
    render(<ProductGallery images={photos} videos={[youtube, vimeo]} />);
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
    render(<ProductGallery images={photos} videos={[youtube]} />);
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 2 * SLIDE_WIDTH, behavior: "smooth" });
  });

  it("la miniatura de un video es un recuadro con un ícono de reproducir, sin foto", () => {
    render(<ProductGallery images={photos} videos={[youtube]} />);
    const thumb = screen.getByRole("button", { name: "Ver video 1: Demostración en YouTube" });
    expect(thumb.querySelector("svg")).not.toBeNull();
    expect(thumb.querySelector("img")).toBeNull();
  });

  it("con movimiento reducido el desplazamiento es inmediato", async () => {
    stubBrowser(true);
    render(<ProductGallery images={photos} videos={[youtube]} />);
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(scrollTo).toHaveBeenCalledWith({ left: SLIDE_WIDTH, behavior: "auto" });
  });
});

describe("ProductGallery sin videos", () => {
  it("se ve y se nombra como antes: solo fotos, la primera con prioridad (LCP) y sin leyenda ilustrativa", () => {
    const { container } = render(<ProductGallery images={photos} videos={[]} />);
    expect(trackOf()).toHaveAccessibleName("Fotos del producto");
    expect(screen.getByRole("button", { name: "Foto anterior" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Foto siguiente" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver foto 2" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /video/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/ilustrativa/i)).not.toBeInTheDocument();

    const slide = within(trackOf()).getAllByRole("img");
    expect(slide[0]).toHaveAttribute("alt", "Impresora LED, foto 1 de 2");
    expect(slide[0]).toHaveAttribute("loading", "eager");
    expect(slide[0]).toHaveAttribute("fetchpriority", "high");
    expect(slide[1]).toHaveAttribute("loading", "lazy");
    expect(container.querySelector("iframe, video")).toBeNull();
  });

  it("con una sola foto no hay flechas ni miniaturas", () => {
    render(<ProductGallery images={photos.slice(0, 1)} videos={[]} />);
    expect(screen.queryByRole("button", { name: /anterior|siguiente|Ver foto/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Ampliar foto 1 de 1" })).toBeInTheDocument();
  });

  it("con videos, la primera foto sigue siendo la que carga de inmediato", () => {
    render(<ProductGallery images={photos} videos={[youtube]} />);
    expect(within(trackOf()).getAllByRole("img")[0]).toHaveAttribute("loading", "eager");
  });
});

describe("ProductGallery: foto ampliada dentro del recuadro", () => {
  /** Las fotos miden 200 × 200 en estas pruebas (jsdom no mide nada). */
  function sized(button: HTMLElement) {
    vi.spyOn(button, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 200 }),
    );
    return button;
  }
  const photo = (number: number, of = 2) =>
    sized(screen.getByRole("button", { name: `Ampliar foto ${number} de ${of}` }));
  const slideOf = (button: HTMLElement) => button.parentElement as HTMLElement;

  it("pulsar una foto la amplía en el mismo recuadro, en el punto pulsado, sin abrir otra ventana", () => {
    render(<ProductGallery images={photos} videos={[]} />);
    const button = photo(2);
    fireEvent.click(button, { clientX: 50, clientY: 150, detail: 1 });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(slideOf(button).style.getPropertyValue("--zoom-x")).toBe("25%");
    expect(slideOf(button).style.getPropertyValue("--zoom-y")).toBe("75%");
    expect(screen.getByRole("button", { name: "Alejar" })).toBeInTheDocument();
  });

  it("otro clic, Escape, Alejar o cambiar de foto la devuelven a su tamaño", async () => {
    render(<ProductGallery images={photos} videos={[]} />);
    const zoomIn = () => fireEvent.click(photo(1), { clientX: 100, clientY: 100, detail: 1 });
    const zoomed = () => photo(1).getAttribute("aria-pressed") === "true";

    zoomIn();
    fireEvent.click(photo(1), { clientX: 100, clientY: 100, detail: 1 });
    expect(zoomed()).toBe(false);

    zoomIn();
    fireEvent.keyDown(photo(1), { key: "Escape" });
    expect(zoomed()).toBe(false);

    zoomIn();
    await userEvent.click(screen.getByRole("button", { name: "Alejar" }));
    expect(zoomed()).toBe(false);

    zoomIn();
    await userEvent.click(screen.getByRole("button", { name: "Ver foto 2" }));
    expect(zoomed()).toBe(false);
    expect(screen.queryByRole("button", { name: "Alejar" })).not.toBeInTheDocument();
  });

  it("con el ratón el aumento sigue al puntero; con el dedo la foto se arrastra y soltarla no la aleja", () => {
    render(<ProductGallery images={photos} videos={[]} />);
    const button = photo(1);
    fireEvent.click(button, { clientX: 100, clientY: 100, detail: 1 });
    fireEvent.pointerMove(button, { pointerType: "mouse", clientX: 180, clientY: 20 });
    expect(slideOf(button).style.getPropertyValue("--zoom-x")).toBe("90%");
    expect(slideOf(button).style.getPropertyValue("--zoom-y")).toBe("10%");

    // Arrastrar 60 px a la izquierda mueve el punto ampliado 20 puntos a la derecha (aumento de 2,5).
    fireEvent.pointerDown(button, { pointerType: "touch", clientX: 100, clientY: 100 });
    fireEvent.pointerMove(button, { pointerType: "touch", clientX: 40, clientY: 100 });
    expect(slideOf(button).style.getPropertyValue("--zoom-x")).toBe("100%");
    fireEvent.click(button, { clientX: 40, clientY: 100, detail: 1 });
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("con el teclado se amplía el centro de la foto", () => {
    render(<ProductGallery images={photos.slice(0, 1)} videos={[]} />);
    const button = photo(1, 1);
    fireEvent.click(button, { detail: 0 });
    expect(slideOf(button).style.getPropertyValue("--zoom-x")).toBe("50%");
    expect(slideOf(button).style.getPropertyValue("--zoom-y")).toBe("50%");
  });
});
