import { describe, expect, it } from "vitest";

import { VIDEO_FILE_URL_PREFIXES } from "@/shared/config/video-hosts";

import {
  isValidVideoSource,
  parseVideoUrl,
  type ProductVideo,
  VIDEO_URL_MAX_LENGTH,
  type VideoKind,
  videoPageUrl,
} from "./product-video";

const PREFIXES = VIDEO_FILE_URL_PREFIXES;
const STORAGE = "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public";
const ID = "dQw4w9WgXcQ";

const parse = (value: string, prefixes: readonly string[] = PREFIXES) =>
  parseVideoUrl(value, prefixes);

describe("parseVideoUrl: enlaces válidos (C3, A1)", () => {
  it.each<[string, VideoKind, string]>([
    [`https://www.youtube.com/watch?v=${ID}`, "youtube", ID],
    [`https://youtube.com/watch?v=${ID}&t=42s&list=PL123`, "youtube", ID],
    [`https://m.youtube.com/watch?feature=share&v=${ID}`, "youtube", ID],
    [`https://youtu.be/${ID}`, "youtube", ID],
    [`https://youtu.be/${ID}?si=abc123`, "youtube", ID],
    [`https://youtu.be/${ID}/`, "youtube", ID],
    [`https://www.youtube.com/shorts/${ID}`, "youtube", ID],
    [`https://www.youtube.com/embed/${ID}`, "youtube", ID],
    [`https://www.youtube-nocookie.com/embed/${ID}`, "youtube", ID],
    [`https://youtube-nocookie.com/embed/${ID}`, "youtube", ID],
    [`  https://youtu.be/${ID}  `, "youtube", ID],
    [`HTTPS://WWW.YOUTUBE.COM/watch?v=${ID}`, "youtube", ID],
    ["https://youtu.be/a_b-c_d-e_f", "youtube", "a_b-c_d-e_f"],
    ["https://vimeo.com/123456", "vimeo", "123456"],
    ["https://www.vimeo.com/123456789012", "vimeo", "123456789012"],
    ["https://m.vimeo.com/76979871", "vimeo", "76979871"],
    ["https://vimeo.com/76979871?share=copy", "vimeo", "76979871"],
    ["https://player.vimeo.com/video/76979871", "vimeo", "76979871"],
    ["https://player.vimeo.com/video/76979871?h=abc&autoplay=1", "vimeo", "76979871"],
    [`${STORAGE}/videos/demo.mp4`, "file", `${STORAGE}/videos/demo.mp4`],
    [`${STORAGE}/videos/demo.WEBM`, "file", `${STORAGE}/videos/demo.WEBM`],
    [`${STORAGE}/demo.mp4`, "file", `${STORAGE}/demo.mp4`],
    [`  ${STORAGE}/videos/demo.mp4 `, "file", `${STORAGE}/videos/demo.mp4`],
  ])("%s", (url, kind, source) => {
    expect(parse(url)).toEqual({ ok: true, value: { kind, source } });
  });

  it("de un archivo guarda la URL normalizada: host en minúsculas y puntos resueltos", () => {
    expect(
      parse("HTTPS://SEHQYUCQIZMFBFKPHGPY.SUPABASE.CO/storage/v1/object/public/a/b.mp4"),
    ).toEqual({
      ok: true,
      value: { kind: "file", source: `${STORAGE}/a/b.mp4` },
    });
    expect(parse(`${STORAGE}/a/../b/demo.mp4`)).toEqual({
      ok: true,
      value: { kind: "file", source: `${STORAGE}/b/demo.mp4` },
    });
  });

  it("un punto codificado (%2e) lo resuelve el parser: no abre una carpeta nueva", () => {
    expect(parse(`${STORAGE}/%2e/demo.mp4`)).toEqual({
      ok: true,
      value: { kind: "file", source: `${STORAGE}/demo.mp4` },
    });
  });

  it("acepta nombres con tildes o espacios y los guarda codificados", () => {
    const result = parse(`${STORAGE}/vídeo de prueba.mp4`);
    expect(result).toEqual({
      ok: true,
      value: { kind: "file", source: `${STORAGE}/v%C3%ADdeo%20de%20prueba.mp4` },
    });
    expect(result.ok && isValidVideoSource("file", result.value.source)).toBe(true);
  });
});

describe("parseVideoUrl: enlaces que no son un video (video.invalid_url)", () => {
  const MAX_FILLER = "a".repeat(VIDEO_URL_MAX_LENGTH);

  it.each([
    ["vacío", ""],
    ["solo espacios", "   "],
    ["texto cualquiera", "mira este video"],
    ["sin esquema", `youtube.com/watch?v=${ID}`],
    ["sin esquema, con //", `//youtu.be/${ID}`],
    ["http", `http://www.youtube.com/watch?v=${ID}`],
    ["http en un archivo permitido", `${STORAGE.replace("https", "http")}/demo.mp4`],
    ["javascript:", "javascript:alert(1)"],
    ["javascript: con un video dentro", `javascript:alert('https://youtu.be/${ID}')`],
    ["data:", "data:video/mp4;base64,AAAA"],
    ["ftp", `ftp://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/demo.mp4`],
    ["file:", "file:///etc/demo.mp4"],
    ["más largo que el máximo", `https://youtu.be/${ID}?x=${MAX_FILLER}`],
    ["id de YouTube corto", "https://youtu.be/dQw4w9WgXc"],
    ["id de YouTube largo", "https://youtu.be/dQw4w9WgXcQQ"],
    ["id de YouTube con símbolos", "https://youtu.be/dQw4w9WgXc!"],
    ["id de YouTube con punto y coma", `https://www.youtube.com/watch?v=${ID.slice(0, 10)};`],
    ["id de YouTube codificado", "https://youtu.be/dQw4w9Wg%58cQ"],
    ["watch sin v", "https://www.youtube.com/watch"],
    ["watch con v vacío", "https://www.youtube.com/watch?v="],
    ["watch con id corto", "https://www.youtube.com/watch?v=corto"],
    ["canal de YouTube", "https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxxxxxxxx"],
    ["inicio de YouTube", "https://www.youtube.com/"],
    ["youtu.be sin id", "https://youtu.be/"],
    ["youtu.be con ruta de más", `https://youtu.be/${ID}/extra`],
    ["watch en nocookie (solo se admite embed)", `https://www.youtube-nocookie.com/watch?v=${ID}`],
    ["embed con ruta de más", `https://www.youtube.com/embed/${ID}/extra`],
    ["Vimeo con letras", "https://vimeo.com/12345a"],
    ["Vimeo con 5 dígitos", "https://vimeo.com/12345"],
    ["Vimeo con 13 dígitos", "https://vimeo.com/1234567890123"],
    ["Vimeo de un canal", "https://vimeo.com/channels/staffpicks/123456"],
    ["Vimeo privado con clave", "https://vimeo.com/123456/abcdef1234"],
    ["Vimeo sin id", "https://vimeo.com/"],
    ["reproductor de Vimeo con letras", "https://player.vimeo.com/video/abc123456"],
    ["reproductor de Vimeo sin /video/", "https://player.vimeo.com/123456"],
    ["YouTube con puerto", `https://www.youtube.com:8443/watch?v=${ID}`],
    ["YouTube con usuario", `https://usuario:clave@www.youtube.com/watch?v=${ID}`],
    ["parecido a YouTube con @", `https://www.youtube.com@evil.com/watch?v=${ID}`],
    ["subdominio de YouTube que no existe", `https://evil.youtube.com/watch?v=${ID}`],
    ["dominio que contiene youtube.com", `https://www.youtube.com.evil.com/watch?v=${ID}`],
    ["dominio que termina en youtube.com", `https://notyoutube.com/watch?v=${ID}`],
    ["youtu.be con dominio extra", `https://youtu.be.evil.com/${ID}`],
    ["www delante del reproductor de Vimeo", "https://www.player.vimeo.com/video/123456"],
    ["archivo sin extensión", `${STORAGE}/videos/demo`],
    ["archivo .mp3", `${STORAGE}/videos/demo.mp3`],
    ["archivo .mov", `${STORAGE}/videos/demo.mov`],
    ["archivo .mp4.exe", `${STORAGE}/videos/demo.mp4.exe`],
    ["extensión en la consulta", `${STORAGE}/videos/demo?f=a.mp4`],
    ["archivo con consulta", `${STORAGE}/videos/demo.mp4?token=1`],
    ["archivo con consulta vacía", `${STORAGE}/videos/demo.mp4?`],
    ["archivo con fragmento", `${STORAGE}/videos/demo.mp4#t=10`],
    ["archivo con fragmento vacío", `${STORAGE}/videos/demo.mp4#`],
    [
      "archivo con usuario y clave",
      `https://u:p@sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/demo.mp4`,
    ],
    [
      "prefijo permitido como usuario (el host real es otro)",
      "https://sehqyucqizmfbfkphgpy.supabase.co@evil.com/storage/v1/object/public/demo.mp4",
    ],
    ["salto de carpeta con %2f", `${STORAGE}/..%2f..%2fprivate/demo.mp4`],
    ["salto de carpeta con %5c", `${STORAGE}/..%5cprivate/demo.mp4`],
  ])("%s", (_name, url) => {
    expect(parse(url)).toEqual({ ok: false, error: { code: "video.invalid_url" } });
  });

  it("el máximo también aplica a la URL ya normalizada, que crece con las tildes", () => {
    const accented = `${STORAGE}/${"í".repeat(700)}.mp4`;
    expect(accented.length).toBeLessThan(VIDEO_URL_MAX_LENGTH);
    expect(parse(accented)).toEqual({ ok: false, error: { code: "video.invalid_url" } });
  });

  it("el máximo de longitud es exacto: el largo permitido pasa y uno más no", () => {
    const base = `https://youtu.be/${ID}?x=`;
    const allowed = base + "a".repeat(VIDEO_URL_MAX_LENGTH - base.length);
    expect(parse(allowed).ok).toBe(true);
    expect(parse(`${allowed}a`)).toEqual({ ok: false, error: { code: "video.invalid_url" } });
  });
});

describe("parseVideoUrl: archivos fuera del almacenamiento de la tienda (video.host_not_allowed)", () => {
  const notAllowed = { ok: false, error: { code: "video.host_not_allowed" } };

  it.each([
    ["otro sitio", "https://example.com/video.mp4"],
    ["YouTube con una ruta de archivo", "https://www.youtube.com/demo.mp4"],
    ["otro proyecto de Supabase", "https://otro.supabase.co/storage/v1/object/public/demo.mp4"],
    ["una subcarpeta distinta de public", `${STORAGE.replace("/public", "/sign")}/demo.mp4`],
    ["una carpeta que solo empieza como public", `${STORAGE}o/demo.mp4`],
    [
      "la ruta en mayúsculas",
      "https://sehqyucqizmfbfkphgpy.supabase.co/STORAGE/v1/object/public/demo.mp4",
    ],
    [
      "el host permitido como prefijo de otro dominio",
      "https://sehqyucqizmfbfkphgpy.supabase.co.evil.com/storage/v1/object/public/demo.mp4",
    ],
    [
      "el host permitido como subdominio de otro dominio",
      "https://sehqyucqizmfbfkphgpy.supabase.co.evil.com/demo.mp4",
    ],
    [
      "el almacenamiento permitido escrito en la ruta de otro sitio",
      `https://evil.com/sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/demo.mp4`,
    ],
    [
      "un subdominio del host permitido",
      "https://x.sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/demo.mp4",
    ],
    [
      "el host permitido con punto final",
      "https://sehqyucqizmfbfkphgpy.supabase.co./storage/v1/object/public/demo.mp4",
    ],
    [
      "el host permitido con otro puerto",
      "https://sehqyucqizmfbfkphgpy.supabase.co:8443/storage/v1/object/public/demo.mp4",
    ],
    ["salir de public con ..", `${STORAGE}/../../x.mp4`],
    ["salir de public con ../ en medio", `${STORAGE}/videos/../../../x.mp4`],
    ["salir de public con %2e%2e (el parser lo resuelve)", `${STORAGE}/%2e%2e/%2E%2e/x.mp4`],
    ["salir con ..\\", `${STORAGE}/..\\..\\x.mp4`],
  ])("%s", (_name, url) => {
    expect(parse(url)).toEqual(notAllowed);
  });

  it("sin prefijos configurados no se acepta ningún archivo", () => {
    expect(parse(`${STORAGE}/demo.mp4`, [])).toEqual(notAllowed);
  });

  it("acepta cualquiera de los prefijos configurados", () => {
    const prefixes = ["https://cdn.ejemplo.com/videos/", `${STORAGE}/`];
    expect(parse("https://cdn.ejemplo.com/videos/a.webm", prefixes).ok).toBe(true);
    expect(parse(`${STORAGE}/a.mp4`, prefixes).ok).toBe(true);
    expect(parse("https://cdn.ejemplo.com/otros/a.webm", prefixes)).toEqual(notAllowed);
  });

  it("un prefijo sin barra final no deja pasar un dominio o carpeta que solo empieza igual", () => {
    expect(parse("https://cdn.ejemplo.com.evil.com/a.mp4", ["https://cdn.ejemplo.com"])).toEqual(
      notAllowed,
    );
    expect(parse("https://cdn.ejemplo.com/a.mp4", ["https://cdn.ejemplo.com"]).ok).toBe(true);
    expect(
      parse("https://cdn.ejemplo.com/videos2/a.mp4", ["https://cdn.ejemplo.com/videos"]),
    ).toEqual(notAllowed);
  });

  it("un prefijo vacío no acepta nada", () => {
    expect(parse("https://cdn.ejemplo.com/a.mp4", [""])).toEqual(notAllowed);
  });

  it("los videos de YouTube y Vimeo no dependen de los prefijos", () => {
    expect(parse(`https://youtu.be/${ID}`, []).ok).toBe(true);
    expect(parse("https://vimeo.com/123456", []).ok).toBe(true);
  });

  it("un nombre de host que coincide con una propiedad de Object no se confunde con uno conocido", () => {
    expect(parse("https://constructor/demo.mp4")).toEqual(notAllowed);
    expect(parse("https://__proto__/watch?v=dQw4w9WgXcQ")).toEqual({
      ok: false,
      error: { code: "video.invalid_url" },
    });
  });
});

describe("isValidVideoSource", () => {
  it.each<[VideoKind, string, boolean]>([
    ["youtube", ID, true],
    ["youtube", "a_b-c_d-e_f", true],
    ["youtube", "dQw4w9WgXc", false],
    ["youtube", "dQw4w9WgXcQQ", false],
    ["youtube", "dQw4w9WgXc!", false],
    ["youtube", " dQw4w9WgXcQ", false],
    ["youtube", `https://youtu.be/${ID}`, false],
    ["youtube", "", false],
    ["vimeo", "123456", true],
    ["vimeo", "123456789012", true],
    ["vimeo", "12345", false],
    ["vimeo", "1234567890123", false],
    ["vimeo", "12345a", false],
    ["vimeo", "https://vimeo.com/123456", false],
    ["file", `${STORAGE}/videos/demo.mp4`, true],
    ["file", `${STORAGE}/videos/demo.WEBM`, true],
    ["file", "https://example.com/demo.mp4", true],
    ["file", "http://example.com/demo.mp4", false],
    ["file", "javascript:alert(1).mp4", false],
    ["file", `${STORAGE}/videos/demo.mp4?token=1`, false],
    ["file", `${STORAGE}/videos/demo.mp4?`, false],
    ["file", `${STORAGE}/videos/demo.mp4#t=1`, false],
    ["file", `${STORAGE}/videos/demo.mov`, false],
    ["file", `${STORAGE}/videos/demo`, false],
    ["file", "https://u:p@example.com/demo.mp4", false],
    ["file", "https://usuario@example.com/demo.mp4", false],
    ["file", "HTTPS://EXAMPLE.COM/demo.mp4", false],
    ["file", ` ${STORAGE}/demo.mp4`, false],
    ["file", `${STORAGE}/a/../demo.mp4`, false],
    ["file", `${STORAGE}/..%2f..%2fprivate/demo.mp4`, false],
    ["file", "demo.mp4", false],
    ["file", "", false],
  ])("%s con %j: %s", (kind, source, expected) => {
    expect(isValidVideoSource(kind, source)).toBe(expected);
  });

  it("un archivo más largo que el máximo no es válido", () => {
    const prefix = "https://example.com/";
    const suffix = ".mp4";
    const exact =
      prefix + "a".repeat(VIDEO_URL_MAX_LENGTH - prefix.length - suffix.length) + suffix;
    expect(isValidVideoSource("file", exact)).toBe(true);
    expect(isValidVideoSource("file", `${exact.slice(0, -4)}a.mp4`)).toBe(false);
  });

  it("todo lo que acepta parseVideoUrl es una fuente válida", () => {
    for (const url of [
      `https://youtu.be/${ID}`,
      "https://vimeo.com/123456",
      `HTTPS://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/a b/../c.mp4`,
    ]) {
      const parsed = parse(url);
      expect(parsed.ok && isValidVideoSource(parsed.value.kind, parsed.value.source)).toBe(true);
    }
  });
});

describe("videoPageUrl", () => {
  const video = (kind: VideoKind, source: string): ProductVideo => ({ kind, source, title: "t" });

  it.each([
    [video("youtube", ID), `https://www.youtube.com/watch?v=${ID}`],
    [video("vimeo", "76979871"), "https://vimeo.com/76979871"],
    [video("file", `${STORAGE}/demo.mp4`), `${STORAGE}/demo.mp4`],
  ])("arma el enlace de %o", (input, url) => {
    expect(videoPageUrl(input)).toBe(url);
  });

  it("el enlace que muestra el panel se reconoce de nuevo igual", () => {
    for (const input of [
      video("youtube", "a_b-c_d-e_f"),
      video("vimeo", "123456"),
      video("file", `${STORAGE}/videos/demo.webm`),
    ]) {
      expect(parse(videoPageUrl(input))).toEqual({
        ok: true,
        value: { kind: input.kind, source: input.source },
      });
    }
  });
});
