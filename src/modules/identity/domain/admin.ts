/**
 * Quién administra la tienda desde el panel (sección 3.1.8). Son dos cuentas separadas, la del dueño y
 * la del desarrollador, para poder quitar un acceso sin tocar el otro. Las cuentas se crean fuera de la
 * tienda, con el hash calculado en el equipo del desarrollador.
 */
export const ADMIN_ROLES = ["owner", "developer"] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

/** Nombres de los roles tal como los dice el negocio. */
export const ADMIN_ROLE_LABELS: Readonly<Record<AdminRole, string>> = {
  owner: "Dueño",
  developer: "Desarrollador",
};

export const isAdminRole = (value: string): value is AdminRole =>
  ADMIN_ROLES.some((role) => role === value);

export interface Admin {
  readonly id: string;
  /** En minúsculas y sin espacios alrededor (`normalizeEmail`). */
  readonly email: string;
  readonly name: string;
  readonly role: AdminRole;
}
