import postgres, { type Sql } from "postgres";

import { err, ok } from "@/shared/kernel";

import type {
  CatalogWriteError,
  PhotoReader,
  PhotoStore,
  ProductEditor,
} from "../application/ports";
import type { Product } from "../domain";

/*
 * Escrituras del panel en PostgreSQL (ADR-0018 y ADR-0020). La tienda se conecta como
 * `tienda_app`, que no puede escribir en las tablas del catálogo: solo llama funciones `security definer`
 * que validan la sesión del administrador dentro de la base y fallan con SQLSTATE 42501 si no sirve.
 */

const UNAUTHORIZED: CatalogWriteError = { code: "catalog_write.unauthorized" };

const isUnauthorized = (error: unknown): boolean =>
  error instanceof postgres.PostgresError && error.code === "42501";

/**
 * postgres.js adjunta a todo error sus parámetros (aquí el token de la sesión) como propiedades ocultas que
 * un registro podría mostrar: se relanza un error nuevo con solo la función y el código.
 */
function withoutParameters(fn: string, error: unknown): Error {
  const code =
    error instanceof Error && "code" in error && typeof error.code === "string"
      ? error.code
      : "sin código";
  return new Error(`Falló ${fn} en la base de datos (${code})`);
}

/** Un producto con las claves que espera `tienda.admin_save_products`: todas presentes, `null` si no aplica. */
export const toProductRow = (product: Product) => ({
  id: product.id,
  reference: product.reference,
  slug: product.slug,
  name: product.name,
  category_id: product.categoryId,
  price_cop: product.price,
  condition: product.condition,
  condition_notes: product.conditionNotes,
  status: product.status,
  description: product.description,
  highlights: [...product.highlights],
  specifications: product.specifications.map(({ label, value }) => ({ label, value })),
  variant_group_id: product.variant?.groupId ?? null,
  variant_options: product.variant ? { ...product.variant.options } : null,
  variant_position: product.variant?.position ?? null,
  promo_price_cop: product.promotion?.price ?? null,
  promo_starts_on: product.promotion?.startsOn ?? null,
  promo_ends_on: product.promotion?.endsOn ?? null,
  featured_since: product.featured?.since ?? null,
  featured_until: product.featured?.until ?? null,
  financing_accepted: product.financing.accepted,
  financing_note: product.financing.note,
  created_on: product.createdOn,
  images: product.images.map(({ src, alt }) => ({ src, alt })),
  videos: product.videos.map(({ kind, source, title }) => ({ kind, source, title })),
});

/**
 * Guarda productos completos con sus fotos en una sola llamada: todos o ninguno. Una sola sentencia,
 * porque el cliente no encadena consultas por el pooler y `sql.begin` no sirve (ver `createDatabase`).
 * Otros errores (restricciones, red) se propagan: no son reglas de negocio.
 *
 * ponytail: la función acepta hasta 500 productos por llamada; un descuento a una categoría más grande
 * fallaría. Con un catálogo de decenas de productos sobra; si crece, partir en lotes y aceptar que el
 * descuento deje de ser todo o nada.
 */
export function createPostgresProductEditor(sql: Sql, sessionToken: string): ProductEditor {
  return {
    save: async (products) => {
      if (products.length === 0) return ok(undefined);
      try {
        await sql`select tienda.admin_save_products(${sessionToken}, ${sql.json(products.map(toProductRow))})`;
        return ok(undefined);
      } catch (error) {
        if (isUnauthorized(error)) return err(UNAUTHORIZED);
        throw withoutParameters("tienda.admin_save_products", error);
      }
    },
  };
}

/** Guarda una foto con `tienda.admin_save_photo`; `photoSrc` arma la ruta pública con su id. */
export function createPostgresPhotoStore(
  sql: Sql,
  sessionToken: string,
  photoSrc: (id: string) => string,
): PhotoStore {
  return {
    save: async (photo) => {
      try {
        const [row] = await sql<{ id: string }[]>`
          select tienda.admin_save_photo(${sessionToken}, ${photo.content}, ${photo.contentType}) as id`;
        if (row === undefined)
          throw new Error("tienda.admin_save_photo no devolvió el id de la foto");
        return ok({ src: photoSrc(row.id) });
      } catch (error) {
        if (isUnauthorized(error)) return err(UNAUTHORIZED);
        throw withoutParameters("tienda.admin_save_photo", error);
      }
    },
  };
}

/** Las fotos son públicas: `tienda_app` las lee directamente para servirlas. */
export function createPostgresPhotoReader(sql: Sql): PhotoReader {
  return {
    find: async (id) => {
      const [row] = await sql<{ content: Uint8Array; content_type: string }[]>`
        select content, content_type from tienda.product_photos where id = ${id}`;
      return row === undefined ? null : { content: row.content, contentType: row.content_type };
    },
  };
}
