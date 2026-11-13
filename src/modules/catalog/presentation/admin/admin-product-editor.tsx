"use client";

import type { Route } from "next";
import Link from "next/link";

import { routes } from "@/shared/config/routes";
import { Badge } from "@/shared/ui/badge";
import { ChevronLeftIcon } from "@/shared/ui/icons";

import type { AdminCategoryDto, AdminProductDto, VariantGroupDto } from "../../application";
import { ConditionBadge } from "../condition-badge";
import { displayName } from "../display-name";

import styles from "./admin.module.css";
import type {
  PhotoUploadAction,
  ProductChangeAction,
  VideoUploadRequestAction,
} from "./admin-form-state";
import {
  ConditionSection,
  DetailsSection,
  FeaturedSection,
  FinancingSection,
  PriceSection,
  PromotionSection,
  StatusSection,
} from "./product-editor-sections";
import { ProductVariantsSection } from "./product-variants-section";
import type { VariantAction } from "./variant-form-state";
import { VideoSection } from "./video-manager";

/**
 * Editor completo de un producto (A1, A3, A4, A6, A9 a A12, y sus videos). Cada sección guarda por su
 * cuenta, en el orden de uso del dueño: precio y estado primero; fotos y datos, y videos al final.
 * Tras guardar, la página vuelve a pintarse con el producto como quedó (la Server Action refresca la
 * ruta).
 */
export function AdminProductEditor({
  product,
  categories,
  today,
  changeAction,
  uploadPhotoAction,
  requestVideoUploadAction,
  videoUploadAvailable,
  listHref,
  variantGroups,
  variantAction,
}: {
  product: AdminProductDto;
  categories: readonly AdminCategoryDto[];
  today: string;
  changeAction: ProductChangeAction;
  uploadPhotoAction: PhotoUploadAction;
  requestVideoUploadAction: VideoUploadRequestAction;
  /** Si este entorno puede subir videos como archivo (hay clave de servicio del almacenamiento). */
  videoUploadAvailable: boolean;
  listHref: Route;
  variantGroups: readonly VariantGroupDto[];
  variantAction: VariantAction;
}) {
  const sectionProps = { product, changeAction };
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.back} href={listHref}>
          <ChevronLeftIcon />
          Productos
        </Link>
        <h1>{displayName(product.name)}</h1>
        <div className={styles.headerMeta}>
          <span>Ref. {product.reference}</span>
          <ConditionBadge condition={product.condition} />
          {product.status === "sold_out" && <Badge tone="soldOut">Agotado</Badge>}
          {product.status === "hidden" ? (
            <Badge tone="neutral">Oculto</Badge>
          ) : (
            <a
              className={styles.link}
              href={routes.product(product.slug)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver en la tienda
              <span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          )}
        </div>
      </header>
      <PriceSection {...sectionProps} />
      <StatusSection {...sectionProps} />
      <PromotionSection {...sectionProps} today={today} />
      <FeaturedSection {...sectionProps} today={today} />
      <FinancingSection {...sectionProps} />
      <ConditionSection {...sectionProps} />
      <ProductVariantsSection product={product} groups={variantGroups} action={variantAction} />
      <DetailsSection
        {...sectionProps}
        categories={categories}
        uploadPhotoAction={uploadPhotoAction}
      />
      <VideoSection
        {...sectionProps}
        requestVideoUploadAction={requestVideoUploadAction}
        videoUploadAvailable={videoUploadAvailable}
      />
    </div>
  );
}
