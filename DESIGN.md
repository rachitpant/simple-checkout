# Grove — Design Description

## Overall Aesthetic

Grove embodies a refined, editorial restaurant brand aesthetic — warm, minimal, and deeply human. The design uses generous whitespace, light-weight typography, and an earth-toned palette that evokes natural ingredients, warmth, and craftsmanship. Photography drives the experience: full-viewport hero images, sticky-scroll dish cards, and dark cinematic sections give the site an immersive, magazine-quality feel. Every element is intentional — nothing competes with the food.

## Color Palette

All tokens are defined in `app/assets/css/tailwind.css` under `@theme`.

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `primary` / `primary-700` | `#222222` | Dark charcoal — sidebar text, icon fills, arrow buttons. Grounded and authoritative. |
| `primary-50` to `primary-200` | `#F5F5F5` – `#D4D4D4` | Soft grays for borders, hover states, and subtle backgrounds. |
| `primary-800` | `#1A1A1A` | Hover state for black CTA buttons. |
| `accent` | `#EFEFEF` | Light warm gray — hero fallback background, product card backgrounds, section fills. |
| `accent-dark` | `#DADADA` | Slightly deeper gray for circular arrow buttons and input fields. |
| `secondary-50` | `#FDFCFB` | Near-white warm tint — Three Pillars section background. |
| `secondary-200` | `#F0E8DD` | Faint beige — large decorative pillar numbers (`01`, `02`, `03`). |
| `secondary-300` | `#E5D9CA` | Warm light beige dividers and text in Philosophy section. |
| `secondary-400` | `#DBAD84` | Warm honey/caramel — gradient text ("Crafted with Soul"), accent labels. Evokes natural warmth. |
| `secondary-500` | `#C49A6C` | Mid wood tone — secondary body text in dark Philosophy section. |
| `secondary-100` | `#F9F5F0` | Very light warm tint — CTA button hover state. |
| White | `#FFFFFF` | Nav background, card backgrounds, footer card, content areas. |
| Black | `#000000` | Primary CTA buttons ("Order Now", "Add"), body text, CTA section overlay. |

> **Admin UI only** — `secondary` (`#4CA2D5`), `secondary-light`, `secondary-dark`, and `btn-secondary` are blue aliases used exclusively in admin dashboard components. They are not part of the storefront palette.

## Typography

**Inter** (Google Fonts) is the sole typeface across the entire site. One font, all weights — creates unity and a modern, clean sensibility.

- **Display headings** (H1): 64–128px, `font-weight: 300–400`, tight negative letter-spacing (up to `-7.7px`). Light weight at large sizes creates an elegant, airy impression.
- **Section headings** (H2/H3): 40px, normal weight, tight tracking (`-0.8px`). Authoritative without being heavy.
- **Quote text**: 72px, `font-weight: 300`. Used in the Philosophy section for the brand's core statement.
- **Body text**: 16–18px, normal weight. Comfortable and readable.
- **Labels / eyebrows**: 12px, `font-medium`, `uppercase`, wide letter-spacing (`tracking-[0.25em]`). Used for section identifiers like "Our Story" and "The Experience".

## Page Layouts

### Homepage

Seven sections flow from light to dark and back, creating visual rhythm:

1. **Hero** — Full-viewport background image. Title and two pill CTA buttons ("Order Now" / "Our Story") anchored to the bottom-left over a gradient overlay.

2. **Grove Signatures** — White background. Mobile: full-screen sticky-scroll dish cards. Desktop: 3-column product card grid with square images on `accent` backgrounds, arrow circle buttons, and a "Explore the full menu" link with circular arrow.

3. **Philosophy ("Our Story")** — Dark `#111111` background. Large 72px light-weight quote, then a two-column body text split below a horizontal rule.

4. **About Section (Sticky Scrolling)** — 2-column grid. Left column (heading + description) is `sticky top-0 h-screen` on desktop, hidden on mobile. Right column contains full-height sticky-scroll background-image cards with white text overlay at the bottom.

5. **Crafted with Soul** — Dramatic section on `accent` background. 128px display heading with warm `gradient-text-warm` (honey-gold → black). Below it: a full-width oversized food photograph.

6. **Three Pillars ("What We Stand For")** — `secondary-50` background. Three columns divided by `secondary-200` borders. Each pillar has a large decorative number in `secondary-200`, a heading, and body copy.

7. **Experience CTA** — Dark cinematic background image with `bg-black/70` overlay. Large 68px light-weight white headline + white pill "Order Now" button.

### Features Page

Restaurant philosophy page: hero heading, then feature cards on gray backgrounds, then a quality promise section. Branded copy around Grove's no-shortcuts ethos.

### About Page

Two-column hero with text and rounded image. Grove milestone timeline with vertical line. Values section reuses about card images.

### Order Page

Functional product ordering page — maintains brand colors (black Add button, accent card backgrounds, primary-700 for icon fills). Focuses on usability without sacrificing brand feel.

## Component Patterns

- **Navigation**: Fixed white bar (72px), full-width with `px-4 md:px-16`. Logo (inline SVG "Grove" via `BrandLogo`) on the left, desktop nav links (`Order` / `Learn more` / `About`) centered, cart + auth + black "Order Now" pill on the right. Hamburger menu is mobile-only (`md:hidden`). Slide-out dark panel (`bg-primary-700`) from the right.
- **Product Cards**: `card-product` utility — `bg-accent rounded-2xl`, square image with scale hover, name/price row, circular `bg-accent-dark` arrow button.
- **CTA Buttons**: Pill-shaped (`rounded-full`), generous padding. Three main styles: black solid (primary actions), light gray `btn-primary` (hero), translucent glass `btn-secondary` (hero secondary).
- **Footer**: `footerImage` background (food photography) behind a white `rounded-2xl` card. Card contains logo, large tagline headline, two-column nav links, circular social icons, and copyright bar.
- **Section headings**: Eyebrow label in `text-secondary-500 uppercase tracking-[0.25em]` above the main heading.

## Visual Effects & Details

- **Sticky scrolling**: About section right column and mobile Signatures section — `sticky top-0 h-screen` on each card creates a stacking parallax as the user scrolls.
- **Gradient text**: "Crafted with Soul" uses `.gradient-text-warm` — `linear-gradient(90deg, #DBAD84, #000000)` with `background-clip: text`.
- **Scroll reveal**: `useScrollReveal()` composable drives `section-animate` elements from `opacity-0` to `opacity-100` with `translate-y` as they enter the viewport.
- **Hero entrance**: Page load triggers `heroLoaded` and `heroContentLoaded` flags for a staged `opacity + scale` entrance animation on the hero.
- **Rounded corners**: `rounded-2xl` (16px) on cards and images. `rounded-full` on all buttons and inputs.
- **Hover transitions**: Product images scale 1.05x. Buttons shift backgrounds over 300ms.
- **Letter spacing**: Headings use tight negative tracking up to `-7.7px`, giving a compact, premium newspaper feel.

## Responsive Design

- **Desktop** (768px+): Full multi-column layouts, sticky-scroll about section active, horizontal desktop nav links visible, hamburger hidden.
- **Mobile** (<768px): Single-column. About left text panel hidden. Signatures section switches to full-screen sticky-scroll cards (`md:hidden` block). Hero text reduces to `text-5xl`. Hamburger slide-out panel for navigation. Footer card stacks vertically.

## Mood & Personality

This template suits: **farm-to-table restaurants, artisan kitchens, food-focused hospitality brands, chef-driven concepts**. It conveys craft, warmth, authenticity, and a deep respect for ingredients and process. The design speaks to diners who value experience over transaction.

Keywords: farm-to-table, editorial, artisan, warm minimalist, cinematic, craft-driven, premium, approachable luxury.
