# The Grandline Luxoria Resort — Design Description

**Cloned from:** https://graandline.webflow.io

## Overall Aesthetic

This template embodies the quiet grandeur of a world-class coastal resort. The design is deeply sophisticated, warm, and editorial — blending rich burgundy tones with soft golden accents against a canvas of warm cream. Every section breathes with generous whitespace, unhurried typography, and cinematic full-bleed photography that transports the viewer to sun-drenched terraces and moonlit oceanfront dining. The overall feeling is one of understated opulence: never flashy, always refined, with a reverence for craft, nature, and the art of slow living.

## Color Palette

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `primary-800` | `#842233` | **Deep Burgundy** — The signature brand color. Used for section headings, logo accents, and hover states. Evokes aged wine, leather-bound journals, and the warmth of a candlelit dining room. |
| `primary-900` | `#6e1f2f` | **Darkened Burgundy** — A deeper shadow used for contrast against the primary, lending gravitas to footer backgrounds and dark overlays. |
| `primary-400` | `#eb7491` | **Rose Blush** — A softer, more youthful interpretation of the primary palette, used sparingly for light accent moments. |
| `gold` | `#ffd287` | **Warm Gold** — The call-to-action color. Buttons, badges, and interactive elements glow with this honeyed, inviting gold. It feels like afternoon sunlight streaming through sheer curtains. |
| `gold-dark` | `#dab578` | **Antique Gold** — A muted, sophisticated gold for hover states and secondary accents. Feels like brushed brass hardware on mahogany doors. |
| `accent` | `#f8f2ed` | **Warm Cream** — The primary background color throughout. A soft, powdery warmth that feels like fine linen or Italian marble, never sterile, never cold. |
| `accent-light` | `#faeddd` | **Parchment** — Used for hero text and light-on-dark contexts. Warmer than pure white, it carries the hue of handmade paper or vanilla cream. |
| `accent-dark` | `#e9e0d2` | **Sandstone** — A slightly deeper cream for subtle section differentiation and card backgrounds, adding dimension without disrupting the tonal harmony. |
| `body` | `#5b6160` | **Muted Sage** — The body text color. A warm grey-green that is legible without harshness, evoking weathered stone and coastal foliage. |
| `heading` | `#28292a` | **Near Black** — Used for high-contrast heading moments. Deep and authoritative without the coldness of pure black. |

## Typography

### Fraunces (Display / Headings)
**Fraunces** is an old-style serif with a distinctly literary, editorial personality. Its delicate serifs and optical sizing give headings a feeling of hand-set type from a luxury magazine. Used in uppercase with tight letter-spacing (`-1.5px` to `-2px`), it creates section titles that feel engraved rather than printed. Weights 400 (regular) and 700 (bold) are used. The optical size range (9–144) ensures crisp rendering at every scale from small labels to massive hero headlines.

### Archivo (Body / UI)
**Archivo** is a geometric grotesque sans-serif that brings clean modernity to balance Fraunces' warmth. Its even stroke width and generous x-height ensure excellent readability at body text sizes. Weights 400 through 700 are used. It appears in body paragraphs, navigation links, button labels, and UI elements — providing a contemporary, professional counterpoint to the display serif.

### Typographic Hierarchy
- **Hero titles**: Fraunces, uppercase, 5xl–7xl (48–72px), tight tracking (-2px), line-height 1.15
- **Section headings**: Fraunces, uppercase, 3xl–5xl (30–48px), tracking -1.5px, burgundy color
- **Card headings**: Fraunces, uppercase, xl–2xl (20–24px), wide tracking
- **Body text**: Archivo, regular 400, base–lg (16–18px), relaxed line-height (1.6)
- **Labels / metadata**: Archivo, uppercase, xs–sm (12–14px), wide letter-spacing

## Page Layouts

### Homepage (`index.vue`)
The homepage opens with a breathtaking **full-screen hero** featuring a cinematic resort photograph, overlaid with a dark gradient that deepens from top to bottom. The hero text — brand name, tagline, and a featured room card — cascades in with staggered entrance animations. A decorative SVG wave line separates the hero from the warm cream body.

Below the fold, an **elegance section** pairs a large photograph with descriptive text and a "Learn more" CTA. A **Discover Our Rooms** carousel section follows, featuring large room photographs with overlay text, star ratings, and spec rows (size, view, bed, price). The rooms slide horizontally on desktop and stack on mobile.

The page continues with a **details section** ("Because Every Detail Matters") featuring four feature cards flanking a center image, then an **experience slider** showcasing resort moments with dot indicators and tab labels. An **accommodations grid** presents 5 room types in a premier + 4-card layout. **Stats counters** (98% satisfaction, 15+ years) sit beside a large photograph.

**Signature experience tabs** present four categories with expandable descriptions and corresponding images. A **testimonial section** features a guest quote with star ratings, avatar, and a paired photograph. A **gallery grid** offers three images in equal columns. The page closes with **blog cards** in a 3-column grid, each with date, title, and excerpt.

All homepage sections feature **decorative circle/line backgrounds** — vertical border lines, circle outlines with crosshair markers — creating a subtle architectural framework throughout the page.

### About (`About.vue`)
The About page opens with a **full-height hero** — centered text overlaying a dramatic resort photograph, with a decorative SVG line beneath. The **Welcome section** uses a 2-column grid: heading on the left, descriptive paragraph + "Order now" CTA on the right. Below, four **feature cards** (94px icons for elegance, hospitality, dining, wellness) sit in a 4-column row. Decorative elements include a 715px circle outline, vertical border lines, and corner crosshair circles.

Two **content sections** alternate: "A Culinary Symphony of Flavors" pairs text with three vertical image panels, then "Renew, Restore & Reconnect" mirrors the layout with images on the left. Both sections feature **decorative circle/line backgrounds** — three vertical lines with 632px circle outlines — matching the homepage's visual language. A **testimonial section** features centered quote with star ratings, author, and location, flanked by decorative vertical lines. The page ends with **blog cards** in a 3-column grid with a 300px crosshair circle accent.

All sections use `max-w-[1320px]` containers with `px-[30px]` padding and `py-[120px]` vertical spacing. Section headings are sized at `text-[68px]` matching the homepage.

### Order (`Order.vue`)
The page opens directly with the **"Reserve Your Experience"** heading and product grid — no hero or contact sections. Extra top padding (`pt-36`) accounts for the fixed navbar. The **order form section** maintains all e-commerce functionality (product grid, cart, subscription options) while adopting the resort's visual language — gold CTAs, cream backgrounds, burgundy accents. A **Reservation Information** box at the bottom provides booking details.

## Component Patterns

### Navigation
The header features the **BrandLogo** component (SVG logo linked to home) on the left, with navigation links centered/right: "About" and "Order now". The "Order now" link is styled as a gold CTA button with an arrow icon. The mobile menu uses a slide-out drawer with the same warm cream background. A cart icon and "Sign In" button sit in the top-right corner. The navbar has a scroll-triggered background transition — transparent at top, cream with shadow when scrolled.

### Section Labels
All section headings use Fraunces in uppercase with tight negative letter-spacing, creating a distinctive editorial feel. Headings are colored in deep burgundy (`#842233`), and many are paired with a lighter body-text subtitle below.

### Feature Cards
Cards sit on semi-transparent white backgrounds (`bg-white/60`) with backdrop blur, creating a frosted-glass effect against the cream body. Each card centers an SVG icon, a Fraunces heading, and Archivo body text.

### CTA Buttons
Primary buttons use the warm gold background (`#ffd287`) with burgundy text. On hover, they darken to antique gold (`#dab578`). Secondary/outline buttons use transparent backgrounds with burgundy borders, inverting to burgundy-filled on hover. All buttons are rectangular (no border-radius), reinforcing the refined, architectural design language.

### Room Cards
Large photographic containers (400–500px) with layered dark gradient overlays (from-black/80 via-black/40 to-black/20). Content is bottom-aligned with star ratings, display-type room name, description, and a horizontal specs row with SVG icons. The entire card is a link with a subtle zoom-on-hover effect on the background image.

### Testimonial
A full-width photographic backdrop with a dark overlay. Content is centered: 5 gold star icons, an italic Fraunces quote in white, and the author's name in gold with location beneath. The overall effect is cinematic and immersive.

### Footer
The footer uses a dark background with cream text. It includes the brand logo, quick links columns, contact information (address, phone, email), and a newsletter form. Social media icons sit at the bottom.

## Visual Effects & Details

- **No border-radius**: Buttons, cards, and image containers use sharp rectangular edges, reinforcing the architectural, gallery-like aesthetic
- **Gradient overlays**: Hero sections and room cards use multi-stop gradients (`from-black/60 via-black/30 to-black/40`) for sophisticated photo darkening that preserves image detail in the center
- **Hover zoom**: Image containers use `transition-transform duration-700 group-hover:scale-105` for a slow, luxurious parallax-like zoom effect
- **Decorative SVG wave**: A cream-colored wave SVG sits at the bottom of hero sections, creating a soft organic transition between the hero and the body content
- **Backdrop blur**: Feature cards use `backdrop-blur-sm` with semi-transparent white backgrounds for a modern frosted-glass effect
- **Staggered animations**: Hero content enters with cascading delays (200ms, 400ms, 600ms) creating an elegant reveal sequence. Grid items use 150ms stagger between each card.
- **Element-level animations**: Individual elements within sections animate independently with staggered delays via `elementClass()` and `elementDelay()` from the `useScrollReveal` composable, creating cascading reveals (headings → images → text → buttons)
- **Scroll-triggered reveals**: Below-fold sections use IntersectionObserver-based animations with `translate-y-8` → `translate-y-0` transitions, creating a gentle upward drift as content enters the viewport. The system handles both SSR hydration and client-side navigation without flash or jerk
- **Decorative borders**: Sections feature absolute-positioned CSS elements — vertical lines (`border-l`), large circle outlines (632–715px), and corner crosshair markers — creating an architectural blueprint-like framework
- **Gold star ratings**: 5 small inline SVG stars in warm gold precede room names, adding a hospitality-industry visual cue
- **Tight letter-spacing**: Display headings use `-1.5px` to `-2px` letter-spacing, creating a compressed, editorial title treatment

## Responsive Design

The template is fully responsive across three primary breakpoints:

- **Mobile (< 768px)**: Single-column layouts. Hero text scales down to `text-5xl`. Navigation collapses to a hamburger menu. Room cards reduce to 400px height. Feature cards stack vertically. Image panel grids become single-column. Gallery uses single-column with maintained aspect ratios.

- **Tablet (768px–1024px)**: Two-column grids for content sections. Feature cards go to 2-column. Room cards maintain their full-width photographic treatment. Navigation remains visible but compact.

- **Desktop (1024px+)**: Full 4-column feature grids, 3-column gallery grids, side-by-side text+image layouts with generous `gap-20` spacing. Maximum content width is `max-w-7xl` (1280px) with `px-8` horizontal padding. Hero text reaches `text-7xl` (72px) for maximum impact.

Section padding scales from `py-16` on mobile to `py-24` on desktop, maintaining breathing room at every size.

## Mood & Personality

**Best suited for**: Luxury hospitality, boutique hotels, high-end resorts, wellness retreats, fine dining establishments, spa brands, destination wedding venues, premium travel experiences.

**Keywords**: Sophisticated, warm, editorial, cinematic, refined, opulent, serene, timeless, artisanal, curated, intimate, coastal, Mediterranean, golden-hour, understated luxury, quiet grandeur.

The template speaks to guests who value experience over excess — those drawn to the feeling of linen against skin, the scent of sea salt at dusk, and the sound of wine being poured in a candlelit courtyard. It is luxury defined not by logos, but by the quality of light, the weight of silence, and the thoughtfulness in every detail.
