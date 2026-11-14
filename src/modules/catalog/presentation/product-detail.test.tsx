import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ProductDetailDto } from "../application";
import { PRODUCT_CONDITIONS } from "../domain";

import { ProductDetail } from "./product-detail";

const product: ProductDetailDto = {
  id: "mf",
  slug: "mf-4501-cn",
  reference: "MF-4501-CN",
  name: "Multifuncional láser",
  category: { slug: "multifuncionales", name: "Multifuncionales" },
  condition: "like_new",
  isUniquePiece: true,
  status: "available",
  image: { src: "/a.webp", alt: "a" },
  images: [{ src: "/a.webp", alt: "a" }],
  videos: [],
  price: {
    amount: 245_700,
    regularAmount: 289_000,
    onSale: true,
    savings: 43_300,
    discountPercent: 15,
    offerEndsOn: "2026-10-31",
  },
  financing: { accepted: true, note: "" },
  description: "Equipo reacondicionado.",
  highlights: [],
  specifications: [{ label: "Velocidad", value: "45 ppm" }],
  conditionNotes: "Contador: 38.200 páginas.",
  maxOrderQuantity: 1,
  variantSelector: [],
  variantGroup: null,
  related: [],
};

describe("ProductDetail", () => {
  it("un equipo reacondicionado muestra su estado y la nota de financiamiento por defecto (C14, C19)", () => {
    render(<ProductDetail product={product} action={<button type="button">Pedir</button>} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Multifuncional láser" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Estado del equipo: Reacondicionada")).toBeInTheDocument();
    expect(screen.getByText("Contador: 38.200 páginas.")).toBeInTheDocument();
    expect(screen.getByText("Consulta las condiciones por WhatsApp.")).toBeInTheDocument();
    expect(screen.getByText("Disponible: 1 unidad")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pedir" })).toBeInTheDocument();
  });

  it("agotado explica qué hacer y no muestra precio", () => {
    render(<ProductDetail product={{ ...product, status: "sold_out" }} action={null} />);
    expect(screen.getByText(/Este equipo ya se vendió/)).toBeInTheDocument();
    expect(screen.queryByText(/Precio:/)).not.toBeInTheDocument();
  });

  it("el bloque de detalles se llama «Sobre este artículo», porque también se vende papelería", () => {
    render(<ProductDetail product={product} action={null} />);
    expect(screen.getByRole("heading", { name: "Sobre este artículo" })).toBeInTheDocument();
    expect(screen.queryByText("Sobre este equipo")).not.toBeInTheDocument();
  });

  it("avisa que se reciben tarjetas débito y crédito, solo como información, en cualquier condición y también agotado", () => {
    for (const condition of PRODUCT_CONDITIONS) {
      for (const status of ["available", "sold_out"] as const) {
        const { unmount } = render(
          <ProductDetail product={{ ...product, condition, status }} action={null} />,
        );
        const notice = screen.getByText("Recibimos todas las tarjetas, débito y crédito.");
        expect(notice.closest("aside")).toHaveAccessibleName("Comprar");
        expect(notice.closest("p")?.querySelector("a, button, input")).toBeNull();
        unmount();
      }
    }
  });

  it("ya no muestra los tres textos con ícono bajo los botones de compra", () => {
    render(<ProductDetail product={product} action={null} />);
    expect(screen.queryByText(/El mensaje llega con el nombre/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Puedes verlo en la tienda de/)).not.toBeInTheDocument();
    expect(screen.queryByText(/te confirmamos por WhatsApp el estado y la garantía/)).toBeNull();
    expect(screen.queryByText(/Garantía de fábrica|Revisado y probado/)).not.toBeInTheDocument();
  });

  it("muestra sus condiciones con los rótulos nuevos", () => {
    render(
      <ProductDetail
        product={{
          ...product,
          condition: "used",
          conditionNotes: "",
          variantSelector: [
            {
              dimension: "Condición",
              currentValue: "Importada de segunda",
              values: [
                { slug: "a", value: "Nuevo", status: "available", isCurrent: false },
                { slug: "b", value: "Importada de segunda", status: "available", isCurrent: true },
              ],
            },
          ],
        }}
        action={null}
      />,
    );
    expect(screen.getByText("Estado del equipo: Importada de segunda")).toBeInTheDocument();
    expect(
      screen.getByText("Equipo usado traído de otro país. Puede tener señales de uso."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nuevo" })).toHaveAttribute("href", "/producto/a");
    expect(screen.getByRole("link", { name: "Importada de segunda" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("la variante actual agotada mantiene su enlace y texto de estado debajo del precio", () => {
    render(
      <ProductDetail
        product={{
          ...product,
          status: "sold_out",
          variantSelector: [
            {
              dimension: "Tamaño",
              currentValue: "Oficio",
              values: [
                { value: "Oficio", slug: product.slug, isCurrent: true, status: "sold_out" },
                { value: "Carta", slug: "carta", isCurrent: false, status: "available" },
              ],
            },
          ],
        }}
        action={null}
      />,
    );
    const current = screen.getByRole("link", { name: "Oficio · Agotado" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.closest("aside")).toHaveAccessibleName("Comprar");
    expect(screen.getByRole("link", { name: "Carta" })).not.toHaveAttribute("aria-current");
  });

  it("los videos de la ficha llegan a la galería como fachadas, sin cargar nada de terceros", () => {
    const { container } = render(
      <ProductDetail
        product={{
          ...product,
          images: [...product.images, { src: "/b.webp", alt: "b" }],
          videos: [{ kind: "youtube", source: "M7lc1UVf-VE", title: "Demostración" }],
        }}
        action={null}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Reproducir video: Demostración" }),
    ).toBeInTheDocument();
    expect(container.querySelector("iframe, video")).toBeNull();
  });

  it("una ficha sin videos no ofrece reproducir nada", () => {
    render(<ProductDetail product={product} action={null} />);
    expect(screen.queryByRole("button", { name: /Reproducir/ })).not.toBeInTheDocument();
  });

  it("un equipo nuevo no muestra el recuadro de estado", () => {
    render(
      <ProductDetail
        product={{ ...product, condition: "new", isUniquePiece: false }}
        action={null}
      />,
    );
    expect(screen.queryByText(/Estado del equipo/)).not.toBeInTheDocument();
  });
});
