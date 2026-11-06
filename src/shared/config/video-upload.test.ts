import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { VIDEO_FILE_URL_PREFIXES } from "./video-hosts";
import {
  MAX_VIDEO_BYTES,
  VIDEO_UPLOAD_ACCEPT,
  VIDEO_UPLOAD_BUCKET,
  VIDEO_UPLOAD_EXTENSIONS,
  VIDEO_UPLOAD_POLICY,
} from "./video-upload";

const MIGRATION = "supabase/migrations/20261105120000_tienda_bucket_videos.sql";

/** El bucket repite la política en la base: esta prueba avisa si el código y la migración se separan. */
describe("política de subida de videos y bucket de Supabase", () => {
  const sql = readFileSync(MIGRATION, "utf8");

  it("el bucket tiene el mismo nombre, el mismo tamaño máximo y los mismos tipos que el código", () => {
    expect(sql).toContain(`'${VIDEO_UPLOAD_BUCKET}'`);
    expect(sql).toContain(String(MAX_VIDEO_BYTES));
    const mimeTypes = /allowed_mime_types[\s\S]*?array\[([^\]]*)\]/i.exec(sql)?.[1] ?? "";
    expect([...mimeTypes.matchAll(/'([^']+)'/g)].map((match) => match[1])).toEqual(
      Object.keys(VIDEO_UPLOAD_EXTENSIONS),
    );
  });

  it("el bucket es público, se actualiza si ya existe y no abre ninguna política a anon ni a authenticated", () => {
    expect(sql).toMatch(/public\s*=\s*excluded\.public/);
    expect(sql).toMatch(/file_size_limit\s*=\s*excluded\.file_size_limit/);
    expect(sql).toMatch(/allowed_mime_types\s*=\s*excluded\.allowed_mime_types/);
    expect(sql).not.toMatch(/create\s+policy/i);
    expect(sql).not.toMatch(/do\s+nothing/i);
  });

  it("el máximo es de 50 MB, el accept sale de los mismos tipos y el bucket cuelga del prefijo público", () => {
    expect(MAX_VIDEO_BYTES).toBe(50 * 1024 * 1024);
    expect(VIDEO_UPLOAD_ACCEPT).toBe("video/mp4,video/webm");
    expect(VIDEO_UPLOAD_POLICY).toEqual({
      extensionByType: { "video/mp4": "mp4", "video/webm": "webm" },
      maxBytes: MAX_VIDEO_BYTES,
    });
    expect(VIDEO_FILE_URL_PREFIXES[0]).toMatch(/\/storage\/v1\/object\/public\/$/);
  });
});
