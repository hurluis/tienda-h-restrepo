import { readFile } from "node:fs/promises";

import type { Sql } from "postgres";
import { afterAll, describe, expect, it, vi } from "vitest";

import { calendarDate } from "@/shared/kernel";
import { closeTestDatabase, hasTestDatabase, testDatabase } from "@/shared/testing/test-database";

import type { Category, Product } from "../domain";
import { describeCategoryRepositoryContract } from "../testing/category-repository.contract";
import { aProduct, productId, reference, slug } from "../testing/product-builder";
import { describeProductRepositoryContract } from "../testing/product-repository.contract";

import {
  createPostgresCategoryRepository,
  createPostgresProductRepository,
} from "./postgres-repositories";
import { buildSeedCatalog } from "./seed/build-seed-catalog";

/** Deja el catálogo de la base de pruebas solo con lo que pide cada prueba. */
async function resetCatalog(
  sql: Sql,
  categories: readonly Category[],
  products: readonly Product[],
) {
  await sql`truncate tienda.product_images, tienda.products, tienda.categories`;
  // Cada producto necesita su categoría (llave foránea): se crean las que falten.
  const missing = [...new Set(products.map((product) => product.categoryId))]
    .filter((id) => !categories.some((category) => category.id === id))
    .map((id, index) => ({ id, slug: id, name: id, position: 100 + index, imageSrc: null }));
  const allCategories = [...categories, ...missing];
  if (allCategories.length > 0) {
    await sql`insert into tienda.categories ${sql(
      allCategories.map((category) => ({
        id: category.id,
        slug: category.slug,
        name: category.name,
        position: category.position,
        image_src: category.imageSrc,
      })),
    )}`;
  }
  for (const product of products) {
    await sql`insert into tienda.products ${sql({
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
      highlights: sql.json([...product.highlights]),
      specifications: sql.json(product.specifications.map((spec) => ({ ...spec }))),
      model_key: product.modelKey,
      promo_price_cop: product.promotion?.price ?? null,
      promo_starts_on: product.promotion?.startsOn ?? null,
      promo_ends_on: product.promotion?.endsOn ?? null,
      featured_since: product.featured?.since ?? null,
      featured_until: product.featured?.until ?? null,
      financing_accepted: product.financing.accepted,
      financing_note: product.financing.note,
      created_on: product.createdOn,
    })}`;
    await sql`insert into tienda.product_images ${sql(
      product.images.map((image, position) => ({
        product_id: product.id,
        position,
        src: image.src,
        alt: image.alt,
      })),
    )}`;
  }
}

describe.skipIf(!hasTestDatabase)("catálogo en PostgreSQL (tienda_pruebas)", () => {
  const sql = testDatabase();
  afterAll(closeTestDatabase);

  describeProductRepositoryContract("postgres", async (products) => {
    await resetCatalog(sql, [], products);
    return createPostgresProductRepository(sql);
  });

  describeCategoryRepositoryContract("postgres", async (categories) => {
    await resetCatalog(sql, categories, []);
    return createPostgresCategoryRepository(sql);
  });

  it("un producto que no cumple el dominio (sin fotos) se omite y no tumba el catálogo", async () => {
    const valid = aProduct({ id: productId("valido"), slug: slug("valido") });
    const withoutImages = aProduct({
      id: productId("sin-fotos"),
      reference: reference("SIN-FOTOS"),
      slug: slug("sin-fotos"),
    });
    await resetCatalog(sql, [], [valid, withoutImages]);
    await sql`delete from tienda.product_images where product_id = ${withoutImages.id}`;
    vi.spyOn(console, "error").mockImplementation(() => {});
    const found = await createPostgresProductRepository(sql).findAll();
    expect(found.map((product) => product.id)).toEqual(["valido"]);
  });

  it("supabase/seed.sql es el catálogo de ejemplo con las fechas del 2026-10-19 y pasa el dominio", async () => {
    await resetCatalog(sql, [], []);
    await sql.unsafe(await readFile("supabase/seed.sql", "utf8")).simple();
    const seed = buildSeedCatalog(calendarDate("2026-10-19"));
    const byId = (a: Product, b: Product) => a.id.localeCompare(b.id);
    expect(await createPostgresCategoryRepository(sql).findAll()).toEqual(seed.categories);
    expect([...(await createPostgresProductRepository(sql).findAll())].sort(byId)).toEqual(
      [...seed.products].sort(byId),
    );
  });
});
