# Ember & Grain — Design Description

## Overall Aesthetic

Ember & Grain radiates warm, honest confidence — a neighbourhood restaurant identity that balances the ruggedness of wood-fired cooking with the refinement of a carefully considered dining experience. The design feels editorial and grounded, with generous whitespace, oversized serif-italic headlines that evoke handwritten warmth, and a restrained palette anchored by warm parchment cream and deep charcoal. It is neither minimal nor maximalist — it is assured, clean, and quietly premium, with pops of electric lime green for CTAs and deep royal blue for high-contrast sections that add drama and structure.

## Brand Identity

**Restaurant**: Ember & Grain  
**Concept**: Wood-fired cooking, seasonal menus, locally sourced ingredients  
**Founded**: 2018 by two chefs who left fine dining to bring honest food to everyday tables  
**Tagline**: *Cooked with fire. Grown with care.*  
**Voice**: Direct, warm, slightly irreverent — like a great cook who doesn't need to prove anything

## Color Palette

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `primary-50` | `#f4f3ea` | Warm parchment cream — the foundational surface color, soft and inviting like fresh bread |
| `primary-100` | `#eae9de` | Slightly deeper cream — footer backgrounds, dim surfaces, the warm haze of a lit dining room |
| `primary-200` | `#d5d3bd` | Sandy olive border — subtle dividers that feel organic, not clinical |
| `primary-300` | `#b0ad8e` | Muted sage — section label borders, understated elegance |
| `primary-400` | `#7a7860` | Warm stone — muted text, quiet and dignified |
| `primary-500` | `#4a4838` | Rich olive — body text, warm and legible without harshness |
| `primary-600` | `#365001` | Deep forest green — accent dark, grounding the lime CTA |
| `primary-800` | `#1a1a17` | Near-black charcoal — heading text, navigation, the colour of hardwood embers |
| `secondary` | `#0d1991` | Royal deep blue — activities section, blue containers, bold visual punctuation |
| `accent` | `#d1f44b` | Electric lime green — CTA buttons, the energy of something fresh just off the flame |
| `accent-dark` | `#365001` | Forest green — CTA text on lime, natural high-contrast pair |
| `surface` | `#f4f3ea` | Warm cream body background — cozy, warm, like the room smells of something good |
| `danger` | `#ef4444` | Alert red — sold out, error states |
| `success` | `#22c55e` | Fresh green — confirmations |

> **Admin-only note**: The blue shades (`--color-primary` alias: `#1a1a17`, and admin UI blues from Tailwind defaults) are used only in the dashboard. They are not part of the storefront visual identity.

## Typography

**Display / Script Headings** — Georgia serif italic serves as the decorative "script" font for hero titles ("Ember & Grain") and CTA banners ("Come Hungry."). It brings warmth and handwritten personality that contrasts beautifully with the geometric sans-serif headings.

**Headings** — Inter Tight at weight 500, with tight negative letter-spacing applied per-element via Tailwind utility classes (`tracking-[-2px]`, `tracking-[-4px]`). No global negative letter-spacing is applied — each storefront heading sets its own tracking explicitly, so admin pages are unaffected. Sizes range from 44px for section titles to 112px for the hero.

**Body** — Inter Tight at weight 400, clean and highly legible. The warm olive color (`#4a4838`) keeps body text approachable and comfortable against the cream background.

**Section Labels** — Uppercase, 12px, 500 weight with 0.1em letter-spacing, displayed inside pill-shaped bordered capsules. Consistent editorial detail across every section.

## Page Layouts

### Homepage

The homepage opens with a **sticky hero** that pins in place as the user scrolls — the gallery and all subsequent sections are wrapped in a `z-10 bg-[#f4f3ea]` container that slides upward over the fixed hero. The hero features the script-font restaurant name above a large Generalsans heading, with two CTAs (lime "View Menu", cream "Our Story"). As content scrolls over it, the hero recedes under the layered content.

Below the hero, a 4-column photo gallery with labeled overlay badges establishes visual texture (Daily Bowls, House Plates, Wood-Fired, Our Space). "Who We Are" uses flowing large-format text about the kitchen philosophy. "Why Guests Keep Coming Back" pairs a wide kitchen photo (captioned "Joseph Han / HEAD CHEF") with a 2-column feature grid (lime icon circles, charcoal titles). A dramatic deep blue section showcases four menu categories — Small Plates & Starters, Wood-Fired Mains, Grain Bowls & Salads, Sweet Finishes — as cards with food photography. This section uses a margin-expand animation (rounded corners snap to full-width on scroll entry) and a desktop sticky-scroll layout where the title pins while two columns of cards scroll into view. An accordion "How to Order" section (5 steps: find us, create account, browse, schedule, enjoy) sits next to a sticky tall kitchen image. A single-focus "Order Online" section reinforces the direct pickup CTA. A 3-card testimonial carousel with previous/next navigation closes before the full-width CTA banner over a restaurant interior photo.

### Menu (Features)

Opens with a split hero — left-aligned "OUR MENU" pill label and large heading, right-aligned descriptive text with a CTA. The "Our Kitchen" section pairs a text column (featuring Joseph Han, Head Chef & Co-Founder) with a tall portrait image. The activities/menu section uses the blue-background container with bordered cards for each menu section (Starters, Wood-Fired Mains, Grain Bowls, Desserts), each listing feature pills (e.g., "Free-Range Chicken", "Ancient Grain Base"). The "Our Approach" section uses numbered items 01–05 (Ingredient First, Fire as a Flavour, Simple Done Exceptionally, Waste Nothing, Feedback Is How We Grow). An FAQ section uses a 2-column grid of collapsible accordion cards (dietary requirements, pickup ordering, freshness, customisation, catering, seasonal menu). Standard CTA banner closes the page.

### About (Our Story)

Begins with "ABOUT US" label, "Where Every Dish Tells a Story" heading, a CTA button, and a wide cinematic banner image (21:9). The "Our Story" section displays flowing large text (founding story: 2018, two chefs, borrowed kitchen). A horizontal gallery strip shows labeled photo cards. Stats section: 4 bordered cards — 6+ years, 40K+ dishes served, 97% happy guests, 18 local suppliers. Blue "Culture" section (same rounded blue container) shows a kitchen image alongside 5 culture cards (Food Is Personal, No Shortcuts Ever, The Team Makes the Kitchen, Joy Is the Point, Always Getting Better). "The Promise" section offers a 3-column grid of 5 benefit cards (Fresh Every Day, Quality That Compounds, Food That Feels Like Home, Respects Your Time, Menu That Keeps Moving). Team section: 8 portrait cards in a 4-column grid (Joseph Han, Sara Delacroix, Marcus Webb, Priya Arora, Daniel Novak, Sophie Chen, James Okafor, Anika Roth). Standard CTA banner closes.

### Store (Order)

The existing order/menu page. "ORDER ONLINE" section on the homepage and nav "Menu" link both route here. Product cards use white backgrounds, rounded corners (24px), warm olive borders, and lime green "Add" buttons.

## Component Patterns

**Navigation** — Sticky top bar with logo left (Ember & Grain flame mark + wordmark), centered nav links (Menu, Our Story, Learn More — active state: deep blue pill with cream text), right-side cart button + lime "Order Now" CTA.

**BrandLogo** — Inline SVG component. Flame teardrop icon (filled near-black, semi-transparent white inner highlight) + "Ember & Grain" wordmark in Inter Tight. Sized via `width`/`height` props (default 38×24). Used in nav and both dashboard sidebar instances.

**Section Labels** — Pill-shaped capsules with 1px sage border, uppercase text, 0.1em letter-spacing. Every section opens with one.

**CTA Buttons** — Pill-shaped (border-radius: 9999px), lime green background with forest-green text, ArrowRight icon. Hover: brightness boost. Active: scale down.

**Feature Cards** — Warm olive border, 20px radius, lime-tinted icon circles, concise titles and descriptions.

**Blue Section** — Deep royal blue (`#0d1991`) background with 24px rounded corners, used for the menu categories section and the culture/activities sections on inner pages. Margin-expand animation on scroll entry: starts with `left-4 right-4 rounded-[24px]`, snaps to `left-0 right-0 rounded-none` via IntersectionObserver. Decorative diagonal lines overlay at low opacity.

**Sticky Scroll Cards (Desktop)** — Inside the blue section on the homepage: a centered heading pins sticky while two offset columns of menu category cards scroll left and right, creating a parallax depth effect.

**Testimonials** — Cream cards with large quotation marks in lime, italic-style quotes, author name and role. Navigated with previous/next circular border buttons.

**Footer** — Warm cream background (`#eae9de`), Ember & Grain logo, tagline ("We source local, cook seasonal, and serve every plate like it matters."), link columns (Main Pages: Home / Menu / Our Story / Learn More; Social Media: Instagram / Twitter / Facebook), copyright line.

## Visual Effects & Scroll Behaviour

- **Sticky hero + content overlay**: The homepage hero (`sticky top-0 z-0 min-h-screen`) pins in place on first scroll. The content wrapper (`relative z-10 bg-[#f4f3ea]`) slides over it, progressively covering the hero as the user scrolls — the same layering principle as the blue activities section further down.
- **Blue section margin-expand**: On scroll entry, the deep blue section animates from a padded rounded card to full-width. Driven by IntersectionObserver with a CSS transition on `left`/`right`/`border-radius`.
- **Sticky scroll (activities / desktop)**: The section title pins with `sticky top-16` while card columns scroll, creating depth. Mobile/tablet falls back to a standard grid.
- **Scroll reveal**: IntersectionObserver-driven reveals — sections fade up on entry with 700ms ease-out. Hero fades in with a subtle scale on first load.
- **Rounded corners**: 24px for major containers, 20px for feature cards, 16px for FAQ items, 9999px for buttons and badges.
- **Hover transitions**: Cards lift with deepened shadow, images scale 105%, buttons brighten or gain gap.
- **Background overlays**: CTA banners use a 60–70% dark overlay over background images.

## Responsive Design

- **Desktop (1272px max-width)**: Full multi-column layouts — split heroes, 4-column galleries, 3-column grids, sticky-scroll card pairs, centred navigation
- **Tablet (768px+)**: Grids reduce to 2 columns, hero sections stack, blue section cards stack in standard grid
- **Mobile (< 768px)**: Single column, hamburger menu, gallery 2-column, stats 2-column, team 2-column

## Mood & Personality

**Keywords**: Warm, Earthy, Honest, Editorial, Confident, Approachable, Seasonal, Craft-forward, Neighbourhood, Unpretentious, Modern

This template is best suited for restaurants, cafés, food-led hospitality brands, or any business where ingredient quality and honest craft are core to the identity. The warm cream palette feels like a well-lit dining room, the lime green pops create urgency without aggression, and the deep blue sections add prestige without coldness. It works especially well for brands that want to tell a kitchen story — provenance, process, people — alongside their ordering experience.
