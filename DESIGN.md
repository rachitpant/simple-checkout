# Zeal — Design Description

## Overall Aesthetic

Zeal is a bold, fire-forward restaurant template built for high-energy food brands. The palette pairs vivid flame orange with near-black and cool light gray — raw, industrial, and punchy. Display headings are set in **Bebas Neue** at very large sizes with tight leading, giving the site a sports-editorial or craft-beer-label energy. The layout is confident and structured: two-column heroes, dark marquee sections, and tight 4-column grids. Nothing is delicate; everything communicates heat, craft, and urgency.

## Color Palette

All tokens are defined in `app/assets/css/tailwind.css` under `@theme`.

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `primary` / `zeal-orange` | `#e5781b` | Vivid flame orange — CTAs, price highlights, icon fills, accent text, the orange CTA section. The dominant brand color; evokes fire, energy, and appetite. |
| `primary-light` | `#f09040` | Lighter orange — hover states on primary buttons. |
| `primary-dark` | `#c46210` | Deep amber-orange — pressed/active states. |
| `secondary` / `zeal-dark` | `#1b1b1b` | Near-black — dark marquee sections, body text on light backgrounds. Grounded and serious. |
| `secondary-light` | `#3d3d3d` / `zeal-text` | Dark charcoal — body copy. |
| `accent` / `zeal-gray` | `#ebedee` | Cool light gray — page background, card fills, section alternation. Keeps the orange from being overwhelming. |
| `accent-light` | `#f5f6f7` | Near-white — lighter card backgrounds. |
| `zeal-muted` | `#757575` | Mid gray — secondary labels, dish descriptions. |
| `zeal-border` | `#929292` | Border and divider color. |
| White | `#ffffff` | Typography on dark sections; white card sections alternating with gray. |

## Typography

Two typefaces work in hierarchy:

- **Bebas Neue** (Google Fonts) — used exclusively for display headings (`display-heading` utility). All-caps, condensed, extremely large (48–96px). The visual voice of the brand. Gives even short words like "FIRE" immediate visual impact.
- **Poppins** (Google Fonts, weights 300–700) — all body text, labels, prices, navigation, and CTAs. Base size 14px, `letter-spacing: 0.6px`, `line-height: 1.8`. Contrasts the display font by being soft and approachable.

- **Eyebrow labels (`section-label`)**: Small Poppins, `uppercase`, `tracking-wider`, in `text-primary` orange. Used consistently before every section heading.
- **Section headings (`section-heading`)**: Bebas Neue, 40–48px, `text-zeal-dark`. All caps.
- **Feature headings (`feature-heading`)**: Poppins semibold, ~14–16px. Card titles and pillar headings.

## Page Layouts

### Homepage

Seven sections alternating between cool gray, white, near-black, and orange:

1. **Hero** — `bg-accent` (gray) two-column grid. Left: eyebrow label, massive 96px Bebas Neue headline ("FIRE & FLAVOUR"), subtitle, two pill CTAs ("View the Menu" / "Our Story"). Right: hero food image in a `border-2 border-primary` rounded-3xl container. Entrance animation: text slides up, image slides in from right.

2. **Menu Categories** — `bg-white`. Centered heading, then 4-column grid of category cards with square `bg-accent` image containers. Categories: Starters, Mains, Bowls & Sides, Drinks. Hover: image scales 1.05x, text goes orange.

3. **Today's Board (dark section)** — `bg-zeal-dark` (near-black). Two-column: left text in white with orange eyebrow "Today's Board", Bebas Neue "CHEF'S SPECIALS" heading, daily special bullet list with orange dots, orange CTA button. Right: food photograph in `rounded-2xl`.

4. **Customer Favourites** — `bg-white`. 4-column grid of featured dishes with square food images on `accent` backgrounds. Dish name + subtitle below. "Full Menu →" link in orange on desktop.

5. **The Ember Board (Signature Dish)** — `bg-accent`. Two-column with image left, text right. Three feature bullet points with Lucide icons (Flame, Leaf, Clock) in orange. Orange CTA "Order the Board".

6. **Why Ember (Three Pillars)** — `bg-white`. Three `bg-accent rounded-2xl` cards in a row. Each: circular orange icon background, pillar title in Bebas Neue, body in `zeal-text`. Topics: Wood-Fire Only, Local Farms Daily, Made to Order.

7. **CTA Section** — Full-width `bg-primary` (orange). Large Bebas Neue "READY TO EAT WELL?" in white. White pill button "Order for Pickup" on dark text. Maximum energy, maximum conversion intent.

### Order Page

Product grid maintaining brand colors — square food images on `accent` cards, orange prices, orange "Add" buttons. Category filter tabs.

### About Page

Restaurant story, sourcing philosophy, team photography. Warm editorial copy with Bebas Neue section headings.

## Component Patterns

- **Navigation**: Fixed top bar. Logo + restaurant name left-aligned. Nav links center or right. Cart icon + orange pill CTA "Order Now". Mobile: hamburger to slide-out panel.
- **Primary CTA buttons (`btn-primary`)**: `bg-primary text-white rounded-full`. Orange with white text — high contrast, immediately visible.
- **Secondary CTA buttons (`btn-secondary`)**: Border or muted style. Used for "Our Story" type secondary actions.
- **Feature icon circles**: `w-16 h-16 bg-primary/10 rounded-full` — translucent orange circle with orange icon inside. Consistent across pillar sections.
- **Bordered hero image**: `border-2 border-primary rounded-3xl` — the orange border on the hero photo is a distinctive Zeal detail.
- **Section label**: `text-primary font-medium text-sm uppercase tracking-wider` — orange eyebrow text before every major heading.

## Visual Effects & Details

- **Scroll reveal**: `useScrollReveal()` composable drives `section-animate` elements from `opacity-0 translate-y-8` to visible as they enter the viewport. Each section (data-section) triggers independently; card grids use `transitionDelay` per card for staggered entrance.
- **Hero entrance animation**: `heroLoaded`/`heroContentLoaded` flags on mount; text slides up, image slides from right simultaneously.
- **Image scale on hover**: `group-hover:scale-105` on category and dish card images.
- **Section alternation rhythm**: accent gray → white → near-black → white → accent gray → white → orange. Creates strong visual pulse through the scroll.
- **Tight Bebas Neue leading**: `leading-[0.9]` on the 96px hero headline makes "FIRE / & FLAVOUR" feel like a poster, not a webpage.
- **Orange dot bullets**: `w-2 h-2 rounded-full bg-primary` used for the daily specials list — small detail that reinforces brand color consistency.

## Responsive Design

- **Desktop** (768px+): Two-column hero, 4-column product grids, horizontal nav.
- **Mobile** (<768px): Single-column hero (image below text). 2-column category and dish grids. Hero headline reduces to `text-5xl`. Hamburger nav.

## Mood & Personality

This template suits: **wood-fire restaurants, grill houses, farm-to-table kitchens, craft burger or pizza brands, high-energy neighbourhood eateries**. The bold orange + Bebas Neue combination projects confidence and craft. It's direct: no decorative frills, no soft pastels — just food, fire, and flavour.

Keywords: wood-fire, bold orange, Bebas Neue, industrial, farm-to-table, high-energy, flame, grill, confident, direct, no-nonsense, craft kitchen.
