import { describe, expect, it } from "vitest";

import { ADMIN_ROLE_LABELS, ADMIN_ROLES, isAdminRole } from "./admin";
import { normalizeEmail } from "./credentials";

describe("roles del panel (sección 3.1.8)", () => {
  it("son el dueño y el desarrollador, con su nombre en español", () => {
    expect(ADMIN_ROLES.map((role) => ADMIN_ROLE_LABELS[role])).toEqual(["Dueño", "Desarrollador"]);
  });

  it("reconoce solo los roles conocidos", () => {
    expect(isAdminRole("owner")).toBe(true);
    expect(isAdminRole("developer")).toBe(true);
    expect(isAdminRole("admin")).toBe(false);
    expect(isAdminRole("Owner")).toBe(false);
  });
});

describe("normalizeEmail", () => {
  it("compara el correo sin mayúsculas ni espacios alrededor", () => {
    expect(normalizeEmail("  Duena@Tienda.CO \n")).toBe("duena@tienda.co");
  });
});
