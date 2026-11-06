import { describe, expect, it } from "vitest";

import { VIDEO_FILE_URL_PREFIXES } from "@/shared/config/video-hosts";
import { MAX_VIDEO_BYTES, VIDEO_UPLOAD_POLICY } from "@/shared/config/video-upload";

import { parseVideoUrl } from "./product-video";
import {
  fileExtension,
  validateVideoUpload,
  type VideoUploadRequest,
  videoTypeFromExtension,
} from "./video-upload";

const policy = VIDEO_UPLOAD_POLICY;
const request = (patch: Partial<VideoUploadRequest> = {}): VideoUploadRequest => ({
  fileName: "recorrido.mp4",
  mimeType: "video/mp4",
  sizeBytes: 12_000_000,
  ...patch,
});
const validate = (patch?: Partial<VideoUploadRequest>) =>
  validateVideoUpload(request(patch), policy);

describe("validateVideoUpload: tipo y extensión", () => {
  it.each([
    ["recorrido.mp4", "video/mp4", "mp4"],
    ["demo.webm", "video/webm", "webm"],
  ])("acepta %s como %s", (fileName, mimeType, extension) => {
    expect(validate({ fileName, mimeType })).toEqual({
      ok: true,
      value: { contentType: mimeType, extension },
    });
  });

  it("no distingue mayúsculas en el tipo ni en la extensión, y devuelve el tipo normalizado", () => {
    expect(validate({ fileName: "CLIP.MP4", mimeType: " Video/MP4 " })).toEqual({
      ok: true,
      value: { contentType: "video/mp4", extension: "mp4" },
    });
  });

  it("los .mov del iPhone tienen su propio código, por tipo o por extensión y aunque pesen demasiado", () => {
    const quicktime = { ok: false, error: { code: "video_upload.quicktime" } };
    expect(validate({ fileName: "IMG_0001.MOV", mimeType: "video/quicktime" })).toEqual(quicktime);
    expect(validate({ fileName: "IMG_0001.mov", mimeType: "" })).toEqual(quicktime);
    expect(validate({ fileName: "IMG_0001.mp4", mimeType: "video/quicktime" })).toEqual(quicktime);
    expect(
      validate({ fileName: "IMG_0001.mov", mimeType: "video/quicktime", sizeBytes: 90_000_000 }),
    ).toEqual(quicktime);
  });

  it.each([
    "",
    "video/x-matroska",
    "video/avi",
    "application/pdf",
    "image/png",
    "video/mp4x",
    // El tipo llega del navegador: nombres de propiedades de objetos no son tipos permitidos.
    "constructor",
    "__proto__",
    "toString",
  ])("rechaza el tipo %j", (mimeType) => {
    expect(validate({ mimeType })).toEqual({
      ok: false,
      error: { code: "video_upload.invalid_type" },
    });
  });

  it.each([
    ["video/mp4", "clip.webm"],
    ["video/webm", "clip.mp4"],
    ["video/mp4", "clip"],
    ["video/mp4", "clip."],
    ["video/mp4", "clip.mp4.exe"],
    ["video/mp4", "clip.m4v"],
  ])("rechaza %s con el nombre %j: la extensión no coincide con el tipo", (mimeType, fileName) => {
    expect(validate({ mimeType, fileName })).toEqual({
      ok: false,
      error: { code: "video_upload.extension_mismatch" },
    });
  });
});

describe("validateVideoUpload: tamaño", () => {
  it("acepta justo el máximo y rechaza un byte más, con el máximo en el error", () => {
    expect(validate({ sizeBytes: MAX_VIDEO_BYTES }).ok).toBe(true);
    expect(validate({ sizeBytes: MAX_VIDEO_BYTES + 1 })).toEqual({
      ok: false,
      error: { code: "video_upload.too_large", maxBytes: MAX_VIDEO_BYTES },
    });
  });

  it("acepta un solo byte", () => {
    expect(validate({ sizeBytes: 1 }).ok).toBe(true);
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    "trata %s como un archivo vacío o inválido",
    (sizeBytes) => {
      expect(validate({ sizeBytes })).toEqual({ ok: false, error: { code: "video_upload.empty" } });
    },
  );

  it("el máximo de la tienda es de 50 MB, el límite del plan gratuito de Supabase", () => {
    expect(MAX_VIDEO_BYTES).toBe(52_428_800);
  });
});

describe("fileExtension y videoTypeFromExtension", () => {
  it("toma lo que sigue al último punto, en minúsculas", () => {
    expect(fileExtension("a.b.WebM")).toBe("webm");
    expect(fileExtension("sin-extension")).toBe("");
  });

  it("deduce el tipo de un archivo que el sistema no declaró", () => {
    expect(videoTypeFromExtension("clip.MP4", policy)).toBe("video/mp4");
    expect(videoTypeFromExtension("clip.webm", policy)).toBe("video/webm");
    expect(videoTypeFromExtension("clip.mov", policy)).toBeNull();
    expect(videoTypeFromExtension("clip", policy)).toBeNull();
  });
});

describe("política de subida y enlaces de video", () => {
  it("cada extensión que se puede subir produce un enlace que el dominio reconoce como archivo", () => {
    for (const extension of Object.values(policy.extensionByType)) {
      const url = `${VIDEO_FILE_URL_PREFIXES[0]}videos/8b6f7a52-2b3e-4a52-9f0a-5c6f2d3a1e10.${extension}`;
      expect(parseVideoUrl(url, VIDEO_FILE_URL_PREFIXES)).toEqual({
        ok: true,
        value: { kind: "file", source: url },
      });
    }
  });
});
