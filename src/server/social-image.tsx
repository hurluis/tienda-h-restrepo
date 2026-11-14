import "server-only";

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { STORE } from "@/shared/config/store";

// El original PNG evita perder el logotipo: el motor de imágenes sociales no admite WebP.
const logo = await readFile(join(process.cwd(), "docs/brand/logo-sin-fondo.png"), "base64");

export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 };

/** Imagen de servidor; los colores reproducen los tokens de DESIGN.md, sin CSS ni código de cliente. */
export function socialImage(subject: string) {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#f5f5f7",
        color: "#1d1d1f",
        padding: "48px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          background: "#ffffff",
          borderRadius: 28,
          padding: "38px 48px",
          borderBottom: "14px solid #96d63e",
        }}
      >
        {/* ImageResponse genera píxeles: next/image no se puede usar dentro de este árbol. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${logo}`} width={394} height={140} alt={STORE.name} />
        <div style={{ display: "flex", fontSize: 56, fontWeight: 700, lineHeight: 1.1 }}>
          {subject}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#3a7d14" }}>
          {STORE.city} · {STORE.name}
        </div>
      </div>
    </div>,
    SOCIAL_IMAGE_SIZE,
  );
}
