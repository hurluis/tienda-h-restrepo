import { describe, expect, it } from "vitest";

import { errorSummary } from "./error-summary";

describe("errorSummary (registros sin secretos)", () => {
  it("deja el tipo, el código y el mensaje, no los parámetros de la consulta", () => {
    const error = Object.assign(new TypeError("permission denied"), {
      code: "42501",
      parameters: ["token-secreto"],
      query: "select tienda.admin_save_products($1, $2)",
    });
    const summary = errorSummary(error);
    expect(summary).toEqual({ name: "TypeError", code: "42501", message: "permission denied" });
    expect(JSON.stringify(summary)).not.toContain("token-secreto");
  });

  it("un código que no es texto, o algo que no es un Error, también se resume", () => {
    expect(errorSummary(Object.assign(new Error("x"), { code: 7 }))).toEqual({
      name: "Error",
      code: null,
      message: "x",
    });
    expect(errorSummary("se cayó")).toEqual({ name: "Error", code: null, message: "se cayó" });
  });
});
