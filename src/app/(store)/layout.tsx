import { Suspense } from "react";

import { listCategories } from "@/server/catalog-queries";
import { copyrightYear, searchServices, siteUrl } from "@/server/site";
import { contactChatLink } from "@/server/whatsapp";
import { Toaster } from "@/shared/ui/toast";
import { StoreJsonLd } from "@/shared/seo/store-json-ld";
import { WebsiteJsonLd } from "@/shared/seo/website-json-ld";

import { Analytics } from "./_components/analytics";
import { FloatingActions } from "./_components/floating-actions";
import { LegalConsentNotice } from "./_components/legal-consent";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";

/**
 * Marco de la tienda pública. El panel de administración tiene su propio marco. Lo que lee la ruta en el
 * navegador (`usePathname`) va dentro de Suspense: sin el límite, el armazón de las rutas con parámetros
 * no se puede volver a generar cuando el panel invalida el catálogo y la ficha responde con error.
 */
export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [categories, whatsappHref, year] = await Promise.all([
    listCategories(),
    contactChatLink(),
    copyrightYear(),
  ]);
  // Solo en la tienda: el panel no se mide.
  const analyticsId = searchServices().gaMeasurementId;
  return (
    <>
      <StoreJsonLd siteUrl={siteUrl()} categories={categories} />
      <WebsiteJsonLd siteUrl={siteUrl()} />
      <SiteHeader categories={categories} />
      {children}
      <SiteFooter categories={categories} year={year} />
      <Suspense>
        <FloatingActions whatsappHref={whatsappHref} />
      </Suspense>
      <Toaster />
      <Suspense>
        <LegalConsentNotice />
      </Suspense>
      {analyticsId !== null && <Analytics measurementId={analyticsId} />}
    </>
  );
}
