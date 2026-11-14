import { expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { socialImage } from "./social-image";
it("genera imagen social PNG con el logotipo original", async () => {
  const image = socialImage("Argolladoras y perforadoras");
  const bytes = Buffer.from(await image.arrayBuffer());
  expect(image.headers.get("content-type")).toBe("image/png");
  expect(bytes.toString("hex", 0, 8)).toBe("89504e470d0a1a0a");
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
});
