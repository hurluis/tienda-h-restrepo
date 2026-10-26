import { describe, expect, it } from "vitest";

import { VIDEO_ORIGIN_LABELS, videoEmbed } from "./video-embed";

describe("videoEmbed", () => {
  it("YouTube se reproduce por youtube-nocookie.com, sin videos sugeridos y en línea en el celular", () => {
    expect(videoEmbed({ kind: "youtube", source: "M7lc1UVf-VE" })).toEqual({
      kind: "frame",
      src: "https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?autoplay=1&rel=0&playsinline=1",
    });
  });

  it("Vimeo se reproduce con dnt=1 para que no rastree", () => {
    expect(videoEmbed({ kind: "vimeo", source: "76979871" })).toEqual({
      kind: "frame",
      src: "https://player.vimeo.com/video/76979871?autoplay=1&dnt=1",
    });
  });

  it("un archivo se reproduce con la etiqueta de video y su propia dirección", () => {
    const src = "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/videos/mf.mp4";
    expect(videoEmbed({ kind: "file", source: src })).toEqual({ kind: "file", src });
  });

  it("el id solo puede ser un tramo de la ruta: no se cuela otro host ni otros parámetros", () => {
    const { src } = videoEmbed({ kind: "youtube", source: "x/../?a=1#&evil.example" });
    expect(new URL(src).host).toBe("www.youtube-nocookie.com");
    expect(new URL(src).pathname.split("/")).toHaveLength(3);
    expect(Object.fromEntries(new URL(src).searchParams)).toEqual({
      autoplay: "1",
      rel: "0",
      playsinline: "1",
    });
  });

  it("nombra el origen en español para la fachada", () => {
    expect(VIDEO_ORIGIN_LABELS).toEqual({ youtube: "YouTube", vimeo: "Vimeo", file: "Video" });
  });
});
