---
name: Jorge H. Restrepo
description: Spiral-bound catalog for digital printing and photocopying supplies, with every price current.
colors:
  cover: "#0D0E0C"
  cover-2: "#1A1B18"
  cover-3: "#2A2C26"
  cover-line: "rgba(242,243,238,.13)"
  on-cover: "#F2F3EE"
  on-cover-soft: "#E4E6DF"
  on-cover-2: "#A9ADA2"
  paper: "#F3F4EE"
  paper-0: "#FFFFFF"
  paper-2: "#E7E9E0"
  paper-line: "#D3D6CA"
  ink: "#121310"
  ink-2: "#4B4F46"
  ink-3: "#6A6E64"
  lime: "#8DC63F"
  lime-hover: "#9BD24D"
  lime-hi: "#C2E66B"
  lime-pale: "#DDEBB5"
  green: "#3D6B1C"
  green-ink: "#EEF7DC"
  green-dark: "#24420F"
  error: "#B42318"
  warn: "#9A5806"
  ok: "#2F7A3A"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, Arial, system-ui, sans-serif"
    fontSize: "clamp(40px, 11vw, 84px)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.004em"
    fontVariation: "'wdth' 64"
  headline:
    fontFamily: "Archivo, Arial Narrow, Arial, system-ui, sans-serif"
    fontSize: "clamp(30px, 8.4vw, 50px)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "0.004em"
    fontVariation: "'wdth' 64"
  title:
    fontFamily: "Archivo, Arial Narrow, Arial, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 68"
  spec:
    fontFamily: "Archivo, Arial Narrow, Arial, system-ui, sans-serif"
    fontSize: "40cqi"
    fontWeight: 820
    lineHeight: 0.84
    letterSpacing: "-0.01em"
    fontFeature: "'lnum' 1, 'tnum' 1"
    fontVariation: "'wdth' 62"
  price:
    fontFamily: "Archivo, Arial Narrow, Arial, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 760
    letterSpacing: "0.004em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 74"
  body:
    fontFamily: "Archivo, Arial Narrow, Arial, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    fontVariation: "'wdth' 100"
  label:
    fontFamily: "Archivo, Arial Narrow, Arial, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 800
    letterSpacing: "0.035em"
    fontVariation: "'wdth' 72"
  ref:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "11px"
    letterSpacing: "0.03em"
rounded:
  ear: "12px"
  in: "12px"
  field: "14px"
  card: "16px"
  notepad: "20px"
  bezel: "26px"
  sheet: "28px"
  pill: "999px"
spacing:
  gutter-sm: "16px"
  gutter-md: "24px"
  gutter-lg: "32px"
  grid-col: "12px"
  grid-row: "22px"
  section: "64px"
  container: "1280px"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "5px 5px 5px 22px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.lime-hover}"
  button-primary-icon:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.lime}"
    rounded: "{rounded.pill}"
    size: "42px"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "5px 5px 5px 22px"
    height: "52px"
  button-dark-icon:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "42px"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "52px"
  chip:
    backgroundColor: "{colors.paper-0}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.paper-0}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 14px"
    height: "52px"
  search-pill:
    backgroundColor: "{colors.cover-2}"
    textColor: "{colors.on-cover}"
    rounded: "{rounded.pill}"
    padding: "5px 5px 5px 18px"
    height: "54px"
  spec-tile:
    rounded: "{rounded.card}"
    typography: "{typography.spec}"
    padding: "12px"
  tab-title:
    typography: "{typography.headline}"
    padding: "12px 18px 8px"
  notepad:
    backgroundColor: "{colors.paper-0}"
    textColor: "{colors.ink}"
    rounded: "{rounded.notepad}"
    padding: "28px 16px 16px"
  dock:
    backgroundColor: "{colors.cover-2}"
    textColor: "{colors.on-cover-2}"
    rounded: "{rounded.pill}"
    height: "62px"
  whatsapp-fab:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "56px"
---

# Design System: Jorge H. Restrepo

## Overview

**Creative North Star: "The Spiral-Bound Price Book"**

The whole site is one notebook held once: a black, finely grained front cover, a single paper page bound to it by the brand's lime coil, and a black back cover. Categories are index dividers with staggered ears, not cards in a grid; the visitor opens a divider and that ear becomes the tab on top of the catalog page. Everything the eye lands on is something a copy-center owner would recognize from a counter: tabbed dividers, a ruled notepad for the quote list, a sheet of notebook paper with a red margin, prices written large.

Density is practical, not airy. The paper page carries a two- to three-column catalog of spec tiles where the product's own measurement (pages per minute, grams, sheets) is the image, set huge in condensed Archivo on its category colour. Type does the expressive work: one variable family stretched from 62% width (spec numbers) through 64-72% (display, tabs, labels) and 74% (prices) to 100% (reading text). Motion is tap-driven only: a divider morphing into the active tab through the View Transitions API, small scale-down presses, sheets rising from the bottom. Nothing is scroll-linked.

The system rejects the generic store shape (slider, three category cards, product grid) and the black-with-neon-glow treatment that a black-and-lime palette invites. Lime is flat ink on paper and cover, never light.

**Key Characteristics:**
- Two materials: textured black cover (dark, grain) and off-white paper (light), joined by a lime coil row.
- Five brand-only category colours drive dividers, tabs, chips, tiles and admin thumbnails from one set of local variables.
- One variable typeface; role is expressed through width (wdth 62-100), not through a second family.
- Pills for every action; 28px sheet corners; tab-shaped tops wherever something is "opened".
- Tap-driven motion only, with a reduced-motion fallback that removes it.

## Colors

A brand-locked palette: two neutral materials (cover and paper) with one lime family carrying all action and category identity.

### Primary
- **Coil Lime** (lime): the brand coil, primary buttons, the WhatsApp button, the selected state, focus rings on the cover, the dock's count badge, the Fotocopiadoras category. Lime is always a flat fill with ink text on it.
- **Pressed Lime** (lime-hover): hover fill for lime buttons only.
- **Highlight Lime** (lime-hi): emphasis inside display type on the cover (the hero's "AL DÍA") and the coil highlight line in the ribbon; never a fill for text on paper.

### Secondary
- **Ledger Green** (green): focus and selection on paper (input focus border, checked switch, checkbox accent), links on paper, list-icon tint, the Papel category.
- **Pale Lime Card** (lime-pale): soft selected states on paper (checked option pill, summary box, file chip, saved-row flash), the Tóner category.
- **Ribbon Shadow Green** (green-dark): the dark band of the hero ribbon.
- **Green Paper Ink** (green-ink): text on Ledger Green surfaces.

### Neutral
- **Cover Black** (cover): page ground for the hero, back cover and footer; carries the grain texture.
- **Graphite** (cover-2): raised surfaces on the cover (search pill, dock, inner bezel core, topbar on desktop).
- **Deep Graphite** (cover-3): the Acabados category and badges on the cover.
- **Cover Hairline** (cover-line): every border and divider on the cover.
- **Cover White / Soft / Muted** (on-cover, on-cover-soft, on-cover-2): primary text, secondary text, and tertiary text and icons on black.
- **Paper** (paper): the inner page, dialogs and editor panels.
- **Sheet White** (paper-0): cards that sit on paper (inputs, chips, notepad, admin rows); also the Impresoras category on the paper page.
- **Paper Shade** (paper-2): pressed states, prefix cells, notepad punch holes.
- **Paper Rule** (paper-line): every border on paper.
- **Ink / Ink 2 / Ink 3** (ink, ink-2, ink-3): body text, secondary text, tertiary meta on paper.

### Status
- **Error** (error): invalid fields, destructive buttons. **Warn** (warn): out-of-stock text. **Ok** (ok): "saved" confirmations.

### Named Rules
**The Brand-Only Category Rule.** The five categories use only brand colours: Fotocopiadoras = Coil Lime, Impresoras = Paper (Sheet White on the paper page), Papel = Ledger Green, Tóner e insumos = Pale Lime Card, Acabados = Deep Graphite. Each category class sets the local fill, foreground, secondary foreground and an accent pair; every category surface reads those locals, never a hard-coded colour.

**The Flat Lime Rule.** Lime is a flat fill or flat stroke. No glows, no gradients into black, no lime text on paper (it fails contrast; use Ledger Green there).

## Typography

**Display Font:** Archivo (variable, wdth 62-125, wght 100-900), with Arial Narrow and Arial fallbacks
**Body Font:** Archivo at 100% width
**Label/Mono Font:** system monospace (ui-monospace) for REF codes and counts

**Character:** One grotesque stretched from tight, heavy uppercase (the wordmark's voice) to an even, readable text width. Width is the role signal; the family never changes.

### Hierarchy
- **Display** (800, clamp(40px, 11vw, 84px), 0.95, wdth 64, uppercase): the hero H1 and the back-cover heading; desktop hero clamps to 56-78px.
- **Headline** (800, clamp(30px, 8.4vw, 50px), 0.95, wdth 64, uppercase): section names set inside the tab-title.
- **Title** (800, 28px, 1, wdth 66-68, uppercase): notepad, form, success and editor headings.
- **Spec** (820, 40% of tile width, 0.84, wdth 62, tabular lining figures): the measurement number that is the product image.
- **Price** (760, 21px in cards, 36px in detail, wdth 74, tabular): every COP price, subtotal and total (totals go to 800 at wdth 72).
- **Body** (400, 16px, 1.5, wdth 100): reading text; hero sub capped at 36ch, descriptions at 52ch.
- **Label** (800, 13-15px, 0.035em, wdth 72-80, uppercase): divider ears, active chips, tile tags, fieldset legends, footer headings.
- **Ref** (mono, 11px, 0.03em): product reference codes.

### Named Rules
**The Width-Is-Role Rule.** Uppercase condensed (wdth 62-72) is for display, tabs, ears and labels; prices sit at wdth 74; anything a person reads as a sentence sits at wdth 100 in sentence case.

**The Tabular Price Rule.** Every price, quantity and count uses tabular figures so columns and totals align.

## Layout

Mobile-first at 390px. A single 1280px container with 16px gutters (24px from 768px, 32px from 1100px). The cover is full-bleed; the paper sheet overlaps the cover by 28px with rounded 28px top corners and the coil row riding its top edge. Sections on the sheet start 64px apart, each opened by a tab-title sitting on a 4px rule in the section's colour.

The catalog grid is two columns on mobile (12px column gap, 22px row gap), three from 768px. From 1100px the catalog becomes a three-track layout: a 200px vertical divider rail on the left, the grid, and a 330px sticky notepad on the right. The hero splits copy left and the divider stack right on desktop. Fixed controls (dock, WhatsApp button, back-to-top) reserve the bottom of the mobile viewport, and the footer pads 120px plus the safe-area inset to clear them. The admin list is stacked cards below 1000px and an eight-column table above it.

## Elevation & Depth

Depth comes from material and overlap, not shadows: the paper sheet sits over the cover, dividers stack over one another, the notepad hangs from its coil. Shadows exist in two named values and are reserved for things that float above the page.

### Shadow Vocabulary
- **Cover float** (`box-shadow: 0 10px 30px rgba(0,0,0,.38)`): fixed and overlaying controls: dock, WhatsApp button, back-to-top, toast, desktop topbar, confirm dialog.
- **Paper lift** (`box-shadow: 0 10px 28px rgba(18,19,16,.12)`): a loose sheet of paper resting on the page (the sample kit list) and the admin new-product button.
- **Bezel inner light** (`box-shadow: inset 0 1px 0 rgba(255,255,255,.6)`): the top edge of a double-bezel core on paper; the dark variant uses rgba(242,243,238,.06).

### Named Rules
**The Floating-Only Shadow Rule.** In-flow cards, tiles, chips and rows carry no shadow; a hairline or an inset 1px ring separates them. Only elements that leave the flow get a shadow.

## Shapes

Three silhouettes repeat. **Pills** (999px) for every action, field-pill, chip, badge, toggle and the dock. **Tabs**: shapes rounded only on top (12px ears, 14px tab-titles, 12px active chips) that sit flush on a coloured rule, because something has been opened. **Sheets and cards**: 28px for the paper page and dialogs, 26px outer and 20px inner for the double bezel, 20px for the notepad, 16px for spec tiles and admin rows, 14px for form fields, 12px for small inner elements. Binding details (the coil row and its punched holes) are SVG and radial-gradient backgrounds, repeated on the sheet and the notepad. Borders are 1px hairlines; ghost buttons use a 1.5px stroke; dropzones use a 1.5px dashed stroke.

## Components

### Buttons
Confident pills with a nested icon disc.
- **Shape:** full pill (999px), 52px tall (46px small); padding 5px right and 22px left so the 42px icon disc sits inside the right end.
- **Primary:** Coil Lime fill, ink text, ink disc with lime icon.
- **Dark:** ink fill, paper text, lime disc with ink icon; for the main action on paper.
- **Hover / Focus:** fill steps to the hover tone; the icon disc nudges up and right by 2px; press scales to 0.98; focus is a 2px ring (lime on cover, green on paper) offset 2px.
- **Ghost:** transparent with a 1.5px currentColor stroke, centered, no disc. A ghost-dark variant uses the cover hairline. Disabled drops to 45% opacity.

### Chips
- **Style:** category filters as Sheet White pills with a paper-rule border, a 12px category swatch and a mono count.
- **State:** the pressed chip turns into a tab: category fill, top-only 12px radius, 52px tall, condensed uppercase label, sitting on the category rule. On desktop the rail turns vertical and the active chip becomes a left-hand tab on a right-side rule.

### Cards / Containers
- **Spec tile:** 4:5, 16px radius, category fill, container-query sized. Top row holds the mono REF and an optional pill tag; the spec number and unit fill the lower half; a 44px round add button sits bottom-right in the category accent pair and turns lime with an ink ring when the item is on the list. Out-of-stock tiles drop to 48% opacity at 40% saturation.
- **Double bezel:** a 6px translucent tray (26px) holding a core (20px) in Sheet White or Graphite; used for forms, login, the address grid and product media.
- **Admin row:** Sheet White card with a hairline and 16px radius on mobile; flattens into a bordered table with a sticky uppercase header from 1000px.

### Inputs / Fields
- **Style:** 52px tall, 14px radius, Sheet White fill, paper-rule border, 16px text. On the cover, the search is a Graphite pill with a lime 46px go button.
- **Focus:** border turns Ledger Green with a 3px green ring at 18% (lime border on the cover pill).
- **Error / Disabled:** error border and a 13px error line with icon. Option pills turn Pale Lime with a green border when checked; switches go green.

### Navigation
- **Mobile dock:** fixed pill, 62px, Graphite at 90% with a 12px backdrop blur and hairline, four icon-over-label items (11px labels) and a lime count badge. Hides on the hero, while typing, and under dialogs.
- **Desktop topbar:** the same translucent pill made sticky, holding wordmark, links (pill hover), open/closed status and a lime list button with an ink count well.

### Index Dividers (signature)
Full-width strips stacked on the cover, each in its category colour with an ear (label type, 12px top corners) offset 0/17/34/48/66% across the strip so all five names stay visible. The strip shows the product count, the lowest price at wdth 75, and a round go-disc that slides 3px on hover. The previous divider's colour shows behind each ear. Tapping one morphs it into the catalog's active tab through a 0.44s view transition.

### Tab Title (signature)
The section heading set as a tab: headline type in a coloured block with 14px top corners, sitting on a 4px rule in the same colour (ink, lime or green).

### Notepad (signature)
The quote list as a spiral notepad: Sheet White, 20px radius, a 20px coil row across the top and punched holes beneath it. Items are separated by green hairlines; a quantity stepper pill with 44px buttons; the total sits above a 2px ink rule in price type at 30px.

### WhatsApp Button and Floating Controls
A 56px lime circle with a filled ink WhatsApp mark and the cover-float shadow; a pill tooltip on desktop hover. Back-to-top is a 44px Graphite circle that fades in. Toasts are ink pills with a lime action.

### Editor Panel
Full-screen paper panel on mobile, a 560px right-side drawer with 24px left corners from 1000px. Header with close icon button and title; uppercase fieldset legends; a live spec-tile preview beside the fields; sticky footer with ghost Cancel and primary Save (disabled until a change).

## Do's and Don'ts

### Do:
- **Do** set every category surface from the category locals (fill, foreground, secondary foreground, accent pair) so a divider, tab, chip, tile and admin thumbnail for one category always match.
- **Do** make the product's measurement the tile image (Spec type on the category fill) when there is no real photo; real photos sit on Sheet White with a hairline.
- **Do** put every action in a pill, with the nested icon disc for primary and dark buttons.
- **Do** keep touch targets at 44px minimum and focus rings visible (lime on cover, green on paper).
- **Do** use the coil row and tab shapes wherever something is bound or opened; these are the world's own devices.
- **Do** honour prefers-reduced-motion, prefers-reduced-transparency and save-data (drop grain).

### Don't:
- **Don't** build a slider plus three category cards plus a grid; categories are dividers.
- **Don't** add glows, neon or gradients to lime on black.
- **Don't** set lime text on paper; use Ledger Green.
- **Don't** add scroll-linked or scroll-triggered motion; motion answers a tap.
- **Don't** add a second typeface; change Archivo's width instead. Monospace is for REF codes and counts only.
- **Don't** give in-flow cards or tiles a drop shadow.
