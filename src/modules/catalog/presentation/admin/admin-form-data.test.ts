import { describe, expect, it } from "vitest";

import {
  adminListSearch,
  formatSpecifications,
  parseAmount,
  parsePercent,
  parseSpecifications,
  readAdminListQuery,
  readBulkRequest,
  readNewProduct,
  readPhotoUpload,
  readProductChange,
} from "./admin-form-data";

const form = (entries: Record<string, string | readonly string[]>) => {
  const formData = new FormData();
  for (const [name, value] of Object.entries(entries)) {
    for (const item of typeof value === "string" ? [value] : value) formData.append(name, item);
  }
  return formData;
};

describe("lectura de los formularios del panel", () => {
  it("los precios se leen con o sin signo y puntos; vacío no es un número", () => {
    expect(parseAmount("$ 1.234.500")).toBe(1_234_500);
    expect(parseAmount("1234500")).toBe(1_234_500);
    expect(parseAmount(" ")).toBeNaN();
    // Centavos en cero sí; otros centavos, comas de miles o puntos mal puestos no cambian el precio en silencio.
    expect(parseAmount("1.500.000,00")).toBe(1_500_000);
    expect(parseAmount("12,5")).toBeNaN();
    expect(parseAmount("1,500,000")).toBeNaN();
    expect(parseAmount("1.5000")).toBeNaN();
    expect(parseAmount("12 mil")).toBeNaN();
    expect(parsePercent("15 %")).toBe(15);
    expect(parsePercent("12,5")).toBe(12.5);
    expect(parsePercent("")).toBeNaN();
  });

  it("especificaciones: una por línea con dos puntos; sin dos puntos queda sin valor", () => {
    const specs = parseSpecifications("Velocidad: 45 ppm\n\n  Papel: A3: A4 \nDúplex");
    expect(specs).toEqual([
      { label: "Velocidad", value: "45 ppm" },
      { label: "Papel", value: "A3: A4" },
      { label: "Dúplex", value: "" },
    ]);
    expect(formatSpecifications(specs.slice(0, 2))).toBe("Velocidad: 45 ppm\nPapel: A3: A4");
  });

  it.each([
    [
      { change: "price", price: "$ 14.900.000" },
      { kind: "price", price: 14_900_000, removePromotion: false },
    ],
    [
      { change: "price", price: "200000", removePromotion: "on" },
      { kind: "price", price: 200_000, removePromotion: true },
    ],
    [
      { change: "status", status: "hidden" },
      { kind: "status", status: "hidden" },
    ],
    [
      { change: "condition", condition: "used", conditionNotes: "Contador" },
      { kind: "condition", condition: "used", conditionNotes: "Contador" },
    ],
    [
      { change: "feature", featuredUntil: "" },
      { kind: "feature", until: null },
    ],
    [
      { change: "feature", featuredUntil: "2026-10-30" },
      { kind: "feature", until: "2026-10-30" },
    ],
    [{ change: "unfeature" }, { kind: "unfeature" }],
    [
      {
        change: "promotion",
        discountKind: "percentage",
        discountValue: "15",
        startsOn: "",
        endsOn: "2026-10-31",
      },
      {
        kind: "promotion",
        discount: { kind: "percentage", percent: 15 },
        period: { startsOn: null, endsOn: "2026-10-31" },
      },
    ],
    [
      {
        change: "promotion",
        discountKind: "final_price",
        discountValue: "$ 245.700",
        startsOn: "2026-10-20",
        endsOn: "2026-10-31",
      },
      {
        kind: "promotion",
        discount: { kind: "final_price", price: 245_700 },
        period: { startsOn: "2026-10-20", endsOn: "2026-10-31" },
      },
    ],
    [{ change: "remove_promotion" }, { kind: "remove_promotion" }],
    [
      { change: "financing", financingAccepted: "on", financingNote: "12 cuotas" },
      { kind: "financing", accepted: true, note: "12 cuotas" },
    ],
    [{ change: "financing" }, { kind: "financing", accepted: false, note: "" }],
  ] as const)("lee el cambio %o", (entries, change) => {
    expect(readProductChange(form({ productId: "p-1", ...entries }))).toEqual({
      productId: "p-1",
      change,
    });
  });

  it("lee los detalles con las fotos en orden, puntos clave y especificaciones", () => {
    const request = readProductChange(
      form({
        productId: "p-1",
        change: "details",
        name: "Impresora",
        categoryId: "impresoras",
        reference: "IMP-001",
        description: "Para bodegas.",
        highlights: "203 dpi\n\n Corte automático ",
        specifications: "Ancho: 108 mm",
        modelKey: " ",
        imageSrc: ["/fotos/b", "/fotos/a"],
        imageAlt: ["Lateral"],
      }),
    );
    expect(request?.change).toEqual({
      kind: "details",
      details: {
        name: "Impresora",
        categoryId: "impresoras",
        reference: "IMP-001",
        description: "Para bodegas.",
        highlights: ["203 dpi", "Corte automático"],
        specifications: [{ label: "Ancho", value: "108 mm" }],
        images: [
          { src: "/fotos/b", alt: "Lateral" },
          { src: "/fotos/a", alt: "" },
        ],
        modelKey: null,
      },
    });
  });

  it("lee los videos en orden, emparejando cada enlace con su título", () => {
    const request = readProductChange(
      form({
        productId: "p-1",
        change: "videos",
        videoUrl: ["https://youtu.be/dQw4w9WgXcQ", " https://vimeo.com/76979871 "],
        videoTitle: ["Cambio de tóner", ""],
      }),
    );
    expect(request?.change).toEqual({
      kind: "videos",
      videos: [
        { url: "https://youtu.be/dQw4w9WgXcQ", title: "Cambio de tóner" },
        { url: " https://vimeo.com/76979871 ", title: "" },
      ],
    });
  });

  it("videos: una fila sin enlace se ignora sin correr los títulos, y sin filas queda la lista vacía", () => {
    const request = readProductChange(
      form({
        productId: "p-1",
        change: "videos",
        videoUrl: ["https://youtu.be/dQw4w9WgXcQ", "  ", "https://vimeo.com/76979871"],
        videoTitle: ["Uno", "Huérfano", "Tres"],
      }),
    );
    expect(request?.change).toEqual({
      kind: "videos",
      videos: [
        { url: "https://youtu.be/dQw4w9WgXcQ", title: "Uno" },
        { url: "https://vimeo.com/76979871", title: "Tres" },
      ],
    });
    expect(readProductChange(form({ productId: "p-1", change: "videos" }))?.change).toEqual({
      kind: "videos",
      videos: [],
    });
    // Un título que falta cuenta como vacío.
    expect(
      readProductChange(
        form({ productId: "p-1", change: "videos", videoUrl: "https://vimeo.com/76979871" }),
      )?.change,
    ).toEqual({ kind: "videos", videos: [{ url: "https://vimeo.com/76979871", title: "" }] });
  });

  it.each<Record<string, string>>([
    {},
    { productId: "p-1" },
    { productId: " ", change: "unfeature" },
    { productId: "p-1", change: "borrar" },
    { productId: "p-1", change: "status", status: "vendido" },
    { productId: "p-1", change: "condition", condition: "roto" },
    { productId: "p-1", change: "promotion", discountKind: "regalo" },
  ])("un formulario alterado no se lee: %o", (entries) => {
    expect(readProductChange(form(entries))).toBeNull();
  });

  it("un campo que llega como archivo en vez de texto cuenta como vacío", () => {
    const formData = form({ productId: "p-1", change: "details" });
    formData.append("name", new Blob(["x"]));
    formData.append("imageSrc", new Blob(["x"]));
    const request = readProductChange(formData);
    expect(request?.change.kind === "details" && request.change.details).toMatchObject({
      name: "",
      images: [],
    });
  });

  it("producto nuevo (A2): lo obligatorio y lo opcional, con condición Nuevo por defecto", () => {
    expect(
      readNewProduct(
        form({
          name: "Tóner",
          price: "320.000",
          categoryId: "suministros",
          imageSrc: "/fotos/a",
          imageAlt: "",
        }),
      ),
    ).toEqual({
      name: "Tóner",
      price: 320_000,
      categoryId: "suministros",
      images: [{ src: "/fotos/a", alt: "" }],
      condition: "new",
      conditionNotes: "",
      reference: "",
      description: "",
    });
    expect(readNewProduct(form({ condition: "like_new" }))?.condition).toBe("like_new");
    expect(readNewProduct(form({ condition: "roto" }))).toBeNull();
  });

  it("descuento a varios (A13): aplicar a una categoría o quitar de una selección", () => {
    expect(
      readBulkRequest(
        form({
          operation: "apply",
          target: "category",
          categoryId: "impresoras",
          discountKind: "percentage",
          discountValue: "10",
          startsOn: "",
          endsOn: "2026-10-31",
        }),
      ),
    ).toEqual({
      operation: "apply",
      input: {
        target: { categoryId: "impresoras" },
        discount: { kind: "percentage", percent: 10 },
        period: { startsOn: null, endsOn: "2026-10-31" },
      },
    });
    expect(
      readBulkRequest(form({ operation: "remove", target: "selection", productIds: ["a", "b"] })),
    ).toEqual({ operation: "remove", input: { target: { productIds: ["a", "b"] } } });
  });

  it.each<Record<string, string>>([
    { operation: "apply", target: "todo" },
    { operation: "borrar", target: "category" },
    { operation: "apply", target: "category", discountKind: "regalo" },
  ])("un descuento a varios alterado no se lee: %o", (entries) => {
    expect(readBulkRequest(form(entries))).toBeNull();
  });

  it("lee la foto subida como bytes con su tipo", async () => {
    const formData = new FormData();
    formData.append(
      "photo",
      new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: "image/jpeg" }),
    );
    expect(await readPhotoUpload(formData)).toEqual({
      bytes: new Uint8Array([0xff, 0xd8, 0xff]),
      contentType: "image/jpeg",
    });
    expect(await readPhotoUpload(form({ photo: "no es un archivo" }))).toBeNull();
  });
});

describe("filtros de la lista del panel en la URL (A7)", () => {
  it("lee la consulta y descarta valores desconocidos", () => {
    expect(
      readAdminListQuery({
        q: [" toner ", "otro"],
        categoria: "suministros",
        estado: "hidden",
        condicion: "roto",
      }),
    ).toEqual({
      search: "toner",
      categoryId: "suministros",
      status: "hidden",
      condition: undefined,
    });
    expect(readAdminListQuery({})).toEqual({
      search: undefined,
      categoryId: undefined,
      status: undefined,
      condition: undefined,
    });
  });

  it("escribe solo los filtros que tienen valor", () => {
    expect(adminListSearch({})).toBe("");
    expect(
      adminListSearch({ search: " tóner negro ", status: "sold_out", condition: "used" }),
    ).toBe("?q=t%C3%B3ner+negro&estado=sold_out&condicion=used");
    const query = { search: "mf", categoryId: "multifuncionales" };
    expect(
      readAdminListQuery(Object.fromEntries(new URLSearchParams(adminListSearch(query)))),
    ).toMatchObject(query);
  });
});
