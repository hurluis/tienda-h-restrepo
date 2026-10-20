import type { AdminRole } from "../domain";

/** El administrador con sesión, como lo usan las páginas y acciones del panel. Plano y serializable. */
export interface AdminDto {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: AdminRole;
}
