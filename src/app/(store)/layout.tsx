import { listCategories } from "@/server/catalog-queries";
import { copyrightYear } from "@/server/site";
import { contactChatLink } from "@/server/whatsapp";
import { Toaster } from "@/shared/ui/toast";

import { FloatingActions } from "./_components/floating-actions";
import { LegalConsentNotice } from "./_components/legal-consent";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";

/** Marco de la tienda pública. El panel de administración tendrá su propio grupo de rutas. */
export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [categories, whatsappHref, year] = await Promise.all([
    listCategories(),
    contactChatLink(),
    copyrightYear(),
  ]);
  return (
    <>
      <SiteHeader categories={categories} />
      {children}
      <SiteFooter categories={categories} year={year} />
      <FloatingActions whatsappHref={whatsappHref} />
      <Toaster />
      <LegalConsentNotice />
    </>
  );
}
