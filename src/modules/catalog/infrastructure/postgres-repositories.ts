import type { PendingQuery, Row, Sql } from "postgres";

import { calendarDate, cop, unwrap } from "@/shared/kernel";

import type { CategoryRepository, ProductRepository } from "../application/ports";
import {
  type Category,
  createProduct,
  parseCategoryId,
  parseProductId,
  parseProductReference,
  parseSlug,
  type Product,
  type ProductCondition,
  type ProductImage,
  type ProductStatus,
  type ProductVideo,
  type Specification,
} from "../domain";

/*
 * Repositorios del catálogo sobre PostgreSQL (ADR-0018), esquema `tienda`. Las fechas del negocio se
 * leen como texto (`::text`): convertirlas a `Date` las correría a UTC-5. Los `bigint` llegan como texto
 * y se convierten a pesos enteros. Cada producto pasa otra vez por las reglas del dominio.
 */

interface ProductRow {
  readonly id: string;
  readonly reference: string;
  readonly slug: string;
  readonly name: string;
  readonly category_id: string;
  readonly price_cop: string;
  readonly condition: ProductCondition;
  readonly condition_notes: string;
  readonly status: ProductStatus;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specifications: readonly Specification[];
  readonly images: readonly ProductImage[];
  readonly videos: readonly ProductVideo[];
  readonly variant_group_id: string | null;
  readonly variant_options: Readonly<Record<string, string>> | null;
  readonly variant_position: number | null;
  readonly promo_price_cop: string | null;
  readonly promo_starts_on: string | null;
  readonly promo_ends_on: string | null;
  readonly featured_since: string | null;
  readonly featured_until: string | null;
  readonly financing_accepted: boolean;
  readonly financing_note: string;
  readonly created_on: string;
  readonly updated_on: string;
}

const optionalDate = (value: string | null) => (value === null ? null : calendarDate(value));

/**
 * Un producto que no cumple el dominio (por ejemplo, editado a mano sin fotos) se omite y se registra,
 * en lugar de tumbar todo el catálogo y la compilación. ponytail: aviso solo en los registros; el panel
 * (fase 3) impedirá guardarlo.
 */
function toProduct(row: ProductRow): Product[] {
  const product = createProduct({
    id: unwrap(parseProductId(row.id)),
    reference: unwrap(parseProductReference(row.reference)),
    slug: unwrap(parseSlug(row.slug)),
    name: row.name,
    categoryId: unwrap(parseCategoryId(row.category_id)),
    price: cop(Number(row.price_cop)),
    condition: row.condition,
    conditionNotes: row.condition_notes,
    status: row.status,
    description: row.description,
    highlights: row.highlights,
    specifications: row.specifications,
    images: row.images,
    videos: row.videos,
    variant:
      row.variant_group_id === null
        ? null
        : {
            groupId: row.variant_group_id,
            options: row.variant_options ?? {},
            position: row.variant_position ?? -1,
          },
    promotion:
      row.promo_price_cop === null || row.promo_ends_on === null
        ? null
        : {
            price: cop(Number(row.promo_price_cop)),
            startsOn: optionalDate(row.promo_starts_on),
            endsOn: calendarDate(row.promo_ends_on),
          },
    featured:
      row.featured_since === null
        ? null
        : { since: calendarDate(row.featured_since), until: optionalDate(row.featured_until) },
    financing: { accepted: row.financing_accepted, note: row.financing_note },
    createdOn: calendarDate(row.created_on),
    updatedOn: calendarDate(row.updated_on),
  });
  if (product.ok) return [product.value];
  console.error(
    "Producto omitido: no cumple las reglas del catálogo",
    row.id,
    product.error.issues,
  );
  return [];
}

export function createPostgresProductRepository(sql: Sql): ProductRepository {
  const select = async (filter: PendingQuery<Row[]>) => {
    const rows = await sql<ProductRow[]>`
      select p.id, p.reference, p.slug, p.name, p.category_id, p.price_cop, p.condition,
        p.condition_notes, p.status, p.description, p.highlights, p.specifications, p.variant_group_id, p.variant_options, p.variant_position,
        p.promo_price_cop, p.promo_starts_on::text, p.promo_ends_on::text,
        p.featured_since::text, p.featured_until::text, p.financing_accepted, p.financing_note,
        p.created_on::text, (p.updated_at at time zone 'America/Bogota')::date::text as updated_on,
        coalesce(
          (select json_agg(json_build_object('src', i.src, 'alt', i.alt) order by i.position)
            from tienda.product_images i where i.product_id = p.id),
          '[]'
        ) as images,
        coalesce(
          (select json_agg(
              json_build_object('kind', v.kind, 'source', v.source, 'title', v.title)
              order by v.position)
            from tienda.product_videos v where v.product_id = p.id),
          '[]'
        ) as videos
      from tienda.products p
      ${filter}
      order by p.id`;
    return rows.flatMap(toProduct);
  };
  return {
    findAll: () => select(sql``),
    findBySlug: async (slug) => (await select(sql`where p.slug = ${slug}`))[0] ?? null,
    findByIds: async (ids) => (ids.length === 0 ? [] : select(sql`where p.id in ${sql(ids)}`)),
  };
}

interface CategoryRow {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly position: number;
  readonly image_src: string | null;
}

export function createPostgresCategoryRepository(sql: Sql): CategoryRepository {
  return {
    findAll: async () => {
      const rows = await sql<CategoryRow[]>`
        select id, slug, name, position, image_src from tienda.categories order by position, id`;
      return rows.map((row): Category => ({
        id: unwrap(parseCategoryId(row.id)),
        slug: unwrap(parseSlug(row.slug)),
        name: row.name,
        position: row.position,
        imageSrc: row.image_src,
      }));
    },
  };
}
