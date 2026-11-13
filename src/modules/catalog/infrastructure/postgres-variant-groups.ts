import postgres, { type Sql } from "postgres";

import { calendarDate, err, ok } from "@/shared/kernel";

import type { VariantGroupEditor, VariantGroupRepository } from "../application/ports";
import { createVariantGroup, type VariantGroup } from "../domain";

import { toProductRow } from "./postgres-catalog-writes";

interface GroupRow {
  readonly id: string;
  readonly name: string;
  readonly dimensions: readonly string[];
  readonly created_on: string;
}

export function createPostgresVariantGroupRepository(sql: Sql): VariantGroupRepository {
  return {
    findAll: async () => {
      const rows = await sql<GroupRow[]>`
        select id, name, dimensions, created_on::text from tienda.variant_groups order by name, id`;
      return rows.flatMap((row) => {
        const group = createVariantGroup({
          id: row.id,
          name: row.name,
          dimensions: row.dimensions,
          createdOn: calendarDate(row.created_on),
        });
        if (group.ok) return [group.value];
        console.error("Grupo omitido: no cumple las reglas del catálogo", row.id, group.error.code);
        return [];
      });
    },
  };
}

function writeError(error: unknown) {
  if (error instanceof postgres.PostgresError) {
    if (error.code === "42501") return err({ code: "catalog_write.unauthorized" } as const);
    if (error.code === "23514" && error.constraint_name === "products_variant_single_group") {
      return err({ code: "variant.already_grouped" } as const);
    }
    if (error.code === "23505" && error.constraint_name === "products_variant_position_unique") {
      return err({ code: "variant.invalid_order" } as const);
    }
    if (error.code === "23505" && error.constraint_name === "products_variant_options_unique") {
      return err({ code: "variant.duplicate_options" } as const);
    }
  }
  // Los errores de postgres.js llevan parámetros ocultos, incluido el token de sesión.
  const code = error instanceof postgres.PostgresError ? error.code : "sin código";
  throw new Error(`Falló la escritura del grupo de variantes (${code})`);
}

const groupRow = (group: VariantGroup) => ({
  id: group.id,
  name: group.name,
  dimensions: [...group.dimensions],
  created_on: group.createdOn,
});

/** Cada operación reemplaza el grupo y todas sus variantes en una sola sentencia autenticada. */
export function createPostgresVariantGroupEditor(
  sql: Sql,
  sessionToken: string,
): VariantGroupEditor {
  return {
    save: async (group, products) => {
      try {
        await sql`select tienda.admin_save_variant_group(${sessionToken},
          ${sql.json(groupRow(group))}, ${sql.json(products.map(toProductRow))})`;
        return ok(undefined);
      } catch (error) {
        return writeError(error);
      }
    },
    remove: async (id) => {
      try {
        await sql`select tienda.admin_delete_variant_group(${sessionToken}, ${id})`;
        return ok(undefined);
      } catch (error) {
        return writeError(error);
      }
    },
  };
}
