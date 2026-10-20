# Graph Report - tienda-h-restrepo  (2026-10-20)

## Corpus Check
- 391 files · ~449,725 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 38 file(s) not represented in the graph (top: .css 32, (none) 5, .example 1)

## Summary
- 1622 nodes · 4702 edges · 85 communities (80 shown, 5 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 291 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Cotizaciones y Postgres
- Consultas y DTO del catálogo
- Pruebas de casos de uso del catálogo
- Requisitos del cliente y ADR-0014
- Identificadores y producto
- Carrito: botones y avisos
- Sistema de diseño (DESIGN.md)
- Ficha, sitemap y robots
- Acciones del carrito
- Filtros del catálogo
- Estrategia de pruebas
- Promociones y fechas
- Casos de uso del carrito
- Aviso legal y pruebas e2e
- Contacto y visita a la tienda
- Puertos del catálogo
- Configuración del proyecto
- Páginas legales y rutas
- Prototipo v1: producto
- Encabezado y pie
- tsconfig
- Persistencia (ADR-0018)
- Diseño v1 (archivo)
- Pedido por WhatsApp: pruebas
- Precio y ficha de producto
- Glosario e idioma del código
- Menú, galería e íconos
- Panel del prototipo: descuentos
- Prototipo: tarjetas y precios
- Dependencias de desarrollo
- Referentes retail
- Clean Architecture
- Inicio y condiciones
- Tarjetas e insignias
- Caché y superficie pública
- Estilos y correcciones del cliente
- Prototipo: catálogo y filtros
- Repositorio de pedidos
- Dominio de pedidos
- Producto y accesibilidad
- Pedidos en memoria
- Scripts de npm
- Páginas de catálogo
- Carrito en cookie y cotización
- Correcciones del cliente
- Reloj y fechas
- Mockup v1 (archivo)
- Mockup v1: lista y mensajes
- Entorno e instrumentación
- Panel del prototipo: ingreso
- Botones y páginas de estado
- Next.js y URLs públicas
- Análisis Sisma y Aniplast
- Prototipo: carrito
- Caso de uso de pedido
- ADR-0012: pedido por WhatsApp
- Pruebas de acciones del carrito
- Panel del prototipo: editor
- CI y licencia
- Parámetros de búsqueda
- Panel v1 (archivo)
- Layout raíz
- Reglas de AGENTS.md
- Cómo contribuir
- Dominio funcional
- Dependabot
- Datos estructurados
- Editor v1 (archivo)
- Prototipo: contacto
- Dependencias
- Pruebas del carrito en servidor
- Vitrina limpia
- Verde de marca
- Cadena de herramientas
- Encabezados de seguridad
- Fecha simulada e2e
- Definición de terminado
- Tipografía
- Paleta v1
- Prettier
- Mensajes de chat
- lint-staged
- Hooks de git
- Pruebas de acción de pedido

## God Nodes (most connected - your core abstractions)
1. `DESIGN.md: sistema de diseño de la Tienda Jorge H. Restrepo` - 62 edges
2. `vitest` - 61 edges
3. `calendarDate` - 47 edges
4. `cop` - 45 edges
5. `next` - 40 edges
6. `react` - 32 edges
7. `err()` - 32 edges
8. `Requisitos del proyecto (catálogo web con pedidos por WhatsApp)` - 32 edges
9. `routes` - 30 edges
10. `ok()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Breadcrumbs()` --implements--> `Migas de pan`  [INFERRED]
  src/app/(store)/_components/breadcrumbs.tsx → DESIGN.md
- `SiteFooter()` --implements--> `Pie claro`  [INFERRED]
  src/app/(store)/_components/site-footer.tsx → DESIGN.md
- `CatalogSkeleton()` --implements--> `Estado vacío y esqueleto del catálogo`  [INFERRED]
  src/app/(store)/catalogo/_components/catalog-skeleton.tsx → DESIGN.md
- `ConditionGuide()` --implements--> `Tarjetas de condición del inicio (#condiciones)`  [INFERRED]
  src/modules/catalog/presentation/condition-guide.tsx → DESIGN.md
- `SortSelect()` --implements--> `Orden y pastillas de filtros activos`  [INFERRED]
  src/modules/catalog/presentation/filter-controls.tsx → DESIGN.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Flujo de pedido por WhatsApp (mensaje, enlace y registro)** — docs_design_prototipo_aprobado_index_wahref, docs_design_prototipo_aprobado_index_itemlines, docs_design_prototipo_aprobado_index_msgproduct, docs_design_prototipo_aprobado_index_msgcart, docs_design_prototipo_aprobado_index_recordorder, docs_design_prototipo_aprobado_index_store_click_handler [INFERRED 0.85]
- **Cálculo y presentación del precio vigente** — docs_design_prototipo_aprobado_index_promoactive, docs_design_prototipo_aprobado_index_promoprice, docs_design_prototipo_aprobado_index_eff, docs_design_prototipo_aprobado_index_pricehtml, docs_design_prototipo_aprobado_index_carttotal, docs_design_prototipo_aprobado_index_itemlines [INFERRED 0.85]
- **Gestión de productos en el panel de administración** — docs_design_prototipo_aprobado_index_renderadmin, docs_design_prototipo_aprobado_index_admrow, docs_design_prototipo_aprobado_index_admsave, docs_design_prototipo_aprobado_index_startprice, docs_design_prototipo_aprobado_index_openeditor, docs_design_prototipo_aprobado_index_editor_submit_handler, docs_design_prototipo_aprobado_index_openbulk, docs_design_prototipo_aprobado_index_bulk_submit_handler [INFERRED 0.85]
- **Quote list to WhatsApp message flow** — docs_archive_exploracion_inicial_mockup_v1_add_to_list, docs_archive_exploracion_inicial_mockup_v1_list_items, docs_archive_exploracion_inicial_mockup_v1_list_total, docs_archive_exploracion_inicial_mockup_v1_msg_list, docs_archive_exploracion_inicial_mockup_v1_wa_href, docs_archive_exploracion_inicial_mockup_v1_notepad_html [INFERRED 0.85]
- **Signature spiral-notebook devices** — docs_archive_exploracion_inicial_design_v1_spiral_bound_price_book, docs_archive_exploracion_inicial_design_v1_index_dividers, docs_archive_exploracion_inicial_design_v1_tab_title, docs_archive_exploracion_inicial_design_v1_notepad, docs_archive_exploracion_inicial_design_v1_spec_tile [EXTRACTED 1.00]
- **Admin product edit and save flow** — docs_archive_exploracion_inicial_mockup_v1_open_editor, docs_archive_exploracion_inicial_mockup_v1_update_editor_ui, docs_archive_exploracion_inicial_mockup_v1_ed_errors, docs_archive_exploracion_inicial_mockup_v1_start_price_edit, docs_archive_exploracion_inicial_mockup_v1_confirm_delete, docs_archive_exploracion_inicial_mockup_v1_after_change, docs_archive_exploracion_inicial_mockup_v1_render_admin [INFERRED 0.85]
- **Capas de Clean Architecture de cada módulo** — docs_adr_0003_clean_architecture_monolito_modular_domain_layer, docs_adr_0003_clean_architecture_monolito_modular_application_layer, docs_adr_0003_clean_architecture_monolito_modular_infrastructure_layer, docs_adr_0003_clean_architecture_monolito_modular_presentation_layer, docs_adr_0003_clean_architecture_monolito_modular_shared_kernel [EXTRACTED 1.00]
- **Participantes del pedido por WhatsApp** — docs_adr_0012_precio_en_servidor_y_pedido_registrado_zod_validation, docs_adr_0012_precio_en_servidor_y_pedido_registrado_place_whatsapp_order, docs_adr_0012_precio_en_servidor_y_pedido_registrado_orderable_products_port, docs_adr_0008_persistencia_detras_de_puertos_order_repository, docs_architecture_readme_customer_chat_port, docs_architecture_whatsapp_whatsapp_message [EXTRACTED 1.00]
- **Pendientes antes de recibir pedidos reales** — docs_adr_0013_proteccion_de_la_superficie_publica_ip_rate_limit, docs_adr_0013_proteccion_de_la_superficie_publica_order_deduplication, docs_adr_0013_proteccion_de_la_superficie_publica_hosting_firewall, docs_adr_0018_postgresql_en_supabase_place_order_function [INFERRED 0.85]
- **Correcciones del cliente (oct. 2026) aplicadas al sistema de diseño** — docs_product_correcciones_2026_10_readme, docs_adr_0016_correcciones_del_cliente, design_lime_action_color, design_no_black_frame, design_whatsapp_logo_placement, design_no_hide_sold_out, design_no_product_total, design_grey_tile_rule, design_layout_grid, design_segunda_mano_icon [INFERRED 0.85]
- **Puerta de calidad: npm run verify en hooks, CI, PR y definición de terminado** — package_scripts, github_workflows_ci_verify_job, github_pull_request_template_verification_checklist, contributing_definition_of_done, agents_verify_gate, readme_git_hooks [INFERRED 0.85]
- **Reglas obligatorias de la arquitectura en capas** — agents_module_structure, agents_inward_dependencies, agents_anticorruption_adapter, agents_composition_root, agents_cache_in_server, agents_app_uses_server_only, agents_typed_internal_links, agents_result_errors, agents_clock_port, agents_server_side_pricing [EXTRACTED 1.00]

## Communities (85 total, 5 thin omitted)

### Community 0 - "Cotizaciones y Postgres"
Cohesion: 0.06
Nodes (47): postgres, @testing-library/user-event, QuoteInbox, makeRequestQuote(), RequestQuoteError, characters(), clean(), createQuoteRequest() (+39 more)

### Community 1 - "Consultas y DTO del catálogo"
Cohesion: 0.13
Nodes (44): CartItemProps, CATALOG_SORTS, compareForCatalog(), CONDITION_SEARCH_TERMS, matchesQuery(), searchableText(), AvailabilityDto, CatalogPageDto (+36 more)

### Community 2 - "Pruebas de casos de uso del catálogo"
Cohesion: 0.13
Nodes (35): vitest, getOrderableProducts(), getProductDetail, getProductsByIds, storefront(), listCatalog, refs(), PriceQuote (+27 more)

### Community 3 - "Requisitos del cliente y ADR-0014"
Cohesion: 0.08
Nodes (28): ADR-0014: Reglas del producto que fija el dominio para el panel, WHATSAPP_BUSINESS_NUMBER, Requisitos del proyecto (catálogo web con pedidos por WhatsApp), C16 / 2.4: producto destacado en el inicio, Web pública (páginas, sección 2.1), A10: descuento con vista previa del precio, A2: agregar productos con pocos campos obligatorios, A7: panel cómodo desde el celular (+20 more)

### Community 4 - "Identificadores y producto"
Cohesion: 0.12
Nodes (33): CatalogFacetsDto, ProductAlternativeDto, Brand, IdentifierError, nonEmpty(), parseCategoryId(), parseProductId(), parseProductReference() (+25 more)

### Community 5 - "Carrito: botones y avisos"
Cohesion: 0.13
Nodes (20): Aviso (toast) con role="status", AddToCartButton(), CartAction, CartActionState, IDLE_CART_STATE, cartErrorMessage(), PurchasePanel(), cartAction (+12 more)

### Community 6 - "Sistema de diseño (DESIGN.md)"
Cohesion: 0.07
Nodes (28): DESIGN.md: sistema de diseño de la Tienda Jorge H. Restrepo, Neutros fríos de Apple (ink, page, card, tile, soft, line), Archivo condensada (800, 68 % de ancho) solo en el logotipo, Migas de pan, Contenedor de 1360px y breakpoints 640px / 1024px, Caja de compra y panel de compra, Chips del catálogo (Ofertas, Nuevo, Como nuevo, Segunda mano, Financiamiento), Círculos de categoría del inicio (+20 more)

### Community 7 - "Ficha, sitemap y robots"
Cohesion: 0.12
Nodes (24): ADR-0012, robots(), sitemap(), CardAction(), renderCardAction(), BarPrice(), generateMetadata(), generateStaticParams() (+16 more)

### Community 8 - "Acciones del carrito"
Cohesion: 0.15
Nodes (26): ADR-0017, server-only, zod, CartContent(), QuantityStepper(), MAX_UNITS_PER_LINE, orderErrorMessage(), addToCartAction() (+18 more)

### Community 9 - "Filtros del catálogo"
Cohesion: 0.15
Nodes (25): CatalogQuery, CatalogSort, CatalogToolbar(), Chip(), conditionFilter(), FilterGroups(), FINANCING, ON_SALE (+17 more)

### Community 10 - "Estrategia de pruebas"
Cohesion: 0.10
Nodes (17): ADR-0001: Registrar las decisiones de arquitectura, ADR-0009: Estrategia de pruebas, npm run verify, Playwright (extremo a extremo), Testing Library con jsdom, Vitest, Guía de arquitectura, Caso de uso getProductDetail (makeGetProductDetail) (+9 more)

### Community 11 - "Promociones y fechas"
Cohesion: 0.13
Nodes (25): createPromotion(), discountedPrice(), DiscountInput, MAX_DISCOUNT_PERCENT, MIN_DISCOUNT_PERCENT, PROMOTION_ROUNDING_STEP, PromotionError, PromotionInvariantError (+17 more)

### Community 12 - "Casos de uso del carrito"
Cohesion: 0.15
Nodes (25): AddToCartError, CartDependencies, lookup(), makeAddToCart(), makeChangeCartQuantity(), makeRemoveFromCart(), makeViewCart(), addToCart() (+17 more)

### Community 13 - "Aviso legal y pruebas e2e"
Cohesion: 0.11
Nodes (19): Aviso de aceptación de Términos y Política (<dialog> modal), consoleErrors, expectedConsoleErrors, test, ADR-0006, ConsentDialog(), CURRENT_LEGAL_VERSIONS, hasAcceptedVersions() (+11 more)

### Community 14 - "Contacto y visita a la tienda"
Cohesion: 0.15
Nodes (19): Visita la tienda y mapa esquemático, SendCartButton(), StoreStatus(), VisitStore(), ContactPage(), metadata, QuoteForm(), contactChatLink() (+11 more)

### Community 15 - "Puertos del catálogo"
Cohesion: 0.13
Nodes (19): CategoryRepository, ProductRepository, Category, CategoryId, ProductId, ProductReference, Slug, isUniquePieceCondition() (+11 more)

### Community 16 - "Configuración del proyecto"
Cohesion: 0.08
Nodes (25): author, description, license, name, private, type, version, babel-plugin-react-compiler (+17 more)

### Community 17 - "Páginas legales y rutas"
Cohesion: 0.19
Nodes (17): Páginas legales /terminos y /privacidad, next, react, CartPage(), metadata, CatalogPage(), metadata, Breadcrumbs() (+9 more)

### Community 18 - "Prototipo v1: producto"
Cohesion: 0.13
Nodes (18): compressImage(), DEMO_ADMIN (prototype-only login), checkers (quote form validation), renderStatus(), SEED (40-product sample catalog), storeStatus(), PRODUCT v1: product brief, Personal data consent (Ley 1581 de 2012) (+10 more)

### Community 19 - "Encabezado y pie"
Cohesion: 0.14
Nodes (16): Buscador con botón lime y foco green, CartUnits(), FloatingActions(), SearchQuerySync(), SiteFooter(), SiteHeader(), ADR-0016, StoreLayout() (+8 more)

### Community 20 - "tsconfig"
Cohesion: 0.08
Nodes (25): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+17 more)

### Community 21 - "Persistencia (ADR-0018)"
Cohesion: 0.16
Nodes (11): ADR-0008: Persistencia detrás de puertos, Puerto CategoryRepository, Puerto OrderRepository, Puerto ProductRepository, ADR-0018: PostgreSQL en Supabase con postgres.js y rol de mínimo privilegio, Variable DATABASE_URL, env-schema.ts (validación del entorno), Migraciones versionadas (supabase/migrations) (+3 more)

### Community 22 - "Diseño v1 (archivo)"
Cohesion: 0.14
Nodes (14): DESIGN v1: Jorge H. Restrepo design system, Archivo variable typeface (wdth 62-125), Divider-to-active-tab View Transition, Double bezel container, Index Dividers (signature component), Mobile dock navigation pill, Notepad quote list (signature), WhatsApp floating button (+6 more)

### Community 23 - "Pedido por WhatsApp: pruebas"
Cohesion: 0.16
Nodes (15): OrderableProductDto, OrderableProducts, makePlaceWhatsAppOrder(), setup(), products, soldOut, tampered, toner (+7 more)

### Community 24 - "Precio y ficha de producto"
Cohesion: 0.17
Nodes (17): PriceTag(), regular, ProductDetail(), product, atNoon(), formatCop(), formatInteger(), formatLongDate() (+9 more)

### Community 25 - "Glosario e idioma del código"
Cohesion: 0.13
Nodes (19): ADR-0010: Código en inglés; negocio y documentación en español, Glosario: lenguaje del negocio y código, CalendarDate (fecha del calendario en Colombia), Cop (pesos colombianos), Order (Pedido), OrderLine (Línea del pedido), OrderNumber (P-000143), OrderStatus (pending / attended / cancelled) (+11 more)

### Community 26 - "Menú, galería e íconos"
Cohesion: 0.14
Nodes (16): Menú lateral en <dialog> (celular), MenuDrawer(), ICONS, TONES, ProductGallery(), ArrowUpIcon(), CheckIcon(), ChevronLeftIcon() (+8 more)

### Community 27 - "Panel del prototipo: descuentos"
Cohesion: 0.15
Nodes (21): addDays(), Manejador de clics del panel, admSave(), ask() (diálogo de confirmación), bogotaISO(), Descuento por categoría, Manejador de aplicación del descuento por categoría, copyText() (+13 more)

### Community 28 - "Prototipo: tarjetas y precios"
Cohesion: 0.19
Nodes (21): admRow(), card() (tarjeta de producto), COND (etiquetas de condición), COND_TXT (textos de condición), condBadge(), cop() (formato de pesos colombianos), eff() (precio vigente), Acepta financiamiento (+13 more)

### Community 29 - "Dependencias de desarrollo"
Cohesion: 0.09
Nodes (23): devDependencies, babel-plugin-react-compiler, dependency-cruiser, eslint, eslint-config-next, eslint-config-prettier, jsdom, lint-staged (+15 more)

### Community 30 - "Referentes retail"
Cohesion: 0.20
Nodes (20): Antes de cambiar: arquitectura, ADR, requisitos, roadmap y DESIGN.md, Bloque de precio estilo Amazon (signo pequeño, ahorro, plazo de oferta), Ficha de producto (galería, alternativas de condición, especificaciones), Amazon, Best Buy, Ricoh, Análisis de referentes retail: Best Buy, Amazon y Ricoh Colombia, Amazon (Amazon Ember, ficha y precio) (+12 more)

### Community 31 - "Clean Architecture"
Cohesion: 0.18
Nodes (8): ADR-0003: Clean Architecture en un monolito modular, Módulo catalog, Módulo ordering (pedidos), ADR-0004: Reglas de dependencia verificadas automáticamente, dependency-cruiser (.dependency-cruiser.cjs), npm run arch, 8: alcance por fases, Fase 0: base de arquitectura

### Community 32 - "Inicio y condiciones"
Cohesion: 0.18
Nodes (11): HomePage(), metadata, CONDITION_DESCRIPTIONS, CONDITION_LABELS, PRODUCT_CONDITIONS, catalogHref(), CategoryCircles(), ConditionGuide() (+3 more)

### Community 33 - "Tarjetas e insignias"
Cohesion: 0.22
Nodes (11): Insignias (condición, descuento, financiamiento, destacado, agotado), CartItem(), ConditionBadge(), displayName(), FeaturedProduct(), ProductCard(), product, Badge() (+3 more)

### Community 34 - "Caché y superficie pública"
Cohesion: 0.21
Nodes (6): ADR-0006: Renderizado con Cache Components y caché que vence a medianoche, Cache Components (use cache, cacheLife, cacheTag), Partial Prefetching, use cache: remote (evaluación futura), ADR-0013: Protección de la superficie pública, Fase 2: persistencia

### Community 35 - "Estilos y correcciones del cliente"
Cohesion: 0.20
Nodes (8): ADR-0007: Estilos con CSS Modules y tokens de diseño, CSS Modules por componente, ADR-0016: Correcciones del cliente al prototipo, Prototipo aprobado (docs/design/prototipo-aprobado), DESIGN.md, Botón flotante de WhatsApp, N4: que no parezca hecha con IA, Fase 1: interfaz aprobada completa

### Community 36 - "Prototipo: catálogo y filtros"
Cohesion: 0.18
Nodes (17): CATS (categorías del catálogo), closeMenu(), F (estado de filtros del catálogo), Manejador de cambios de filtros, filtered() (filtrar y ordenar catálogo), filterGroupsHTML(), go(), nFilters() (+9 more)

### Community 37 - "Repositorio de pedidos"
Cohesion: 0.20
Nodes (14): OrderRepository, OrderLine, OrderNumber, parseOrderNumber(), Order, PlaceOrderInput, OrderStatus, SalesChannel (+6 more)

### Community 38 - "Dominio de pedidos"
Cohesion: 0.20
Nodes (14): changeOrderStatus(), isOnOffer(), lineSubtotal(), OrderLineError, composeOrderMessage(), priceLine(), OrderError, canTransition() (+6 more)

### Community 39 - "Producto y accesibilidad"
Cohesion: 0.12
Nodes (10): Accesibilidad: 44px, foco visible, movimiento reducido y semántica, Formulario de cotización (contacto), PRODUCT.md: producto, usuarios y principios, Precios en COP con IVA; ofertas que vencen a medianoche hora de Colombia, Autorización de datos personales (Ley 1581 de 2012), Compradores desde el celular: papelerías, centros de copiado y oficinas, Web pública sin cuentas: inicio, catálogo con filtros, ficha, carrito y contacto, Dueño de la tienda: actualiza productos, precios, ofertas y pedidos (+2 more)

### Community 40 - "Pedidos en memoria"
Cohesion: 0.26
Nodes (11): ADR-0008, order(), OrderNumberError, orderNumberFromSequence(), placeOrder(), IN_MEMORY_ORDERS_LIMIT, ADR-0013, aLine() (+3 more)

### Community 41 - "Scripts de npm"
Cohesion: 0.11
Nodes (18): scripts, arch, arch:graph, build, dev, format, format:check, lint (+10 more)

### Community 42 - "Páginas de catálogo"
Cohesion: 0.20
Nodes (14): CategoryContent(), CategoryPage(), findCategory(), generateMetadata(), generateStaticParams(), CatalogListing(), CatalogResults(), SearchParams (+6 more)

### Community 43 - "Carrito en cookie y cotización"
Cohesion: 0.18
Nodes (12): Carrito (líneas, resumen y envío por WhatsApp, sin JavaScript), ADR-0017: Carrito en una cookie y cotizaciones guardadas, Ley 1581 de 2012 (protección de datos), Puerto QuoteInbox, Módulo quotes (cotización por correo), Caso de uso viewCart, LegalConsent (termsConsent, dataConsent), QuoteRequest / QuoteSubmission (Cotización) (+4 more)

### Community 44 - "Correcciones del cliente"
Cohesion: 0.23
Nodes (12): Encabezado claro translúcido (una fila en escritorio), Correcciones del cliente al prototipo (octubre de 2026), Que no se vea muy blanco, Integrar las ofertas y el panel de arriba negro, Quitar este panel (señalado en captura), Quitar "30 productos" o la cantidad de productos, Quitar lo de agotados, Quitar este texto (señalado en captura) (+4 more)

### Community 45 - "Reloj y fechas"
Cohesion: 0.15
Nodes (7): "Hoy" llega por el puerto Clock, nunca new Date() en dominio, isPromotionActive(), period, today, until, systemClock, Clock

### Community 46 - "Mockup v1 (archivo)"
Cohesion: 0.17
Nodes (15): Tab Title (signature section heading), Impeccable detector review output (v1), cramped-padding findings: proto, hero and back sections, side-tab finding: border-bottom 4px, mockup-v1.html: interactive catalog and admin prototype, applyCategory(), CATS (five categories with ear offsets), renderAll() (+7 more)

### Community 47 - "Mockup v1: lista y mensajes"
Cohesion: 0.24
Nodes (15): cardHTML(), filtered(), fmt (COP Intl.NumberFormat), listItems(), listTotal(), msgList(), msgProduct(), notepadHTML() (+7 more)

### Community 48 - "Entorno e instrumentación"
Cohesion: 0.17
Nodes (11): register(), databaseUrl, developmentSchema, EnvSource, isProductionDeployment(), parseServerEnv(), productionSchema, ServerEnv (+3 more)

### Community 49 - "Panel del prototipo: ingreso"
Cohesion: 0.19
Nodes (13): Panel de administración pendiente de portar, Logo espiral (símbolo SVG coil), credenciales-admin-demo.md, DEMO_USERS (Dueño y Desarrollador), Tokens de diseño CSS (:root), Ruta oculta del panel (#gestion-x7k2), K (claves de almacenamiento jhr2.*), Manejador de envío del inicio de sesión (+5 more)

### Community 50 - "Botones y páginas de estado"
Cohesion: 0.22
Nodes (8): Botones en píldora de 44px (principal, contorno, sm, ícono), ErrorPage(), NotFound(), Button(), ButtonLink(), Size, StyleProps, Variant

### Community 51 - "Next.js y URLs públicas"
Cohesion: 0.26
Nodes (6): ADR-0002: React con Next.js (App Router), Next.js 16 con App Router, ADR-0015: Diseño de las URLs públicas, Sitemap (inicio, catálogo, categorías y productos), N1: URL propia por producto en Google, N2: aparecer al buscar impresoras Medellín

### Community 52 - "Análisis Sisma y Aniplast"
Cohesion: 0.27
Nodes (12): Analisis de referentes: Sisma Distribuciones y Aniplast, Que si tomamos: patrones adoptados de los referentes, Aniplast (aniplast.com.co), Problemas detectados en los referentes (no se repiten), WhatsApp sin contexto (mensaje generico), Precios incrustados en el constructor de paginas, Sisma Distribuciones (sismadistribuciones.com.co), WordPress + Elementor + WooCommerce page-builder stack (+4 more)

### Community 53 - "Prototipo: carrito"
Cohesion: 0.22
Nodes (11): addToCart(), byId(), cartItems(), cartTotal(), LS (envoltorio de localStorage), msgCart(), recordOrder(), renderCart() (página del carrito) (+3 more)

### Community 54 - "Caso de uso de pedido"
Cohesion: 0.19
Nodes (7): OrderItemInput, PlacedOrderDto, CustomerChat, MAX_ITEMS_PER_ORDER, mergeItems(), PlaceOrderError, PlaceWhatsAppOrderDependencies

### Community 55 - "ADR-0012: pedido por WhatsApp"
Cohesion: 0.29
Nodes (8): ADR-0012: Precio en el servidor y pedido registrado antes de abrir WhatsApp, Puerto OrderableProducts, Caso de uso placeWhatsAppOrder, API de WhatsApp Business (pospuesta), Puerto CustomerChat, Pedidos por WhatsApp, Pedido por WhatsApp con el mensaje completo y registro con número y estado, Módulo ordering: carrito, pedidos y mensaje de WhatsApp

### Community 56 - "Pruebas de acciones del carrito"
Cohesion: 0.17
Nodes (10): addToCart, changeCartQuantity, getCartView, idle, INVALID_PRODUCTS, INVALID_QUANTITIES, placeWhatsAppOrder, readCart (+2 more)

### Community 57 - "Panel del prototipo: editor"
Cohesion: 0.25
Nodes (11): A (estado del panel de administración), admList(), byRef(), Carga y redimensión de fotos del editor, Manejador de guardado del editor de producto, norm() (normalizar texto sin tildes), openEditor() (editor de producto), promoPrice() (+3 more)

### Community 58 - "CI y licencia"
Cohesion: 0.20
Nodes (8): CI de GitHub Actions (push a main y pull requests), Concurrencia por rama con cancelación de ejecuciones previas, Job e2e: extremo a extremo con Playwright (Chromium), Reporte de Playwright subido como artefacto si falla (7 días), Job verify: tipos, lint, arquitectura, formato, pruebas y compilación, isCI, Licencia propietaria (Copyright 2026 Luis Miguel Giraldo Hurtado), @playwright/test

### Community 59 - "Parámetros de búsqueda"
Cohesion: 0.27
Nodes (7): EMPTY_CATALOG_QUERY, conditionSchema, flag(), parseCatalogLocation(), parseCatalogSearchParams(), SearchParams, sortSchema

### Community 60 - "Panel v1 (archivo)"
Cohesion: 0.29
Nodes (10): addToList(), afterChange(), confirmDelete(), LS (localStorage wrapper), renderAdmin(), saveProducts(), startPriceEdit(), toast() (+2 more)

### Community 61 - "Layout raíz"
Cohesion: 0.20
Nodes (5): archivo, metadata, roboto, ADR-0016, viewport

### Community 62 - "Reglas de AGENTS.md"
Cohesion: 0.25
Nodes (8): AGENTS.md: instrucciones para agentes de código, Uso entre módulos solo vía index.ts desde infrastructure (adaptador anticorrupción), src/app no lee el entorno ni llama casos de uso: usa src/server, Raíz de composición: solo src/server/container.ts instancia adaptadores, Módulo: domain, application, infrastructure, presentation, testing + index.ts público, Comentarios ponytail: simplificaciones con techo conocido, Errores de negocio con Result y code; textos en presentation, Enlaces internos con routes o catalogHref, nunca URLs a mano

### Community 63 - "Cómo contribuir"
Cohesion: 0.22
Nodes (9): Cambios pequeños y verificables; prueba primero en dominio y casos de uso, Cómo contribuir, Flujo de trabajo: rama desde main (feat/, fix/, docs/) y PR con plantilla, Conventional Commits en español (alcance = módulo o capa), Primero la prueba del comportamiento (dominio o caso de uso), luego el código, Plantilla de pull request, Decisiones: sin decisiones nuevas o ADR agregado, Requisitos que toca el cambio (C1, A7, N1…) (+1 more)

### Community 64 - "Dominio funcional"
Cohesion: 0.33
Nodes (3): ADR-0005: Dominio con datos inmutables, funciones puras y Result, Result<T, Error>, fixedClock (reloj fijo de pruebas)

### Community 65 - "Dependabot"
Cohesion: 0.22
Nodes (7): Dependabot: actualizaciones automáticas de dependencias, Actualizaciones mensuales de GitHub Actions, Grupo next-y-react (next, react, react-dom, eslint-config-next, @types/react*), Grupo pruebas (vitest, @testing-library, @playwright/test, jsdom), Actualizaciones npm semanales (máx. 5 PR abiertos), engines, node

### Community 66 - "Datos estructurados"
Cohesion: 0.28
Nodes (6): @testing-library/jest-dom, @testing-library/react, ProductDetailDto, ITEM_CONDITION, ProductJsonLd(), product

### Community 67 - "Editor v1 (archivo)"
Cohesion: 0.29
Nodes (7): Admin editor panel, Spec tile (product measurement as image), askConfirm(), openDialog(), openEditor(), tileInner(), updateEditorUI()

### Community 68 - "Prototipo: contacto"
Cohesion: 0.39
Nodes (8): Autorización de tratamiento de datos (Ley 1581 de 2012), msgGeneral(), Validación del formulario de cotización, renderContact() (página de contacto), STORE (datos del negocio Jorge H. Restrepo), storeStatus() (abierto/cerrado según horario), visitHTML() (Visita la tienda en Medellín), waHref() (enlace wa.me)

### Community 69 - "Dependencias"
Cohesion: 0.29
Nodes (7): dependencies, next, postgres, react, react-dom, server-only, zod

### Community 70 - "Pruebas del carrito en servidor"
Cohesion: 0.29
Nodes (6): connection, del, getProductsByIds, jar, set, viewCart

### Community 72 - "Verde de marca"
Cohesion: 0.40
Nodes (4): Verde de acción del cliente lime #96d63e, Contrastes verificados (WCAG 2.x) sobre tokens.css, Botón verde para los colores: #96d63e, Compromisos de marca: espiral lima, paleta clara estilo Apple, verde #96d63e

### Community 73 - "Cadena de herramientas"
Cohesion: 0.67
Nodes (4): ADR-0011: Versiones de la cadena de herramientas, ESLint 9.x, Node.js 24 LTS, TypeScript 6.0.x

### Community 74 - "Encabezados de seguridad"
Cohesion: 0.33
Nodes (5): contentSecurityPolicy, nextConfig, securityHeaders, ADR-0006, ADR-0013

### Community 75 - "Fecha simulada e2e"
Cohesion: 0.33
Nodes (3): FakeDate, ADR-0006, target

### Community 79 - "Paleta v1"
Cohesion: 0.50
Nodes (4): Brand-locked palette: cover, paper and lime family, :root CSS design tokens, Brand commitments: lime spiral coil logo, black/lime/white palette, Tokens CSS centralizados (seccion 3.2)

### Community 80 - "Prettier"
Cohesion: 0.40
Nodes (4): printWidth, semi, singleQuote, trailingComma

### Community 81 - "Mensajes de chat"
Cohesion: 0.70
Nodes (3): composeAvailabilityQuestion(), composeContactMessage(), composeSearchQuestion()

### Community 82 - "lint-staged"
Cohesion: 0.67
Nodes (3): lint-staged, *.{css,json,md,yml,yaml}, *.{ts,tsx,js,mjs,cjs}

### Community 83 - "Hooks de git"
Cohesion: 0.67
Nodes (3): simple-git-hooks, pre-commit, pre-push

## Ambiguous Edges - Review These
- `Sin marco negro ni franja de categorías bajo el encabezado` → `Quitar este panel (señalado en captura)`  [AMBIGUOUS]
  DESIGN.md · relation: rationale_for

## Knowledge Gaps
- **58 isolated node(s):** `ADR-0006`, `ADR-0013`, `ADR-0006`, `react-dom`, `@testing-library/dom` (+53 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 344 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `DESIGN.md: sistema de diseño de la Tienda Jorge H. Restrepo` connect `Sistema de diseño (DESIGN.md)` to `Tarjetas e insignias`, `Requisitos del cliente y ADR-0014`, `Carrito: botones y avisos`, `Producto y accesibilidad`, `Vitrina limpia`, `Verde de marca`, `Carrito en cookie y cotización`, `Correcciones del cliente`, `Aviso legal y pruebas e2e`, `Tipografía`, `Contacto y visita a la tienda`, `Panel del prototipo: ingreso`, `Botones y páginas de estado`, `Páginas legales y rutas`, `Encabezado y pie`, `Diseño v1 (archivo)`, `Menú, galería e íconos`, `Referentes retail`?**
  _High betweenness centrality (0.215) - this node is a cross-community bridge._
- **What connects `ADR-0006`, `ADR-0013`, `ADR-0006` to the rest of the system?**
  _58 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Cotizaciones y Postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.05621621621621622 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `Pruebas de casos de uso del catálogo` to `Cotizaciones y Postgres`, `Consultas y DTO del catálogo`, `Identificadores y producto`, `Carrito: botones y avisos`, `Ficha, sitemap y robots`, `Filtros del catálogo`, `Promociones y fechas`, `Casos de uso del carrito`, `Aviso legal y pruebas e2e`, `Contacto y visita a la tienda`, `Configuración del proyecto`, `Pedido por WhatsApp: pruebas`, `Precio y ficha de producto`, `Tarjetas e insignias`, `Dominio de pedidos`, `Pedidos en memoria`, `Reloj y fechas`, `Caso de uso de pedido`, `Pruebas de acciones del carrito`, `Parámetros de búsqueda`, `Datos estructurados`, `Pruebas del carrito en servidor`, `Mensajes de chat`, `Pruebas de acción de pedido`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `Consultas y DTO del catálogo` be split into smaller, more focused modules?**
  _Cohesion score 0.12885662431941924 - nodes in this community are weakly interconnected._
- **Why does `AGENTS.md: instrucciones para agentes de código` connect `Reglas de AGENTS.md` to `Ficha, sitemap y robots`, `Estrategia de pruebas`, `Definición de terminado`, `Correcciones del cliente`, `Reloj y fechas`, `Reglas no negociables`, `Glosario e idioma del código`, `Referentes retail`, `Cómo contribuir`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Sin marco negro ni franja de categorías bajo el encabezado` and `Quitar este panel (señalado en captura)`?**
  _Edge tagged AMBIGUOUS (relation: rationale_for) - confidence is low._