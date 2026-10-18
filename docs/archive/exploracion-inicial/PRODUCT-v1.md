# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated, with a binding requirement from the user: clean architecture, so the catalog can grow into a full sales channel (cart, payments, orders) later without a rewrite. Recommendation recorded: Astro + TypeScript with Preact islands only where interaction is needed (catalog filters, list, forms, admin), landing pre-rendered and cached at the CDN and regenerated when the admin saves; Supabase (Postgres, Auth, Storage); Resend for email; Vercel. Framework-free core (domain + application use cases + ports) so it can move to another framework untouched. Alternative if the team wants React end to end: Next.js App Router with the same core.

## Users

- Primary: buyers on a phone (mobile-first is binding): owners and staff of papelerías and copy centers, office purchasing, people setting up a new copy business. Often on a poor or unstable mobile connection, one-handed, in transit or at their own counter.
- Secondary: the store owner/administrator, who updates products and prices from both phone and computer with equal weight.

## Product Purpose

A one-page catalog for a Colombian supplier of digital printing and photocopying solutions (not a school stationery store). It sells to papelerías, copy centers, offices and companies: industrial and office photocopiers, printers (office, production, large format, sublimation), paper (reams, photo paper, adhesive, cardstock), toner and supplies, and finishing equipment (binders, laminators, guillotines). About 40 products. Visitors see current prices, build a quote list, and send it by WhatsApp or by email form, or find the physical store on a map. Success: more qualified quote requests arriving with product names, references, and quantities already written, and prices that the owner can keep current without touching code.

## Positioning

Neighboring stationery sites in the reference set (sismadistribuciones.com.co, aniplast.com.co) hide prices or bury them three clicks deep inside a page builder, and send generic WhatsApp messages. This product shows every price on one fast page, turns the visitor's selection into a ready-to-send list, and lets the owner change prices in seconds.

## Operating Context

- Purchases are confirmed over WhatsApp or in store; no online checkout in v1.
- Every WhatsApp message must state that the person comes from the website, and include product name and reference when relevant.
- Customers often send a photo of their equipment or of a written list of what they need; setting up a new copy center is a common request.
- Prices are shown in COP with VAT included (formato $ 23.500).
- Personal data collection requires consent under Colombian Ley 1581 de 2012.

## Capabilities and Constraints

- Landing: catalog with categories, search and sort; product detail; quote list; quote form that emails the business; WhatsApp floating button with prefilled message; back-to-top button; map with location.
- Admin: create, edit, hide, delete products; edit name, reference, category, price, description, features, image, availability. Nothing else (no dashboards, orders, users).
- Performance on slow connections is a first-class requirement.
- Motion must stay restrained: the client explicitly rejected scroll-driven cinematic animation (the "scroll world" style used in other projects).
- Open: business name, city, address, WhatsApp number, hours (placeholders until provided).

## Brand Commitments

- Business name shown on the brand banner: JORGE H. RESTREPO (confirm it is the commercial name).
- Logo: a lime-green spiral coil with five loops (a binding coil) above a white, bold, condensed uppercase wordmark.
- Brand palette from the banner: textured black ground, lime green (approx. #8DC63F, with lighter #C2E66B and darker #3D6B1C in the ribbon), white. Exact values to be confirmed from the logo file.
- Banner devices: lime ribbons sweeping across the black ground; drop shadow on the wordmark (dated; not required in UI).
- Tone: professional and minimal; "minimal" here means restrained motion and clutter, not a requirement for a white-and-black page.

## Evidence on Hand

- No real product photos, product list, prices, testimonials, or metrics yet. Sample catalog data is synthetic and must be labeled as such. Do not invent customer counts, years in business, delivery coverage, or reviews.

## Product Principles

1. Price and product truth first: every product shows its current price and reference.
2. One hand, one bar of signal: every key task works on a mid-range phone on a weak connection.
3. Every contact carries context: messages and forms arrive pre-filled with what the visitor chose.
4. The owner can keep it current in under a minute, from any device.
5. Build the base once: architecture ready to become an online store without a rewrite.

## Accessibility & Inclusion

WCAG 2.2 AA. Zoom must never be blocked. Touch targets at least 44 px. Spanish (es-CO) throughout.
