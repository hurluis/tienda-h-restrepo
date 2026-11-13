import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import type { PendingQuery, Sql } from "postgres";
import { afterAll, describe, expect, it, vi } from "vitest";

import { closeTestDatabase, hasTestDatabase, testDatabase } from "@/shared/testing/test-database";

import { type Category, isValidVideoSource, type Product, type VideoKind } from "../domain";
import { describeCategoryRepositoryContract } from "../testing/category-repository.contract";
import { describePhotoStoreContract } from "../testing/photo-store.contract";
import { aProduct, categoryId, productId, reference, slug } from "../testing/product-builder";
import { describeProductEditorContract } from "../testing/product-editor.contract";
import { describeProductRepositoryContract } from "../testing/product-repository.contract";

import {
  createPostgresPhotoReader,
  createPostgresPhotoStore,
  createPostgresProductEditor,
} from "./postgres-catalog-writes";
import {
  createPostgresCategoryRepository,
  createPostgresProductRepository,
} from "./postgres-repositories";
import {
  createPostgresVariantGroupEditor,
  createPostgresVariantGroupRepository,
} from "./postgres-variant-groups";
import {
  describeVariantGroupEditorContract,
  aVariantGroup,
  aVariantMember,
} from "../testing/variant-group-editor.contract";

import { STORE_CATEGORIES } from "./demo/store-categories";

/** Deja el catálogo de la base de pruebas solo con lo que pide cada prueba. */
async function resetCatalog(
  sql: Sql,
  categories: readonly Category[],
  products: readonly Product[],
) {
  await sql`truncate tienda.product_videos, tienda.product_images, tienda.products, tienda.categories, tienda.variant_groups`;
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
      variant_group_id: product.variant?.groupId ?? null,
      variant_options: product.variant ? sql.json({ ...product.variant.options }) : null,
      variant_position: product.variant?.position ?? null,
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
    if (product.videos.length > 0) {
      await sql`insert into tienda.product_videos ${sql(
        product.videos.map((video, position) => ({
          product_id: product.id,
          position,
          kind: video.kind,
          source: video.source,
          title: video.title,
        })),
      )}`;
    }
  }
}

const ADMIN_EMAIL = "catalogo-pruebas@ejemplo.com";
const ADMIN_PASSWORD = "clave-de-pruebas-del-catalogo";

/**
 * Sesión de un administrador de prueba, abierta con `tienda.admin_sign_in` como lo hará el panel. El
 * usuario es propio de este archivo para no pisar las pruebas del ingreso.
 */
async function adminSession(sql: Sql): Promise<string> {
  await sql`
    insert into tienda.admin_users (email, name, role, password_hash)
    values (${ADMIN_EMAIL}, 'Pruebas del catálogo', 'developer',
      extensions.crypt(${ADMIN_PASSWORD}, extensions.gen_salt('bf', 4)))
    on conflict (email) do update set password_hash = excluded.password_hash`;
  const [row] = await sql<{ outcome: string; session_token: string | null }[]>`
    select outcome, session_token from tienda.admin_sign_in(${ADMIN_EMAIL}, ${ADMIN_PASSWORD}, 'pruebas')`;
  const token = row?.session_token ?? null;
  if (token === null) throw new Error(`No se pudo abrir la sesión: ${row?.outcome}`);
  return token;
}

// Los contratos de escritura van en este mismo archivo: comparten tablas con los de lectura, y los
// archivos de Vitest corren en paralelo.
describe.skipIf(!hasTestDatabase)("catálogo en PostgreSQL (tienda_pruebas)", () => {
  const sql = testDatabase();
  afterAll(closeTestDatabase);

  describeVariantGroupEditorContract("postgres", async () => {
    await resetCatalog(sql, [], [aProduct()]);
    await sql`delete from tienda.products`;
    return {
      products: createPostgresProductRepository(sql),
      variantGroups: createPostgresVariantGroupRepository(sql),
      variantEditor: createPostgresVariantGroupEditor(sql, await adminSession(sql)),
    };
  });

  it("las funciones de variantes rechazan una sesión vencida sin escribir", async () => {
    await resetCatalog(sql, [], []);
    const editor = createPostgresVariantGroupEditor(sql, "0".repeat(64));
    const unauthorized = { ok: false, error: { code: "catalog_write.unauthorized" } };
    expect(await editor.save(aVariantGroup(), [])).toEqual(unauthorized);
    expect(await editor.remove(aVariantGroup().id)).toEqual(unauthorized);
    expect(await createPostgresVariantGroupRepository(sql).findAll()).toEqual([]);
  });

  it("las restricciones rechazan dimensiones incompletas y nunca dejan un grupo a medias", async () => {
    await resetCatalog(sql, [], [aProduct()]);
    const editor = createPostgresVariantGroupEditor(sql, await adminSession(sql));
    const product = aVariantMember("incompleto", "Carta", 0);
    await expect(
      editor.save({ ...aVariantGroup(), dimensions: ["Tamaño", "Color"] }, [product]),
    ).rejects.toThrow(/23514/);
    expect(await createPostgresVariantGroupRepository(sql).findAll()).toEqual([]);
  });

  const migrateLegacyModels = async () => {
    const files = (await readdir("supabase/migrations")).filter((file) =>
      file.endsWith("_tienda_variantes.sql"),
    );
    expect(files).toHaveLength(1);
    const migration = await readFile(join("supabase/migrations", files[0]!), "utf8");
    const conversion = migration.slice(
      migration.indexOf("-- No inventar opciones"),
      migration.indexOf("create or replace function tienda.admin_save_products"),
    );
    await sql.unsafe(conversion).simple();
  };

  it("la migración convierte modelos repetidos en grupos por condición sin perder fichas", async () => {
    const first = aProduct({
      id: productId("legado-nuevo"),
      slug: slug("legado-nuevo"),
      reference: reference("LEGADO-NUEVO"),
    });
    const second = aProduct({
      id: productId("legado-usado"),
      slug: slug("legado-usado"),
      reference: reference("LEGADO-USADO"),
      condition: "used",
      status: "sold_out",
    });
    await resetCatalog(sql, [], [first, second]);
    await sql`update tienda.products set model_key = 'Modelo legado'`;
    await migrateLegacyModels();
    const groups = await createPostgresVariantGroupRepository(sql).findAll();
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ name: "Modelo legado", dimensions: ["Condición"] });
    const products = await createPostgresProductRepository(sql).findAll();
    expect(products.map((p) => p.variant?.options)).toEqual([
      { Condición: "Nuevo" },
      { Condición: "Importada de segunda" },
    ]);
    expect(products.map((p) => ({ ...p, variant: null }))).toEqual([first, second]);
  });

  it("la migración rechaza un modelo con condición repetida antes de modificar sus productos", async () => {
    const first = aProduct({
      id: productId("legado-uno"),
      slug: slug("legado-uno"),
      reference: reference("LEGADO-UNO"),
    });
    const second = aProduct({
      id: productId("legado-dos"),
      slug: slug("legado-dos"),
      reference: reference("LEGADO-DOS"),
    });
    await resetCatalog(sql, [], [first, second]);
    await sql`update tienda.products set model_key = 'Duplicado legado'`;
    await expect(migrateLegacyModels()).rejects.toMatchObject({ code: "23514" });
    expect(await createPostgresVariantGroupRepository(sql).findAll()).toEqual([]);
    expect(
      (await createPostgresProductRepository(sql).findAll()).every((p) => p.variant === null),
    ).toBe(true);
  });

  describeProductRepositoryContract("postgres", async (products) => {
    await resetCatalog(sql, [], products);
    return createPostgresProductRepository(sql);
  });

  describeCategoryRepositoryContract("postgres", async (categories) => {
    await resetCatalog(sql, categories, []);
    return createPostgresCategoryRepository(sql);
  });

  describeProductEditorContract("postgres", async (existing) => {
    await resetCatalog(sql, [], existing);
    return {
      editor: createPostgresProductEditor(sql, await adminSession(sql)),
      products: createPostgresProductRepository(sql),
    };
  });

  describePhotoStoreContract("postgres", async (photoSrc) => {
    await sql`truncate tienda.product_photos`;
    return {
      store: createPostgresPhotoStore(sql, await adminSession(sql), photoSrc),
      reader: createPostgresPhotoReader(sql),
    };
  });

  it("sin una sesión vigente la base rechaza las escrituras del panel", async () => {
    const product = aProduct({ id: productId("sin-sesion"), slug: slug("sin-sesion") });
    await resetCatalog(sql, [], [product]);
    const expired = "0".repeat(64);
    const unauthorized = { ok: false, error: { code: "catalog_write.unauthorized" } };
    expect(
      await createPostgresProductEditor(sql, expired).save([{ ...product, name: "Cambiado" }]),
    ).toEqual(unauthorized);
    expect(
      await createPostgresPhotoStore(sql, expired, (id) => id).save({
        content: new Uint8Array([0xff, 0xd8, 0xff]),
        contentType: "image/jpeg",
      }),
    ).toEqual(unauthorized);
    expect((await createPostgresProductRepository(sql).findBySlug(product.slug))?.name).toBe(
      product.name,
    );
  });

  it("guardar varios productos es todo o nada: si uno falla, no cambia ninguno", async () => {
    const first = aProduct({
      id: productId("uno"),
      reference: reference("UNO-1"),
      slug: slug("uno"),
    });
    const second = aProduct({
      id: productId("dos"),
      reference: reference("DOS-1"),
      slug: slug("dos"),
    });
    await resetCatalog(sql, [], [first, second]);
    const editor = createPostgresProductEditor(sql, await adminSession(sql));
    // La referencia repetida viola la restricción única en el segundo producto.
    await expect(
      editor.save([
        { ...first, name: "Uno cambiado" },
        { ...second, reference: first.reference },
      ]),
    ).rejects.toThrow();
    expect((await createPostgresProductRepository(sql).findBySlug(first.slug))?.name).toBe(
      first.name,
    );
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

  it("la base rechaza más de 6 videos por producto y no cambia nada", async () => {
    const product = aProduct({ id: productId("muchos-videos"), slug: slug("muchos-videos") });
    await resetCatalog(sql, [], [product]);
    const editor = createPostgresProductEditor(sql, await adminSession(sql));
    const video = { kind: "youtube", source: "dQw4w9WgXcQ", title: "Video" } as const;
    await expect(
      editor.save([
        { ...product, name: "Cambiado", videos: Array.from({ length: 7 }, () => video) },
      ]),
    ).rejects.toThrow(/22023/);
    const stored = await createPostgresProductRepository(sql).findBySlug(product.slug);
    expect(stored?.name).toBe(product.name);
    expect(stored?.videos).toEqual([]);
  });

  describe("restricción product_videos_source (repite la regla del dominio)", () => {
    const FILES = "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/";
    const cases: readonly (readonly [VideoKind, string])[] = [
      ["youtube", "dQw4w9WgXcQ"],
      ["youtube", "dQw4w9WgXc"],
      ["youtube", "dQw4w9WgXcQ1"],
      ["youtube", "dQw4w9Wg Q"],
      ["vimeo", "76979871"],
      ["vimeo", "12345"],
      ["vimeo", "1234567890123"],
      ["vimeo", "7697987a"],
      ["file", `${FILES}videos/demo.mp4`],
      ["file", `${FILES}videos/demo.WEBM`],
      ["file", `${FILES}demo.mov`],
      ["file", `${FILES}videos/demo.mp4?token=1`],
      ["file", `${FILES}videos/demo.mp4#t=5`],
      ["file", `${FILES}videos/%2e%2e/demo.mp4`],
      ["file", `${FILES}videos%2Fdemo.mp4`],
      ["file", `${FILES}videos%5Cdemo.mp4`],
      ["file", `${FILES}videos/./demo.mp4`],
      ["file", `${FILES}videos/../privado/demo.mp4`],
      ["file", "https://otro-host.com/storage/v1/object/public/demo.mp4"],
      [
        "file",
        "https://sehqyucqizmfbfkphgpy.supabase.co.malo.com/storage/v1/object/public/demo.mp4",
      ],
      ["file", "http://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/demo.mp4"],
      ["file", `${FILES}${"a".repeat(2048)}.mp4`],
    ];

    // El título lleva el valor, recortado cuando es larguísimo.
    const titled = cases.map(
      ([kind, source]) =>
        [
          `${kind} ${source.length > 120 ? `${source.slice(0, 90)}… (${source.length} caracteres)` : source}`,
          kind,
          source,
        ] as const,
    );

    it.each(titled)("%s: la base decide igual que el dominio", async (_title, kind, source) => {
      const product = aProduct({ id: productId("con-check"), slug: slug("con-check") });
      await resetCatalog(sql, [], [product]);
      const insert = sql`
        insert into tienda.product_videos (product_id, position, kind, source, title)
        values (${product.id}, 0, ${kind}, ${source}, 'Video')`;
      // El dominio no conoce los prefijos permitidos: para los archivos se suma la regla del host.
      const expected =
        isValidVideoSource(kind, source) && (kind !== "file" || source.startsWith(FILES));
      if (expected) await expect(insert).resolves.toBeDefined();
      else
        await expect(insert).rejects.toMatchObject({
          code: "23514",
          constraint_name: "product_videos_source",
        });
    });
  });

  it("la migración del catálogo de ensayo borra solo los 30 productos de ensayo y lo que dejan huérfano", async () => {
    await resetCatalog(
      sql,
      [],
      [
        aProduct({
          id: productId("mf-4501"),
          reference: reference("MF-4501"),
          slug: slug("ensayo"),
          categoryId: categoryId("multifuncionales"),
          videos: [{ kind: "youtube", source: "dQw4w9WgXcQ", title: "Video" }],
        }),
        aProduct({
          id: productId("tn-401"),
          reference: reference("TN-401"),
          slug: slug("ensayo-sin-categoria-propia"),
          categoryId: categoryId("suministros"),
        }),
        // Un producto del dueño en una categoría de ensayo: se queda, y su categoría también.
        aProduct({
          id: productId("del-dueno"),
          reference: reference("DUENO-1"),
          slug: slug("del-dueno"),
          categoryId: categoryId("impresoras"),
          images: [{ src: "/fotos/00000000-0000-4000-8000-000000000001", alt: "Foto" }],
        }),
      ],
    );
    await sql`truncate tienda.product_photos`;
    await sql`
      insert into tienda.product_photos (id, content, content_type, sha256) values
        ('00000000-0000-4000-8000-000000000001', decode('ff', 'hex'), 'image/webp', extensions.digest('a', 'sha256')),
        ('00000000-0000-4000-8000-000000000002', decode('ff', 'hex'), 'image/webp', extensions.digest('b', 'sha256'))`;

    const migrations = (await readdir("supabase/migrations")).filter((file) =>
      file.endsWith("_tienda_catalogo_de_ensayo_fuera.sql"),
    );
    expect(migrations).toHaveLength(1);
    await sql
      .unsafe(await readFile(join("supabase/migrations", migrations[0] ?? ""), "utf8"))
      .simple();

    const column = async (query: PendingQuery<{ value: string }[]>) =>
      (await query).map((row) => row.value);
    expect(await column(sql`select id as value from tienda.products order by 1`)).toEqual([
      "del-dueno",
    ]);
    expect(await column(sql`select id as value from tienda.categories order by 1`)).toEqual([
      "impresoras",
    ]);
    expect(await column(sql`select product_id as value from tienda.product_videos`)).toEqual([]);
    expect(await column(sql`select id::text as value from tienda.product_photos`)).toEqual([
      "00000000-0000-4000-8000-000000000001",
    ]);
  });

  it("supabase/seed.sql carga el catálogo real, se puede correr dos veces y pasa el dominio", async () => {
    const PRODUCT_COUNT = 33;
    await resetCatalog(sql, [], []);
    const seedSql = await readFile("supabase/seed.sql", "utf8");
    await sql.unsafe(seedSql).simple();
    // Lo que se cambie de un producto de la semilla (o se le agregue) se restablece al volver a correrla.
    await sql`update tienda.products set price_cop = 1, status = 'hidden' where id = 'ma4000x'`;
    await sql`insert into tienda.product_videos (product_id, position, kind, source, title)
      values ('ma4000x', 0, 'youtube', 'dQw4w9WgXcQ', 'Video')`;
    await sql.unsafe(seedSql).simple();

    expect(await createPostgresCategoryRepository(sql).findAll()).toEqual(STORE_CATEGORIES);

    const [count] = await sql<{ products: number; videos: number }[]>`
      select (select count(*) from tienda.products)::int as products,
        (select count(*) from tienda.product_videos)::int as videos`;
    expect(count).toEqual({ products: PRODUCT_COUNT, videos: 0 });

    // findAll omite los productos que no pasan el dominio: que devuelva todos es la prueba.
    const products = await createPostgresProductRepository(sql).findAll();
    expect(products).toHaveLength(PRODUCT_COUNT);
    expect(products.every((product) => product.status === "available")).toBe(true);
    expect(
      products.every((product) => product.promotion === null && product.featured === null),
    ).toBe(true);
    expect(products.every((product) => product.videos.length === 0)).toBe(true);
    expect(products.find((product) => product.id === "ma4000x")?.price).toBe(2_600_000);
    expect(products.find((product) => product.id === "ilami-280")?.condition).toBe("used");
    expect(new Set(products.map((product) => product.reference)).size).toBe(PRODUCT_COUNT);
    expect(new Set(products.map((product) => product.slug)).size).toBe(PRODUCT_COUNT);

    // Todas las categorías tienen productos salvo "Equipos de oficina", que el dueño aún no trae.
    const withProducts = new Set(products.map((product) => product.categoryId));
    expect(
      STORE_CATEGORIES.filter((category) => !withProducts.has(category.id)).map((c) => c.id),
    ).toEqual(["equipos-de-oficina"]);

    const images = products.flatMap((product) => product.images);
    expect(images.filter((image) => !existsSync(join(process.cwd(), "public", image.src)))).toEqual(
      [],
    );

    const stored = await sql<{ product_id: string; images: number }[]>`
      select product_id, count(*)::int as images from tienda.product_images group by product_id`;
    expect(Object.fromEntries(stored.map((row) => [row.product_id, row.images]))).toEqual(
      Object.fromEntries(products.map((product) => [product.id, product.images.length])),
    );
    expect(stored.reduce((total, row) => total + row.images, 0)).toBe(images.length);

    // El bloque de productos nuevos se puede aplicar solo, sobre una base con las categorías y los 10 primeros.
    const marker = "-- Productos nuevos";
    expect(seedSql.split(marker)).toHaveLength(2);
    const newBlock = marker + seedSql.split(marker)[1];
    await sql`delete from tienda.products where id not in ('ma4000x', 'ma5500ifx', 'mp301spf', 'mp4001', 'mpc2003', 'mp5001', 'p502', 'a4-12x10', 'yt-320', 'wg258-154')`;
    await sql.unsafe(newBlock).simple();
    await sql.unsafe(newBlock).simple();
    expect(await createPostgresProductRepository(sql).findAll()).toHaveLength(PRODUCT_COUNT);
  });
});
