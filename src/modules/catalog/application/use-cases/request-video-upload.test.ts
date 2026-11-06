import { describe, expect, it, vi } from "vitest";

import { VIDEO_UPLOAD_POLICY } from "@/shared/config/video-upload";
import { err, ok } from "@/shared/kernel";

import type { VideoUploadSigner, VideoUploadTicket } from "../ports";

import { makeRequestVideoUpload } from "./request-video-upload";

const UUID = "8b6f7a52-2b3e-4a52-9f0a-5c6f2d3a1e10";
const TICKET: VideoUploadTicket = {
  uploadUrl: `https://storage.test/upload/sign/videos/${UUID}.mp4?token=t`,
  publicUrl: `https://storage.test/public/videos/${UUID}.mp4`,
};
const clip = { fileName: "recorrido.mp4", mimeType: "video/mp4", sizeBytes: 12_000_000 };

function setup(signer: VideoUploadSigner | null) {
  const newObjectId = vi.fn(() => UUID);
  return {
    newObjectId,
    request: makeRequestVideoUpload({ signer, policy: VIDEO_UPLOAD_POLICY, newObjectId }),
  };
}
const signerFake = (
  result = ok(TICKET) as Awaited<ReturnType<VideoUploadSigner["createUpload"]>>,
) => {
  const createUpload = vi.fn(async (_objectName: string) => result);
  return { createUpload } satisfies VideoUploadSigner;
};

describe("pedir la subida de un video (ADR-0022)", () => {
  it("firma un objeto con un nombre que genera el servidor y devuelve a dónde subir y el enlace público", async () => {
    const signer = signerFake();
    const { request } = setup(signer);
    expect(await request(clip)).toEqual({ ok: true, value: TICKET });
    expect(signer.createUpload).toHaveBeenCalledExactlyOnceWith(`${UUID}.mp4`);
  });

  it("el nombre del objeto nunca sale del archivo: ni el nombre ni la ruta que mande el navegador", async () => {
    const signer = signerFake();
    const { request, newObjectId } = setup(signer);
    await request({ ...clip, fileName: "../../etc/passwd/video.mp4" });
    await request({ ...clip, fileName: "otro.webm", mimeType: "video/webm" });
    expect(newObjectId).toHaveBeenCalledTimes(2);
    expect(signer.createUpload.mock.calls.map(([name]) => name)).toEqual([
      `${UUID}.mp4`,
      `${UUID}.webm`,
    ]);
  });

  it.each([
    [
      "un .mov del iPhone",
      { fileName: "a.mov", mimeType: "video/quicktime" },
      "video_upload.quicktime",
    ],
    [
      "otro formato",
      { fileName: "a.mkv", mimeType: "video/x-matroska" },
      "video_upload.invalid_type",
    ],
    [
      "una extensión que no es la del tipo",
      { fileName: "a.webm" },
      "video_upload.extension_mismatch",
    ],
    ["un archivo vacío", { sizeBytes: 0 }, "video_upload.empty"],
    ["un archivo de más de 50 MB", { sizeBytes: 52_428_801 }, "video_upload.too_large"],
  ])("rechaza %s sin pedir ninguna firma", async (_name, patch, code) => {
    const signer = signerFake();
    const { request } = setup(signer);
    const result = await request({ ...clip, ...patch });
    expect(result).toMatchObject({ ok: false, error: { code } });
    expect(signer.createUpload).not.toHaveBeenCalled();
  });

  it("sin clave de servicio dice que la subida no está disponible, y valida antes de decirlo", async () => {
    const { request } = setup(null);
    expect(await request(clip)).toEqual({ ok: false, error: { code: "video_upload.unavailable" } });
    expect(await request({ ...clip, sizeBytes: 0 })).toMatchObject({
      error: { code: "video_upload.empty" },
    });
  });

  it("si el almacenamiento falla, devuelve el error del puerto con su causa para los registros", async () => {
    const failure = { code: "video_upload.signing_failed", detail: "storage_http_500" } as const;
    const { request } = setup(signerFake(err(failure)));
    expect(await request(clip)).toEqual({ ok: false, error: failure });
  });
});
