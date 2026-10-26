# Graph Report - tienda-h-restrepo  (2026-10-26)

## Corpus Check
- 513 files · ~546,606 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2578 nodes · 7302 edges · 110 communities
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 327 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Seguridad y cabeceras (CSP)
- Cotizaciones y base PostgreSQL
- Consulta del catálogo
- Páginas legales y ficha de producto
- Errores del panel y cambios masivos
- Caché y SEO (sitemap, robots)
- Entradas del panel y descuentos masivos
- Filtros del catálogo
- Puertos y dominio del catálogo
- DTO de categorías y formularios del panel
- Almacén de fotos
- Pedido por WhatsApp
- Botones y páginas de error
- Cambios de producto en el panel
- Producto, condición y alternativas
- Edición de producto y videos
- DTO de administración
- Tipos del dominio y CSP del panel
- Sistema de diseño (DESIGN.md)
- Sesiones e identidad (dominio)
- Casos de uso del panel
- Menú y acciones flotantes
- Layout raíz y error global
- Páginas legales y pie
- Raíz de composición y persistencia
- Configuración de lint y paquete
- Carrito (casos de uso)
- Promociones
- Videos del producto (panel)
- Precio y fechas
- Prototipo anterior (mockup v1)
- Resultados del catálogo y estado vacío
- Pruebas de ingreso al panel
- Página del carrito
- Botón de agregar y avisos
- Fotos: límites y mensajes
- Configuración de TypeScript
- Diseño v1 (archivo)
- Autenticador del panel
- Galería con videos
- Reglas para agentes (AGENTS.md)
- Requisitos y accesibilidad
- Prototipo aprobado: tarjetas
- Dependencias de desarrollo
- Acciones de sesión del panel
- Referentes y ficha estilo Amazon
- Scripts y definición de terminado
- Cache Components (ADR-0006)
- Mensajes de error de ingreso
- Ingreso (caso de uso)
- Arquitectura limpia (ADR-0003)
- Entorno e instrumentación
- Errores del pedido y del carrito
- Carrito en cookie (ADR-0017)
- CSS Modules y correcciones (ADR-0007/0016)
- Comunidad 55
- Pruebas e2e de la tienda
- Ítems del carrito
- Repositorios de categoría y producto
- Identificadores del dominio
- Aviso de aceptación legal
- Contacto por chat
- Estrategia de pruebas (ADR-0009)
- Comunidad 63
- Comunidad 64
- Pruebas e2e del panel
- Autenticador PostgreSQL
- Páginas de producto del panel
- Editor de producto
- Comunidad 69
- Guía de arquitectura (ADR-0001)
- Next.js y URLs públicas
- Cotizaciones y datos personales (ADR-0017)
- Comunidad 73
- Comunidad 74
- Correcciones del cliente
- Idioma y glosario
- Dominio inmutable (ADR-0005/0014)
- Precio en el servidor (ADR-0012)
- Páginas del panel
- Comunidad 80
- Análisis de referentes
- Foto servida por ruta
- Descuentos en el panel
- Barra y layout del panel
- Lista de productos del panel
- Comunidad 86
- Comunidad 87
- Comunidad 88
- Comunidad 89
- Comunidad 90
- Dependabot
- Comunidad 92
- Comunidad 93
- Comunidad 94
- CI de GitHub Actions
- Comunidad 96
- Comunidad 97
- Comunidad 98
- Proxy del panel
- Comunidad 100
- Comunidad 101
- Comunidad 102
- Comunidad 103
- Comunidad 104
- Comunidad 105
- Comunidad 106
- Comunidad 107
- Comunidad 108
- Comunidad 109

## God Nodes (most connected - your core abstractions)
1. `vitest` - 107 edges
2. `DESIGN.md: sistema de diseño de la Tienda Jorge H. Restrepo` - 62 edges
3. `next` - 57 edges
4. `react` - 46 edges
5. `Container` - 39 edges
6. `Product` - 34 edges
7. `routes` - 33 edges
8. `Requisitos del proyecto (catálogo web con pedidos por WhatsApp)` - 32 edges
9. `ProductCondition` - 30 edges
10. `Guía de arquitectura` - 26 edges

## Surprising Connections (you probably didn't know these)
- `shared/kernel: pesos, fechas de Colombia y Result (sin dependencias)` --references--> `Result`  [INFERRED]
  README.md → src/shared/kernel/result.ts
- `SortSelect()` --implements--> `Orden y pastillas de filtros activos`  [INFERRED]
  src/modules/catalog/presentation/filter-controls.tsx → DESIGN.md
- `VisitStore()` --implements--> `Visita la tienda y mapa esquemático`  [INFERRED]
  src/app/(store)/_components/visit-store.tsx → DESIGN.md
- `Principios del producto (precio verdadero, una mano y una raya de señal, contexto, dueño en un minuto, base una vez)` --semantically_similar_to--> `Product principles (price truth, one hand one bar of signal, context, owner updates in a minute, build the base once)`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/archive/exploracion-inicial/PRODUCT-v1.md
- `Errores de negocio con Result y code; textos en presentation` --references--> `Result`  [EXTRACTED]
  AGENTS.md → src/shared/kernel/result.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Reglas obligatorias de la arquitectura en capas** — agents_module_structure, agents_inward_dependencies, agents_anticorruption_adapter, agents_composition_root, agents_cache_in_server, agents_app_uses_server_only, agents_typed_internal_links, agents_result_errors, agents_clock_port, agents_server_side_pricing [EXTRACTED 1.00]
- **Signature spiral-notebook devices** — docs_archive_exploracion_inicial_design_v1_spiral_bound_price_book, docs_archive_exploracion_inicial_design_v1_index_dividers, docs_archive_exploracion_inicial_design_v1_tab_title, docs_archive_exploracion_inicial_design_v1_notepad, docs_archive_exploracion_inicial_design_v1_spec_tile [EXTRACTED 1.00]
- **Capas de Clean Architecture de cada módulo** — docs_adr_0003_clean_architecture_monolito_modular_domain_layer, docs_adr_0003_clean_architecture_monolito_modular_application_layer, docs_adr_0003_clean_architecture_monolito_modular_infrastructure_layer, docs_adr_0003_clean_architecture_monolito_modular_presentation_layer, docs_adr_0003_clean_architecture_monolito_modular_shared_kernel [EXTRACTED 1.00]
- **Participantes del pedido por WhatsApp** — docs_adr_0012_precio_en_servidor_y_pedido_registrado_zod_validation, docs_adr_0012_precio_en_servidor_y_pedido_registrado_place_whatsapp_order, docs_adr_0012_precio_en_servidor_y_pedido_registrado_orderable_products_port, docs_adr_0008_persistencia_detras_de_puertos_order_repository, docs_architecture_readme_customer_chat_port, docs_architecture_whatsapp_whatsapp_message [EXTRACTED 1.00]
- **Correcciones del cliente (oct. 2026) aplicadas al sistema de diseño** — docs_product_correcciones_2026_10_readme, docs_adr_0016_correcciones_del_cliente, design_lime_action_color, design_no_black_frame, design_whatsapp_logo_placement, design_no_hide_sold_out, design_no_product_total, design_grey_tile_rule, design_layout_grid, design_segunda_mano_icon [INFERRED 0.85]
- **Gestión de productos en el panel de administración** — docs_design_prototipo_aprobado_index_renderadmin, docs_design_prototipo_aprobado_index_admrow, docs_design_prototipo_aprobado_index_admsave, docs_design_prototipo_aprobado_index_startprice, docs_design_prototipo_aprobado_index_openeditor, docs_design_prototipo_aprobado_index_editor_submit_handler, docs_design_prototipo_aprobado_index_openbulk, docs_design_prototipo_aprobado_index_bulk_submit_handler [INFERRED 0.85]
- **Cálculo y presentación del precio vigente** — docs_design_prototipo_aprobado_index_promoactive, docs_design_prototipo_aprobado_index_promoprice, docs_design_prototipo_aprobado_index_eff, docs_design_prototipo_aprobado_index_pricehtml, docs_design_prototipo_aprobado_index_carttotal, docs_design_prototipo_aprobado_index_itemlines [INFERRED 0.85]
- **Flujo de pedido por WhatsApp (mensaje, enlace y registro)** — docs_design_prototipo_aprobado_index_wahref, docs_design_prototipo_aprobado_index_itemlines, docs_design_prototipo_aprobado_index_msgproduct, docs_design_prototipo_aprobado_index_msgcart, docs_design_prototipo_aprobado_index_recordorder, docs_design_prototipo_aprobado_index_store_click_handler [INFERRED 0.85]
- **Pendientes antes de recibir pedidos reales** — docs_adr_0013_proteccion_de_la_superficie_publica_ip_rate_limit, docs_adr_0013_proteccion_de_la_superficie_publica_order_deduplication, docs_adr_0013_proteccion_de_la_superficie_publica_hosting_firewall, docs_adr_0018_postgresql_en_supabase_place_order_function [INFERRED 0.85]
- **Admin product edit and save flow** — docs_archive_exploracion_inicial_mockup_v1_open_editor, docs_archive_exploracion_inicial_mockup_v1_update_editor_ui, docs_archive_exploracion_inicial_mockup_v1_ed_errors, docs_archive_exploracion_inicial_mockup_v1_start_price_edit, docs_archive_exploracion_inicial_mockup_v1_confirm_delete, docs_archive_exploracion_inicial_mockup_v1_after_change, docs_archive_exploracion_inicial_mockup_v1_render_admin [INFERRED 0.85]
- **Quote list to WhatsApp message flow** — docs_archive_exploracion_inicial_mockup_v1_add_to_list, docs_archive_exploracion_inicial_mockup_v1_list_items, docs_archive_exploracion_inicial_mockup_v1_list_total, docs_archive_exploracion_inicial_mockup_v1_msg_list, docs_archive_exploracion_inicial_mockup_v1_wa_href, docs_archive_exploracion_inicial_mockup_v1_notepad_html [INFERRED 0.85]
- **Puerta de calidad: npm run verify en hooks, CI, PR y definición de terminado** — package_scripts, github_workflows_ci_verify_job, github_pull_request_template_verification_checklist, contributing_definition_of_done, agents_verify_gate, readme_git_hooks [INFERRED 0.85]

## Communities (110 total, 0 thin omitted)

### Community 0 - "Seguridad y cabeceras (CSP)"
Cohesion: 0.06
Nodes (79): contentSecurityPolicy, nextConfig, securityHeaders, ADR-0006, ADR-0013, ADR-0020, ADR-0021, VIDEO_FILE_ORIGINS (+71 more)

### Community 1 - "Cotizaciones y base PostgreSQL"
Cohesion: 0.05
Nodes (50): ref_node_fs, postgres, QuoteInbox, makeRequestQuote(), RequestQuoteError, characters(), clean(), createQuoteRequest() (+42 more)

### Community 2 - "Consulta del catálogo"
Cohesion: 0.09
Nodes (59): toAdminCategoryDto(), toAdminProductDto(), compareForCatalog(), CONDITION_SEARCH_TERMS, matchesQuery(), searchableText(), AvailabilityDto, CatalogFacetsDto (+51 more)

### Community 3 - "Páginas legales y ficha de producto"
Cohesion: 0.07
Nodes (40): Tarjetas de condición del inicio (#condiciones), @testing-library/react, metadata, ProductDetailDto, src_modules_catalog_application_index_productdetaildto, src_modules_catalog_application_index_productsummarydto, src_modules_catalog_domain_index_condition_descriptions, src_modules_catalog_domain_index_condition_labels (+32 more)

### Community 4 - "Errores del panel y cambios masivos"
Cohesion: 0.07
Nodes (49): BulkSkipReasonDto, AdminProductError, BulkChangeError, PhotoUploadError, src_modules_catalog_application_index_adminproducterror, src_modules_catalog_application_index_adminproductsummarydto, src_modules_catalog_application_index_bulkchangeerror, src_modules_catalog_application_index_bulkresultdto (+41 more)

### Community 5 - "Caché y SEO (sitemap, robots)"
Cohesion: 0.07
Nodes (42): La caché "use cache" vive en src/server y se invalida con updateTag(CATALOG_CACHE_TAG), Carril (riel) con scroll-snap y flechas en escritorio, ADR-0012, robots(), ADR-0021, CardAction(), renderCardAction(), SiteHeader() (+34 more)

### Community 6 - "Entradas del panel y descuentos masivos"
Cohesion: 0.08
Nodes (44): BulkResultDto, BulkSkipDto, AdminInputError, AdminProductChangeKind, BulkDiscountInput, BulkRemovalInput, BulkTarget, DateField (+36 more)

### Community 7 - "Filtros del catálogo"
Cohesion: 0.10
Nodes (36): CATALOG_SORTS, CatalogQuery, CatalogSort, EMPTY_CATALOG_QUERY, CatalogSidebar(), CatalogToolbar(), Chip(), conditionFilter() (+28 more)

### Community 8 - "Puertos y dominio del catálogo"
Cohesion: 0.08
Nodes (40): src_modules_catalog_application_ports_index_categoryrepository, src_modules_catalog_application_ports_index_productrepository, src_modules_catalog_domain_index_createproduct, src_modules_catalog_domain_index_createpromotion, src_modules_catalog_domain_index_financing, src_modules_catalog_domain_index_isfeaturedon, src_modules_catalog_domain_index_parsecategoryid, src_modules_catalog_domain_index_parseproductreference (+32 more)

### Community 9 - "DTO de categorías y formularios del panel"
Cohesion: 0.11
Nodes (39): AdminCategoryDto, src_modules_catalog_application_index_admincategorydto, src_modules_catalog_application_index_adminproductchangekind, src_modules_catalog_application_index_adminproductdto, formatSpecifications(), describedBy(), FieldError(), FormFeedback() (+31 more)

### Community 10 - "Almacén de fotos"
Cohesion: 0.10
Nodes (29): PhotoReader, PhotoStore, ADR-0020, CatalogWriteError, ProductEditor, ADR-0020, webp, ADR-0020 (+21 more)

### Community 11 - "Pedido por WhatsApp"
Cohesion: 0.10
Nodes (34): OrderItemInput, PlacedOrderDto, src_modules_ordering_application_ports_index_customerchat, src_modules_ordering_application_ports_index_orderableproducts, makePlaceWhatsAppOrder(), MAX_ITEMS_PER_ORDER, mergeItems(), PlaceWhatsAppOrderDependencies (+26 more)

### Community 12 - "Botones y páginas de error"
Cohesion: 0.08
Nodes (35): Botones en píldora de 44px (principal, contorno, sm, ícono), react, ErrorPage(), NotFound(), src_app_status_page_module, src_modules_catalog_domain_index_product_statuses, PRODUCT_STATUSES, adminListSearch() (+27 more)

### Community 13 - "Cambios de producto en el panel"
Cohesion: 0.11
Nodes (38): AdminProductChange, src_modules_catalog_application_index_adminproductchange, src_modules_catalog_application_index_adminproductdetailsinput, src_modules_catalog_application_index_bulkdiscountinput, src_modules_catalog_application_index_bulkremovalinput, src_modules_catalog_application_index_bulktarget, src_modules_catalog_application_index_newadminproductinput, src_modules_catalog_application_index_promotionperiodinput (+30 more)

### Community 14 - "Producto, condición y alternativas"
Cohesion: 0.09
Nodes (37): NewAdminProductInput, ProductAlternativeDto, src_modules_catalog_domain_index_promotionerror, ProductCondition, FeatureError, NewProductProps, ProductDetails, Featured (+29 more)

### Community 15 - "Edición de producto y videos"
Cohesion: 0.11
Nodes (37): AdminProductDetailsInput, VideoInput, applyChange(), ChangeContext, editDetails(), editVideos(), src_modules_catalog_domain_index_changecondition, src_modules_catalog_domain_index_changefinancing (+29 more)

### Community 16 - "DTO de administración"
Cohesion: 0.11
Nodes (29): AdminCatalogContextDto, AdminFeaturedDto, AdminProductDto, AdminProductListDto, AdminProductSummaryDto, AdminPromotionDto, PromotionPreviewDto, compareForAdmin() (+21 more)

### Community 17 - "Tipos del dominio y CSP del panel"
Cohesion: 0.10
Nodes (36): Tipos marcados (Cop, CalendarDate, ProductReference), CSP con nonce y strict-dynamic solo en el panel, featured.since (desde cuándo está destacado), Porcentaje entero con redondeo a la centena, Referencia obligatoria en el modelo, CalendarDate (fecha del calendario en Colombia), Pieza única (isUniquePiece), Mensaje de WhatsApp con número de pedido (+28 more)

### Community 18 - "Sistema de diseño (DESIGN.md)"
Cohesion: 0.07
Nodes (35): DESIGN.md: sistema de diseño de la Tienda Jorge H. Restrepo, Neutros fríos de Apple (ink, page, card, tile, soft, line), The Archivo Is The Sign Rule: Archivo solo en "Jorge H. Restrepo" junto al espiral, Archivo condensada (800, 68 % de ancho) solo en el logotipo, Insignias (condición, descuento, financiamiento, destacado, agotado), Contenedor de 1360px y breakpoints 640px / 1024px, Caja de compra y panel de compra, Chips del catálogo (Ofertas, Nuevo, Como nuevo, Segunda mano, Financiamiento) (+27 more)

### Community 19 - "Sesiones e identidad (dominio)"
Cohesion: 0.10
Nodes (28): ref_node_crypto, src_modules_identity_domain_index_failurecount, src_modules_identity_domain_index_isforgotten, src_modules_identity_domain_index_issessionactive, src_modules_identity_domain_index_recordfailure, src_modules_identity_domain_index_retryafterseconds, src_modules_identity_domain_index_session_token_bytes, src_modules_identity_domain_index_sessionexpiresat (+20 more)

### Community 20 - "Casos de uso del panel"
Cohesion: 0.06
Nodes (32): src_modules_catalog_index_catalogadmindependencies, src_modules_catalog_index_makeapplybulkdiscount, src_modules_catalog_index_makechangeadminproduct, src_modules_catalog_index_makecreateadminproduct, src_modules_catalog_index_makefindproductphoto, src_modules_catalog_index_makegetadmincatalogcontext, src_modules_catalog_index_makegetadminproduct, src_modules_catalog_index_makegetproductdetail (+24 more)

### Community 21 - "Menú y acciones flotantes"
Cohesion: 0.09
Nodes (26): FloatingActions(), src_app_store_components_floating_actions_module, src_app_store_components_menu_drawer_module, CategoryDto, src_modules_catalog_application_index_categorydto, CategoryCircles(), src_modules_catalog_presentation_category_circles_module, empty (+18 more)

### Community 22 - "Layout raíz y error global"
Cohesion: 0.10
Nodes (23): src_app_globals, metadata, roboto, ADR-0016, viewport, StoreStatus(), src_app_store_components_visit_store_module, VisitStore() (+15 more)

### Community 23 - "Páginas legales y pie"
Cohesion: 0.10
Nodes (24): Páginas legales /terminos y /privacidad, Pie claro, Buscador con botón lime y foco green, BusinessDetails(), LegalPage(), longDate, src_app_store_components_legal_page_module, SearchQuerySync() (+16 more)

### Community 24 - "Raíz de composición y persistencia"
Cohesion: 0.12
Nodes (32): src/server/container.ts (raíz de composición), ADR-0008: Persistencia detrás de puertos, Puerto CategoryRepository, Pruebas de contrato de puertos (*.contract.ts), Adaptadores en memoria con el catálogo de ejemplo, Puerto OrderRepository, Persistencia detrás de puertos, Puerto ProductRepository (+24 more)

### Community 25 - "Configuración de lint y paquete"
Cohesion: 0.07
Nodes (28): author, description, license, lint-staged, *.{css,json,md,yml,yaml}, *.{ts,tsx,js,mjs,cjs}, name, private (+20 more)

### Community 26 - "Carrito (casos de uso)"
Cohesion: 0.14
Nodes (26): AddToCartError, lookup(), makeAddToCart(), makeChangeCartQuantity(), makeRemoveFromCart(), products, soldOut, tampered (+18 more)

### Community 27 - "Promociones"
Cohesion: 0.12
Nodes (24): createPromotion(), discountedPrice(), DiscountInput, isPromotionActive(), MAX_DISCOUNT_PERCENT, MIN_DISCOUNT_PERCENT, Promotion, PROMOTION_ROUNDING_STEP (+16 more)

### Community 28 - "Videos del producto (panel)"
Cohesion: 0.10
Nodes (23): src_modules_catalog_application_index_videoinput, src_modules_catalog_domain_index_parsevideourl, src_modules_catalog_domain_index_product_max_videos, src_modules_catalog_domain_index_video_title_max_length, src_modules_catalog_domain_index_video_url_max_length, ChangeFields(), src_modules_catalog_presentation_admin_video_manager_module, move() (+15 more)

### Community 29 - "Precio y fechas"
Cohesion: 0.15
Nodes (22): src_modules_catalog_presentation_price_tag_module, PriceTag(), regular, addDays(), BUSINESS_TIME_ZONE, businessDayFormat, calendarDate, CalendarDateError (+14 more)

### Community 30 - "Prototipo anterior (mockup v1)"
Cohesion: 0.13
Nodes (25): compressImage(), DEMO_ADMIN (prototype-only login), checkers (quote form validation), renderStatus(), SEED (40-product sample catalog), storeStatus(), PRODUCT v1: product brief, Framework-free core (domain, use cases, ports) (+17 more)

### Community 31 - "Resultados del catálogo y estado vacío"
Cohesion: 0.11
Nodes (22): CatalogListing(), emptyChatLink(), SearchParams, src_modules_catalog_application_index_catalogfacetsdto, src_modules_catalog_index_catalogquery, CatalogEmptyState(), CatalogEmptyVariant, FILTERS (+14 more)

### Community 32 - "Pruebas de ingreso al panel"
Cohesion: 0.10
Nodes (20): input, INVALID, A_TOKEN, anAdmin(), authenticatorStub(), clearPanelSession, idle, readPanelSessionToken (+12 more)

### Community 33 - "Página del carrito"
Cohesion: 0.12
Nodes (18): Migas de pan, Carrito (líneas, resumen y envío por WhatsApp, sin JavaScript), Estado vacío y esqueleto del catálogo, CartContent(), CartPage(), metadata, src_app_store_catalogo_catalog_module, CategoryContent() (+10 more)

### Community 34 - "Botón de agregar y avisos"
Cohesion: 0.17
Nodes (18): Aviso (toast) con role="status", CartAction, CartActionState, IDLE_CART_STATE, src_modules_ordering_presentation_purchase_module, PurchasePanel(), cartAction, orderAction (+10 more)

### Community 35 - "Fotos: límites y mensajes"
Cohesion: 0.13
Nodes (22): ImageInput, src_modules_catalog_application_index_imageinput, src_modules_catalog_domain_index_photo_max_bytes, PHOTO_MAX_BYTES, formatMegabytes(), PHOTO_FAILED_MESSAGE, PHOTO_UNREADABLE_MESSAGE, photoUploadErrorMessage() (+14 more)

### Community 36 - "Configuración de TypeScript"
Cohesion: 0.08
Nodes (25): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+17 more)

### Community 37 - "Diseño v1 (archivo)"
Cohesion: 0.14
Nodes (25): DESIGN v1: Jorge H. Restrepo design system, Archivo variable typeface (wdth 62-125), The Brand-Only Category Rule, Divider-to-active-tab View Transition, Double bezel container, The Floating-Only Shadow Rule, Index Dividers (signature component), Mobile dock navigation pill (+17 more)

### Community 38 - "Autenticador del panel"
Cohesion: 0.17
Nodes (17): RFC-5737, AdminDto, AdminAuthenticator, SignInAttempt, makeFindCurrentAdmin(), toAdminDto(), makeSignOut(), AdminRole (+9 more)

### Community 39 - "Galería con videos"
Cohesion: 0.12
Nodes (14): src_modules_catalog_application_index_imagedto, src_modules_catalog_application_index_videodto, src_modules_catalog_domain_index_videokind, src_modules_catalog_presentation_product_gallery_module, ProductGallery(), file, photos, vimeo (+6 more)

### Community 40 - "Reglas para agentes (AGENTS.md)"
Cohesion: 0.10
Nodes (20): AGENTS.md: instrucciones para agentes de código, Uso entre módulos solo vía index.ts desde infrastructure (adaptador anticorrupción), src/app no lee el entorno ni llama casos de uso: usa src/server, "Hoy" llega por el puerto Clock, nunca new Date() en dominio, Raíz de composición: solo src/server/container.ts instancia adaptadores, Dependencias hacia adentro: app → server → modules → shared/kernel, Módulo: domain, application, infrastructure, presentation, testing + index.ts público, Next.js 16 con cambios incompatibles (Cache Components, proxy.ts, PageProps) (+12 more)

### Community 41 - "Requisitos y accesibilidad"
Cohesion: 0.09
Nodes (23): Accesibilidad: 44px, foco visible, movimiento reducido y semántica, Panel de administración pendiente de portar, Movimiento mínimo y funcional (sin animaciones de scroll ni carruseles automáticos), Móvil primero: el escritorio agrega columnas, no componentes, Sin estrellas, reseñas ni calificaciones, Formulario de cotización (contacto), Autorización de tratamiento de datos (Ley 1581 de 2012), Ruta oculta del panel (#gestion-x7k2) (+15 more)

### Community 42 - "Prototipo aprobado: tarjetas"
Cohesion: 0.19
Nodes (23): admRow(), card() (tarjeta de producto), COND (etiquetas de condición), COND_TXT (textos de condición), condBadge(), cop() (formato de pesos colombianos), eff() (precio vigente), Acepta financiamiento (+15 more)

### Community 43 - "Dependencias de desarrollo"
Cohesion: 0.09
Nodes (23): devDependencies, babel-plugin-react-compiler, dependency-cruiser, eslint, eslint-config-next, eslint-config-prettier, jsdom, lint-staged (+15 more)

### Community 44 - "Acciones de sesión del panel"
Cohesion: 0.18
Nodes (18): SESSION_LIFETIME_SECONDS, src_modules_identity_index_admindto, signInAction(), signInSchema, signOutAction(), Container, ErrorSummary, PANEL_SESSION_COOKIE (+10 more)

### Community 45 - "Referentes y ficha estilo Amazon"
Cohesion: 0.19
Nodes (22): Antes de cambiar: arquitectura, ADR, requisitos, roadmap y DESIGN.md, Bloque de precio estilo Amazon (signo pequeño, ahorro, plazo de oferta), Ficha de producto (galería, alternativas de condición, especificaciones), Amazon, Best Buy, Tienda retail sobria (enfoque de diseño), Ricoh, Análisis de referentes retail: Best Buy, Amazon y Ricoh Colombia (+14 more)

### Community 46 - "Scripts y definición de terminado"
Cohesion: 0.10
Nodes (22): Nada se da por terminado sin npm run verify en verde, Definición de terminado, scripts, arch, arch:graph, build, dev, format (+14 more)

### Community 47 - "Cache Components (ADR-0006)"
Cohesion: 0.19
Nodes (21): ADR-0006: Renderizado con Cache Components y caché que vence a medianoche, Cache Components (use cache, cacheLife, cacheTag), catalogCacheLifetime: caché que vence a medianoche de Colombia, Etiqueta catalog invalidada con updateTag, src/server/catalog-queries.ts (lecturas en caché), generateStaticParams con valor de relleno, URL inexistente: primera visita 200 con noindex, luego 404, Partial Prefetching (+13 more)

### Community 48 - "Mensajes de error de ingreso"
Cohesion: 0.19
Nodes (11): @testing-library/user-event, src_modules_identity_domain_index_email_max_length, src_modules_identity_domain_index_password_max_length, signInErrorMessage(), src_modules_identity_presentation_sign_in_form_module, SignInForm(), IDLE_SIGN_IN_STATE, SignInFormAction (+3 more)

### Community 49 - "Ingreso (caso de uso)"
Cohesion: 0.17
Nodes (13): RFC-5321, makeSignIn(), SignInInput, ADMIN_ROLE_LABELS, ADMIN_ROLES, isAdminRole(), EMAIL_MAX_LENGTH, normalizeEmail() (+5 more)

### Community 50 - "Arquitectura limpia (ADR-0003)"
Cohesion: 0.19
Nodes (20): ADR-0003: Clean Architecture en un monolito modular, Adaptador anticorrupción entre módulos (catalog-orderable-products.ts), Capa application (casos de uso, puertos y DTO), Módulo catalog, Clean Architecture por módulo, Las dependencias apuntan hacia adentro, Capa domain (entidades y reglas puras), Capa infrastructure (adaptadores de los puertos) (+12 more)

### Community 51 - "Entorno e instrumentación"
Cohesion: 0.13
Nodes (15): register(), parse(), CommonServerEnv, databaseUrl, developmentSchema, EnvSource, isProductionDeployment(), PanelDemoAccount (+7 more)

### Community 52 - "Errores del pedido y del carrito"
Cohesion: 0.18
Nodes (11): PlaceOrderError, cartErrorMessage(), orderErrorMessage(), src_modules_ordering_presentation_order_form_module, RemoveFromCartButton(), OrderFormAction, OrderFormState, WhatsAppOrderForm() (+3 more)

### Community 53 - "Carrito en cookie (ADR-0017)"
Cohesion: 0.16
Nodes (15): ADR-0017, zod, CartUnits(), MAX_UNITS_PER_LINE, cartUnits(), cartSchema, getCartProducts(), getCartView() (+7 more)

### Community 54 - "CSS Modules y correcciones (ADR-0007/0016)"
Cohesion: 0.22
Nodes (19): ADR-0007: Estilos con CSS Modules y tokens de diseño, CSS Modules por componente, Tokens de diseño (src/shared/ui/tokens.css), Fuentes servidas desde el propio dominio con next/font, Tema claro único, ADR-0016: Correcciones del cliente al prototipo, Prototipo aprobado (docs/design/prototipo-aprobado), Tarjetas del mismo alto alineadas con subgrid (+11 more)

### Community 55 - "Comunidad 55"
Cohesion: 0.16
Nodes (18): addToCart(), byId(), cartItems(), cartTotal(), closeMenu(), copyText(), go(), msgCart() (+10 more)

### Community 56 - "Pruebas e2e de la tienda"
Cohesion: 0.11
Nodes (10): CATEGORIES, CATEGORY_NAMES, consoleErrors, EMPTY_CATEGORIES, expectedConsoleErrors, FILLED_CATEGORIES, test, ADR-0006 (+2 more)

### Community 57 - "Ítems del carrito"
Cohesion: 0.15
Nodes (15): src_app_store_carrito_cart_module, CartItemProps, SendCartButton(), src_modules_catalog_index_purchasableproductdto, src_modules_catalog_presentation_index_displayname, src_modules_catalog_presentation_index_pricetag, src_modules_ordering_index_cartviewline, src_modules_ordering_presentation_index_cartactionstate (+7 more)

### Community 58 - "Repositorios de categoría y producto"
Cohesion: 0.17
Nodes (10): CategoryRepository, ProductRepository, Category, CategoryId, ProductId, Slug, Product, createInMemoryCategoryRepository() (+2 more)

### Community 59 - "Identificadores del dominio"
Cohesion: 0.21
Nodes (16): Brand, IdentifierError, nonEmpty(), parseCategoryId(), parseProductId(), parseProductReference(), parseSlug(), ProductReference (+8 more)

### Community 60 - "Aviso de aceptación legal"
Cohesion: 0.21
Nodes (14): ConsentDialog(), hasAcceptedVersions(), LEGAL_CONSENT_COOKIE, LEGAL_CONSENT_MAX_AGE_SECONDS, legalConsentValue(), LegalVersions, current, LegalConsentNotice() (+6 more)

### Community 61 - "Contacto por chat"
Cohesion: 0.20
Nodes (9): OrderableProductDto, src_modules_catalog_index_orderableproductdto, CustomerChat, OrderableProducts, CartDependencies, OrderableProduct, CatalogOrderableProductsDependencies, createCatalogOrderableProducts() (+1 more)

### Community 62 - "Estrategia de pruebas (ADR-0009)"
Cohesion: 0.18
Nodes (17): ADR-0009: Estrategia de pruebas, Umbrales de cobertura (95 % líneas, 90 % ramas), npm run verify, Playwright (extremo a extremo), Dobles de los puertos (modules/*/testing), Pirámide de pruebas, Testing Library con jsdom, Vitest (+9 more)

### Community 63 - "Comunidad 63"
Cohesion: 0.18
Nodes (17): A (estado del panel de administración), Patrones de accesibilidad (focus-visible, sr-only, reduced-motion, aria-live), admList(), byRef(), CATS (categorías del catálogo), F (estado de filtros del catálogo), Manejador de cambios de filtros, filtered() (filtrar y ordenar catálogo) (+9 more)

### Community 64 - "Comunidad 64"
Cohesion: 0.24
Nodes (17): Manejador de clics del panel, admSave(), ask() (diálogo de confirmación), Manejador de aplicación del descuento por categoría, credenciales-admin-demo.md, DEMO_USERS (Dueño y Desarrollador), K (claves de almacenamiento jhr2.*), Bloqueo del acceso tras 5 intentos fallidos (+9 more)

### Community 65 - "Pruebas e2e del panel"
Cohesion: 0.13
Nodes (10): consoleErrors, createProduct(), expectedConsoleErrors, perProject(), productName(), solidPng(), ADR-0020, ADR-0021 (+2 more)

### Community 66 - "Autenticador PostgreSQL"
Cohesion: 0.15
Nodes (13): ref_node_util, src_modules_identity_domain_index_isadminrole, src_modules_identity_domain_index_sessiontokenfrombytes, AdminRow, call(), createPostgresAdminAuthenticator(), resetAccounts(), SignInRow (+5 more)

### Community 67 - "Páginas de producto del panel"
Cohesion: 0.16
Nodes (14): EditProductPage(), NewProductPage(), src_modules_catalog_index_admincatalogcontextdto, src_modules_catalog_index_adminproductdto, src_modules_catalog_index_adminproductlistdto, getAdminCatalogContext(), getAdminProduct(), getAdminCatalogContext (+6 more)

### Community 68 - "Editor de producto"
Cohesion: 0.12
Nodes (10): PhotoUploadResult, AdminProductEditor(), categories, product, saved, upload, categories, photo() (+2 more)

### Community 69 - "Comunidad 69"
Cohesion: 0.13
Nodes (15): categoryDiscount(), clearPanelSession, form(), idleBulk, idleChange, idleNew, newProduct(), panel (+7 more)

### Community 70 - "Guía de arquitectura (ADR-0001)"
Cohesion: 0.17
Nodes (16): ADR-0001: Registrar las decisiones de arquitectura, Registro de decisiones de arquitectura (ADR), Guía de arquitectura, Cómo agregar un módulo, Caso de uso getProductDetail (makeGetProductDetail), Módulo identity (ingreso al panel, futuro), Anatomía de un módulo, Marcas ponytail: para simplificaciones con techo (+8 more)

### Community 71 - "Next.js y URLs públicas"
Cohesion: 0.19
Nodes (16): ADR-0002: React con Next.js (App Router), Next.js 16 con App Router, Server Actions para las mutaciones, Server Components por defecto, Rutas públicas en español (/catalogo, /producto), ADR-0015: Diseño de las URLs públicas, Categoría como ruta (/catalogo/impresoras), Diseño de URLs públicas (+8 more)

### Community 72 - "Cotizaciones y datos personales (ADR-0017)"
Cohesion: 0.19
Nodes (16): ADR-0017: Carrito en una cookie y cotizaciones guardadas, Carrito en cookie httpOnly (solo ids y cantidades), Reglas del carrito (ordering/domain/cart.ts), Dos aceptaciones separadas: Términos y Política de privacidad, Ley 1581 de 2012 (protección de datos), Puerto QuoteInbox, Módulo quotes (cotización por correo), Carrito leído sin caché (connection()) (+8 more)

### Community 73 - "Comunidad 73"
Cohesion: 0.17
Nodes (15): Tab Title (signature section heading), Impeccable detector review output (v1), cramped-padding findings: proto, hero and back sections, side-tab finding: border-bottom 4px, mockup-v1.html: interactive catalog and admin prototype, applyCategory(), CATS (five categories with ear offsets), renderAll() (+7 more)

### Community 74 - "Comunidad 74"
Cohesion: 0.24
Nodes (15): cardHTML(), filtered(), fmt (COP Intl.NumberFormat), listItems(), listTotal(), msgList(), msgProduct(), notepadHTML() (+7 more)

### Community 75 - "Correcciones del cliente"
Cohesion: 0.25
Nodes (15): Las correcciones del cliente prevalecen sobre el prototipo, Encabezado claro translúcido (una fila en escritorio), Sin marco negro ni franja de categorías bajo el encabezado, Sin franjas de texto introductorio en el inicio, Correcciones del cliente al prototipo (octubre de 2026), Que no se vea muy blanco, Integrar las ofertas y el panel de arriba negro, Quitar este panel (señalado en captura) (+7 more)

### Community 76 - "Idioma y glosario"
Cohesion: 0.23
Nodes (14): Español para documentación y respuestas; inglés para el código, ADR-0010: Código en inglés; negocio y documentación en español, Código en inglés; textos, comentarios y documentación en español, Glosario: lenguaje del negocio y código, Order (Pedido), OrderLine (Línea del pedido), OrderNumber (P-000143), OrderStatus (pending / attended / cancelled) (+6 more)

### Community 77 - "Dominio inmutable (ADR-0005/0014)"
Cohesion: 0.22
Nodes (14): ADR-0005: Dominio con datos inmutables, funciones puras y Result, Puerto Clock (hoy como parámetro), Códigos de error de negocio estables (err({ code })), Constructores con nombre (createProduct, createPromotion, createOrderLine), Entidades readonly y reglas como funciones puras, Result<T, Error>, ADR-0014: Reglas del producto que fija el dominio para el panel, Código promotion.not_a_discount (+6 more)

### Community 78 - "Precio en el servidor (ADR-0012)"
Cohesion: 0.23
Nodes (14): ADR-0012: Precio en el servidor y pedido registrado antes de abrir WhatsApp, Puerto OrderableProducts, Pedido registrado como pendiente antes de abrir WhatsApp, Caso de uso placeWhatsAppOrder, Precio vigente calculado en el servidor, API de WhatsApp Business (pospuesta), Validación de entrada con zod en la Server Action, Puerto CustomerChat (+6 more)

### Community 79 - "Páginas del panel"
Cohesion: 0.27
Nodes (7): PanelPageHeader(), BulkDiscountPage(), PanelHomePage(), listAdminProducts(), PANEL_SEGMENT, panelRoutes, ADR-0020

### Community 80 - "Comunidad 80"
Cohesion: 0.16
Nodes (8): Admin, SessionToken, INVALID, describeAdminAuthenticatorContract(), TEST_ADMIN, manualClock(), PanelSession, src_shared_kernel_index_clock

### Community 81 - "Análisis de referentes"
Cohesion: 0.27
Nodes (13): Analisis de referentes: Sisma Distribuciones y Aniplast, Que si tomamos: patrones adoptados de los referentes, Aniplast (aniplast.com.co), Problemas detectados en los referentes (no se repiten), WhatsApp sin contexto (mensaje generico), Precios incrustados en el constructor de paginas, Sisma Distribuciones (sismadistribuciones.com.co), WordPress + Elementor + WooCommerce page-builder stack (+5 more)

### Community 82 - "Foto servida por ruta"
Cohesion: 0.19
Nodes (10): server-only, GET(), ADR-0020, findPhotoById(), findProductPhoto(), photoId, StoredPhoto, cacheLife (+2 more)

### Community 83 - "Descuentos en el panel"
Cohesion: 0.19
Nodes (12): src_modules_catalog_application_index_adminpromotiondto, previewPromotion(), ADMIN_FIELDS, DiscountKind, DiscountDraft, EMPTY_DISCOUNT_DRAFT, longDate(), PromotionPreview() (+4 more)

### Community 84 - "Barra y layout del panel"
Cohesion: 0.23
Nodes (8): PanelBar(), SessionLinks(), src_app_trastienda_k7m2q9_components_panel_module, SignInPage(), instant, metadata, ADR-0020, currentPanelSession()

### Community 85 - "Lista de productos del panel"
Cohesion: 0.20
Nodes (5): row(), src_modules_catalog_application_index_adminproductlistdto, AdminProductList(), list, saved

### Community 86 - "Comunidad 86"
Cohesion: 0.17
Nodes (10): addToCart, changeCartQuantity, getCartView, idle, INVALID_PRODUCTS, INVALID_QUANTITIES, placeWhatsAppOrder, readCart (+2 more)

### Community 87 - "Comunidad 87"
Cohesion: 0.29
Nodes (10): addToList(), afterChange(), confirmDelete(), LS (localStorage wrapper), renderAdmin(), saveProducts(), startPriceEdit(), toast() (+2 more)

### Community 88 - "Comunidad 88"
Cohesion: 0.22
Nodes (10): addDays(), bogotaISO(), Descuento por categoría, fmtDate(), openBulk(), P() (fábrica de producto con valores por defecto), promo() (oferta porcentual de ejemplo), SEED() (catálogo de ejemplo) (+2 more)

### Community 89 - "Comunidad 89"
Cohesion: 0.20
Nodes (9): src_modules_ordering_domain_index_cart, src_modules_ordering_domain_index_cartline, src_modules_ordering_domain_index_cartunits, src_modules_ordering_domain_index_cartview, src_modules_ordering_domain_index_cartviewline, src_modules_ordering_domain_index_composeavailabilityquestion, src_modules_ordering_domain_index_composecontactmessage, src_modules_ordering_domain_index_composesearchquestion (+1 more)

### Community 90 - "Comunidad 90"
Cohesion: 0.22
Nodes (9): Cambios pequeños y verificables; prueba primero en dominio y casos de uso, Cómo contribuir, Flujo de trabajo: rama desde main (feat/, fix/, docs/) y PR con plantilla, Conventional Commits en español (alcance = módulo o capa), Primero la prueba del comportamiento (dominio o caso de uso), luego el código, Plantilla de pull request, Decisiones: sin decisiones nuevas o ADR agregado, Requisitos que toca el cambio (C1, A7, N1…) (+1 more)

### Community 91 - "Dependabot"
Cohesion: 0.22
Nodes (9): Dependabot: actualizaciones automáticas de dependencias, Actualizaciones mensuales de GitHub Actions, Grupo next-y-react (next, react, react-dom, eslint-config-next, @types/react*), Grupo pruebas (vitest, @testing-library, @playwright/test, jsdom), Actualizaciones npm semanales (máx. 5 PR abiertos), Ignorar versiones mayores de @types/node, Ignorar versiones mayores de TypeScript, engines (+1 more)

### Community 92 - "Comunidad 92"
Cohesion: 0.25
Nodes (8): The Amazon Ruler Rule: escala tipográfica medida en amazon.com (2026-10-17), Tipografía Roboto (la más cercana a Amazon Ember), The Tabular Price Rule: cifras con tabular-nums, Equivalencias de tokens: prototipo → código, The Unbroken Model Rule: los nombres con barra nunca se parten, Logo espiral (símbolo SVG coil), Tokens de diseño CSS (:root), Tipografía Figtree + Archivo (logotipo)

### Community 93 - "Comunidad 93"
Cohesion: 0.29
Nodes (8): El código de la aplicación es la fuente de verdad del diseño, Verde de acción del cliente lime #96d63e, The Lime Never Carries White Rule: texto ink sobre lime (9.61:1), The One Voice Rule: un solo botón lime por bloque, Tokens de diseño (src/shared/ui/tokens.css), Contrastes verificados (WCAG 2.x) sobre tokens.css, Botón verde para los colores: #96d63e, Compromisos de marca: espiral lima, paleta clara estilo Apple, verde #96d63e

### Community 94 - "Comunidad 94"
Cohesion: 0.29
Nodes (7): Admin editor panel, Spec tile (product measurement as image), askConfirm(), openDialog(), openEditor(), tileInner(), updateEditorUI()

### Community 95 - "CI de GitHub Actions"
Cohesion: 0.29
Nodes (8): CI de GitHub Actions (push a main y pull requests), Concurrencia por rama con cancelación de ejecuciones previas, Job e2e: extremo a extremo con Playwright (Chromium), Verificación del aviso de copyright en LICENSE, npm audit solo de dependencias de producción (nivel high), Reporte de Playwright subido como artefacto si falla (7 días), Job verify: tipos, lint, arquitectura, formato, pruebas y compilación, Licencia propietaria (Copyright 2026 Luis Miguel Giraldo Hurtado)

### Community 96 - "Comunidad 96"
Cohesion: 0.43
Nodes (8): bulkDiscountAction(), catalogSaved(), changeProductAction(), createProductAction(), shapedChange(), uploadPhotoAction(), write(), requireAdminForAction()

### Community 97 - "Comunidad 97"
Cohesion: 0.48
Nodes (7): Carga y redimensión de fotos del editor, Manejador de guardado del editor de producto, openEditor() (editor de producto), promoPrice(), readEd(), renderPhotos(), updateEd() (vista previa de la oferta)

### Community 98 - "Comunidad 98"
Cohesion: 0.29
Nodes (7): dependencies, next, postgres, react, react-dom, server-only, zod

### Community 99 - "Proxy del panel"
Cohesion: 0.33
Nodes (6): next, config, needsSignIn(), proxy(), ADR-0013, ADR-0020

### Community 100 - "Comunidad 100"
Cohesion: 0.29
Nodes (6): connection, del, getProductsByIds, jar, set, viewCart

### Community 101 - "Comunidad 101"
Cohesion: 0.33
Nodes (6): LS (envoltorio de localStorage), Canales de pedido (WhatsApp / En línea), recordOrder(), saveCart(), saveOrders(), Pedido por WhatsApp

### Community 102 - "Comunidad 102"
Cohesion: 0.60
Nodes (6): msgGeneral(), renderContact() (página de contacto), STORE (datos del negocio Jorge H. Restrepo), storeStatus() (abierto/cerrado según horario), visitHTML() (Visita la tienda en Medellín), waHref() (enlace wa.me)

### Community 103 - "Comunidad 103"
Cohesion: 0.33
Nodes (3): FakeDate, ADR-0006, target

### Community 104 - "Comunidad 104"
Cohesion: 0.50
Nodes (5): Brand-locked palette: cover, paper and lime family, The Flat Lime Rule, :root CSS design tokens, Brand commitments: lime spiral coil logo, black/lime/white palette, Tokens CSS centralizados (seccion 3.2)

### Community 105 - "Comunidad 105"
Cohesion: 0.40
Nodes (4): isCI, PANEL_DEMO_ACCOUNT, ADR-0020, @playwright/test

### Community 106 - "Comunidad 106"
Cohesion: 0.40
Nodes (4): printWidth, semi, singleQuote, trailingComma

### Community 107 - "Comunidad 107"
Cohesion: 0.70
Nodes (3): composeAvailabilityQuestion(), composeContactMessage(), composeSearchQuestion()

### Community 108 - "Comunidad 108"
Cohesion: 0.50
Nodes (4): The Grey Tile Rule: ninguna foto sobre blanco, The Light Overlay Rule: ninguna capa superpuesta es oscura, Vocabulario de sombras (--shadow-card, --shadow-bar, --shadow-pop), The Soft Shelf Rule: misma sombra leve en toda tarjeta, sin bordes

### Community 109 - "Comunidad 109"
Cohesion: 0.67
Nodes (3): simple-git-hooks, pre-commit, pre-push

## Ambiguous Edges - Review These
- `Quitar este panel (señalado en captura)` → `Sin marco negro ni franja de categorías bajo el encabezado`  [AMBIGUOUS]
  DESIGN.md · relation: rationale_for

## Knowledge Gaps
- **456 isolated node(s):** `LegalConsent`, `QuoteRequest`, `QuoteRow`, `CalendarDateError`, `MoneyError` (+451 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 705 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `Quitar este panel (señalado en captura)` and `Sin marco negro ni franja de categorías bajo el encabezado`?**
  _Edge tagged AMBIGUOUS (relation: rationale_for) - confidence is low._
- **Why does `DESIGN.md: sistema de diseño de la Tienda Jorge H. Restrepo` connect `Sistema de diseño (DESIGN.md)` to `Página del carrito`, `Botón de agregar y avisos`, `Páginas legales y ficha de producto`, `Caché y SEO (sitemap, robots)`, `Diseño v1 (archivo)`, `Requisitos y accesibilidad`, `Correcciones del cliente`, `Botones y páginas de error`, `Referentes y ficha estilo Amazon`, `Comunidad 108`, `Tipos del dominio y CSP del panel`, `Páginas legales y pie`, `Comunidad 92`, `Comunidad 93`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Why does `vitest` connect `Seguridad y cabeceras (CSP)` to `Cotizaciones y base PostgreSQL`, `Páginas legales y ficha de producto`, `Errores del panel y cambios masivos`, `Caché y SEO (sitemap, robots)`, `Filtros del catálogo`, `Puertos y dominio del catálogo`, `Almacén de fotos`, `Pedido por WhatsApp`, `Cambios de producto en el panel`, `Producto, condición y alternativas`, `Edición de producto y videos`, `DTO de administración`, `Sesiones e identidad (dominio)`, `Casos de uso del panel`, `Menú y acciones flotantes`, `Layout raíz y error global`, `Configuración de lint y paquete`, `Carrito (casos de uso)`, `Promociones`, `Videos del producto (panel)`, `Precio y fechas`, `Resultados del catálogo y estado vacío`, `Pruebas de ingreso al panel`, `Botón de agregar y avisos`, `Fotos: límites y mensajes`, `Autenticador del panel`, `Galería con videos`, `Acciones de sesión del panel`, `Mensajes de error de ingreso`, `Ingreso (caso de uso)`, `Entorno e instrumentación`, `Errores del pedido y del carrito`, `Identificadores del dominio`, `Aviso de aceptación legal`, `Contacto por chat`, `Autenticador PostgreSQL`, `Páginas de producto del panel`, `Editor de producto`, `Comunidad 69`, `Comunidad 80`, `Foto servida por ruta`, `Lista de productos del panel`, `Comunidad 86`, `Comunidad 100`, `Comunidad 107`?**
  _High betweenness centrality (0.138) - this node is a cross-community bridge._
- **Why does `DESIGN v1: Jorge H. Restrepo design system` connect `Diseño v1 (archivo)` to `Comunidad 104`, `Comunidad 73`, `Sistema de diseño (DESIGN.md)`, `Comunidad 94`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `LegalConsent`, `QuoteRequest`, `QuoteRow` to the rest of the system?**
  _456 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Seguridad y cabeceras (CSP)` be split into smaller, more focused modules?**
  _Cohesion score 0.06355446355446355 - nodes in this community are weakly interconnected._
- **Should `Cotizaciones y base PostgreSQL` be split into smaller, more focused modules?**
  _Cohesion score 0.053946053946053944 - nodes in this community are weakly interconnected._