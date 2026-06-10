# Salt & Pine — Design Description

## Overall Aesthetic

Salt & Pine is a wood-fired restaurant template built on an editorial, asymmetric grid identity. The design takes cues from streetwear and skateboarding editorial layouts — high-contrast typography, images that refuse to sit straight, and a feed structure that feels curated rather than templated. The brand color is a fresh Pacific-Northwest green used for the hero panel, contrasted against stark white sections, deep black editorial panels, and vivid accent pops in red, gold, sky-blue, and orange. Every image in the public-facing homepage is tilted at a distinct angle and straightens on hover, giving the site a kinetic, tactile quality. The restaurant's identity — fire, forest, seasonal ingredients — is expressed through both content and form: organic, imperfect, intentional.

## Color Palette

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `sb-pale-green` | `#79c06b` | The signature brand color. Hero section background, primary button fill, and accent bars. Evokes Oregon forest and fresh produce. |
| `sb-green` | `#338022` | Deeper forest green for the logo pine tree, eyebrow label text, and secondary highlights. |
| `sb-red` | `#f23a0b` | Vivid ember red for the video play button, headline highlights on "Order Online" and "From the Fire", and hover/active states. |
| `sb-orange` | `#ff6123` | Warm orange for decorative graphic bars and dots in the hero panel. |
| `sb-gold` | `#f9ba00` | Golden yellow for headline highlights on desserts and Natural Wine, and decorative asterisk graphics. |
| `sb-light-yellow` | `#f4e372` | Softer butter yellow for smaller decorative asterisks and accent details. |
| `sb-sky-blue` | `#70c8fe` | Pacific sky blue for "The Foragers" headline highlight, bar/starters category accents, and the decorative wave in the hero panel. |
| `sb-blue` | `#0064d3` | Deeper blue for "The Foragers" heading text and accent lines. |
| `sb-purple` | `#33157f` | Deep violet used sparingly as the Natural Wine category color token. |
| `sb-neon-lime` | `#cffa26` | Neon lime reserved accent (admin sidebar, walk-ins bar text). |
| `sb-light-gray` | `#a4a4a4` | Muted gray for eyebrow labels, secondary metadata, and subdued UI text. |
| `sb-warm-gray` | `#f6f6f6` | Near-white warm gray for alternate section backgrounds and card surfaces. |

## Typography

### Inter (Headline Font — `.font-headline`)
The primary display typeface for all headings: hero title, section headings, feed card titles, category names, and editorial pull quotes. Inter at weight 700 provides clean authority. At large sizes (40–52px) it reads boldly; at smaller sizes (20–26px) it carries structure without overwhelming. System font — no external load needed.

### Roboto Mono (Label / UI Font — `.font-mono-ui`)
A monospace font applied to all eyebrow labels, metadata, CTA arrows, nav links, and button text. Uppercase with 0.1em letter-spacing. Used in `.sb-btn`, `.sb-btn-filled`, `.sb-tag`, and `.sb-arrow` utility classes. Loaded via Google Fonts.

### Arial Black / Helvetica Neue (Alternate Headline — `.font-headline-alt`)
Bold condensed sans used for specific high-impact moments. Always uppercase. System font.

## Page Layouts

### Homepage (index.vue)

Five major sections:

1. **Hero** — Split layout: left 55% is the brand green panel with eyebrow, "Where Fire Meets Forest" headline, body copy, and CTA. The green panel contains absolutely-positioned decorative graphics (orange diagonal bar, two yellow asterisks, sky-blue wavy arc, red triplet dashes, rotated red square, blue accent line, orange dot) plus an orange line-art order-bag illustration in the bottom-right corner, tilted 7°. Right 50% is a sticky YouTube video panel overlapping the green by 5%, with a red play button overlay. Both panels slide in from opposite sides on page load.

2. **Feed Grid** — 12-column asymmetric grid with five items:
   - *Inside the Kitchen* video card (4 cols) — image tilted -2.5°
   - *The Foragers* article (4 cols, col-start-5) — heading above image with `z-10` to prevent tilt overlap; image tilted +2.5°
   - *Order Online* tall panel (4 cols, col-start-9, row-span-2) — image tilted -1.5°, large red headline highlight overlay
   - *@saltandpine* Instagram square (3 cols, row 2) — image tilted +3°
   - *On The Menu Now* dish gallery (12 cols, full-width) — horizontal scroll row of up to 7 dishes at 280×280px, each tilted at a unique angle with vertical offset, magnifies on hover

3. **What We Cook** — Editorial category grid in two rows:
   - Row 1: From the Fire (4 cols, -2°), The Garden (3 cols, -2.5°), DESSERTS (5 cols, +2°) with large gold overlaid headline
   - Row 2: Natural Wine (7 cols, -1.5°) with gold overlaid headline, Starters (3 cols, +2.5°) with sky-blue overlay, The Bar (2 cols) as solid black panel
   - All images use the hover-straighten effect

4. **Featured Dish** — Full-width black editorial panel. Left: "THIS WEEK" label, "Wood-fired Lamb Chop" heading, description, CTA. Right: lamb chop image starts tilted -10° at 1.18× scale, straightens to 0° as the section enters the viewport (1.1s cubic-bezier). Subtle hover scale once straight.

5. **Dinner Service CTA** — Centered text section on white. "Wednesday Through Sunday" heading. Copy covers dine-in seatings and online pickup ordering.

### About Page (About.vue)

Five sections:

1. **Hero** — Split: left half is the brand green panel with "The Bones of This Place" headline and "View Gallery" button (opens R2-backed photo gallery modal). Right half is a full-height interior photo.
2. **Quote** — Centered chef pull quote with left green border accent, byline in Roboto Mono.
3. **Editorial Image Grid** — Narrow portrait photo (1/3 width) + wide landscape photo with caption (2/3 width, offset down).
4. **Timeline** — Warm gray background. Four milestones (2017, 2019, 2021, 2024) in a left-border timeline. Each slides in from the left on scroll with 150ms staggered delays.
5. **Come Eat With Us CTA** — Black background, white text, "Order Now" outlined button.

**Gallery Modal**: Full-screen overlay with R2 blob images, prev/next chevron navigation, caption bar, and count indicator.

### Order Page (Order.vue)

Functional menu page in Inter. Category filter pills, menu item cards with images, pickup time selector, cart interactions. Minimal decorative treatment.

## Component Patterns

### BrandLogo (`BrandLogo.vue`)
SVG wordmark at 192×64px. Left: pine tree silhouette from layered polygon shapes. Right: "SALT & PINE" in two lines. Color-prop driven (defaults to black). Fixed size — never shrinks on scroll.

### Navigation
Fixed top navbar (82px height). Left: 192×64 BrandLogo. Center: Roboto Mono links ("OUR STORY", "ORDER") at 11.6px uppercase. Right: "ORDER →" text link, cart icon with badge, Sign In / user dropdown. Acquires subtle shadow on scroll but maintains full logo size.

### Headline Highlights (`.headline-highlight-*`)
Inline colored backgrounds behind text — the signature editorial accent. 47% background-size, positioned at 14px from top, creating a thick color band that sits behind the text mid-line. Four variants: red, gold, sky-blue, pale-green.

### Tilted Image System (`.feed-img`)
CSS custom-property tilt system. Each container receives `style="--img-rotate: Xdeg"`. `.feed-img` applies `transform: rotate(var(--img-rotate))` with 0.4s ease. On hover, rotates to 0° and scales to 1.03×. All containers have `overflow-hidden` to clip rotated corners.

### Dish Gallery
Horizontal-scrolling strip of up to 7 dish images (280×280px). Pulls from live menu inventory if 3+ items have images; falls back to Unsplash food photos. Each card uses `--rotate` and `--offset-y` custom properties for compound tilt + vertical offset, with scale on hover. Scrollbar hidden.

### Buttons
- `.sb-btn`: Roboto Mono, 13px, uppercase, outlined black. Inverts on hover.
- `.sb-btn-filled`: Same but starts filled.
- `.sb-arrow`: Roboto Mono text with `→` appended via `::after`.

## Visual Effects & Details

- **Tilt-and-hover-straighten** — Every editorial image starts at a unique rotation and returns to 0° on hover with smooth ease. Creates energy at rest that becomes ordered on interaction.
- **Scroll-triggered reveals** — All `.feed-item` elements start `opacity-0 translate-y-8`. IntersectionObserver (threshold 0.08) triggers entry. Staggered with `delay-100` through `delay-400`.
- **Lamb chop scroll animation** — Featured dish image starts at -10° + 1.18× scale, transitions to 0° + 1× over 1.1s cubic-bezier as section enters viewport.
- **Hero decorative graphics** — Eight absolutely-positioned elements in the green hero panel plus the order-bag illustration. All `hidden lg:block` — desktop only.
- **Sticky hero video** — Right-side video panel is `sticky top-[65px]` on desktop. Acquires `shadow-2xl` when sticky. Driven by sentinel element + IntersectionObserver.
- **Hero load animation** — Both hero panels slide in from opposite sides on mount; video panel delayed 200ms.
- **Timeline slide-in** — About page timeline items slide in from `-translate-x-8` with 150ms per-item stagger.

## Responsive Design

- **Desktop (lg, 1024px+)**: Full 12-column asymmetric feed grid. Split hero with sticky video. Decorative hero graphics visible. Center nav links visible.
- **Mobile (< lg)**: Feed grid collapses to single column. Hero stacks vertically (green above, video below — no longer sticky). Decorative hero graphics hidden. Nav center links hidden. Dish gallery remains horizontal scroll. Tilt effects remain active.

## Mood & Personality

**Alive. Seasonal. Editorial. Wood-fired. Pacific Northwest.**

Built for independent restaurants with strong visual identity that want their website to feel like a magazine spread. The tilted images, asymmetric grids, and colored text highlights communicate craft and intention. The green-on-black-on-white palette is grounded in the Pacific Northwest — forest, fire, winter rain — without being precious about it. Roboto Mono labels give professional, print-publication restraint to what could otherwise feel chaotic.

Best suited for: wood-fired and seasonal restaurants, farm-to-table dining, chef-driven independents, wine bars and natural wine programs, Pacific Northwest restaurant aesthetics, and any food business that wants to feel like an editorial brand rather than a delivery platform.
