import { describe, expect, it } from "vitest";

import { MAX_VIDEO_BYTES } from "@/shared/config/video-upload";

import {
  VIDEO_UPLOAD_UNAVAILABLE_MESSAGE,
  videoPutFailureMessage,
  videoUploadErrorMessage,
} from "./video-upload-messages";

const MB = 1_048_576;

describe("mensajes de la subida de videos", () => {
  it("el .mov del iPhone se explica con el formato que sí sirve y las alternativas", () => {
    expect(videoUploadErrorMessage({ code: "video_upload.quicktime" }, 5 * MB)).toBe(
      "Los videos .mov del iPhone no se admiten: elige un video en formato MP4 o WebM, o pega un enlace de YouTube o Vimeo.",
    );
  });

  it("un archivo muy grande dice cuánto pesa y cuál es el máximo, con la misma cifra que el bucket", () => {
    const error = { code: "video_upload.too_large", maxBytes: MAX_VIDEO_BYTES } as const;
    expect(videoUploadErrorMessage(error, 63.2 * MB)).toBe(
      "El video pesa 63,2 MB y el máximo es 50 MB. Elige uno más corto o de menor calidad, o pega un enlace de YouTube o Vimeo.",
    );
    expect(videoUploadErrorMessage(error, null)).toContain("más de 50 MB");
    expect(videoPutFailureMessage("too_large", 63.2 * MB, MAX_VIDEO_BYTES)).toContain(
      "pesa 63,2 MB y el máximo es 50 MB",
    );
  });

  it("cada causa tiene su propio texto, y todos dicen qué hacer", () => {
    const messages = [
      videoUploadErrorMessage({ code: "video_upload.empty" }, 0),
      videoUploadErrorMessage({ code: "video_upload.quicktime" }, 1),
      videoUploadErrorMessage({ code: "video_upload.invalid_type" }, 1),
      videoUploadErrorMessage({ code: "video_upload.extension_mismatch" }, 1),
      videoUploadErrorMessage({ code: "video_upload.unavailable" }, 1),
      videoUploadErrorMessage({ code: "admin_form.unreadable" }, 1),
      videoPutFailureMessage("network", 1, MAX_VIDEO_BYTES),
      videoPutFailureMessage("expired", 1, MAX_VIDEO_BYTES),
      videoPutFailureMessage("failed", 1, MAX_VIDEO_BYTES),
    ];
    expect(new Set(messages).size).toBe(messages.length);
    expect(messages[2]).toContain("MP4 o WebM");
    expect(messages[4]).toBe(VIDEO_UPLOAD_UNAVAILABLE_MESSAGE);
    expect(messages[6]).toContain("conexión");
    expect(messages[7]).toContain("venció");
    expect(messages[7]).toContain("Reintentar");
  });

  it("no filtra detalles internos: ni claves, ni rutas, ni códigos de estado", () => {
    for (const reason of ["network", "too_large", "expired", "failed"] as const) {
      expect(videoPutFailureMessage(reason, MB, MAX_VIDEO_BYTES)).not.toMatch(
        /storage|supabase|token|jwt|https?:|40\d|50\d/i,
      );
    }
  });
});
