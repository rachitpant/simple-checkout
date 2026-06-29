# Bakzy — Design Description

## Overall Aesthetic

Bakzy captures the warmth and delight of a neighbourhood artisan bakery. The design leads with deep maroon and warm linen — earthy, inviting tones that evoke the inside of a French pâtisserie. Whimsical floating food illustrations (cookie, donut, croissant) break up whitespace in the hero, while circular-cropped product photography grounds the grid sections in real, tactile food. Poppins brings a soft, rounded geometry to all text — approachable without being childish. The overall mood is: handcrafted comfort, family-run warmth, and daily fresh-baked joy.

## Color Palette

All tokens are defined in `app/assets/css/tailwind.css` under `@theme`.

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `primary` | `#4c2e2d` | Deep maroon — navbar background, primary CTA buttons, section accents. Rich and warm; anchors the brand. |
| `primary-light` | `#7a5554` | Lighter maroon — hover states, secondary text on dark surfaces. |
| `primary-dark` | `#2e1b1a` | Near-black maroon — active/pressed states, footer backgrounds. |
| `secondary` | `#d59b4a` | Warm gold — accent text, price tags, highlights, icon fills. Evokes baked-golden crust. |
| `secondary-light` | `#e0b574` | Soft gold — hover states on gold elements. |
| `secondary-superlight` | `#f5e9d0` | Pale cream-gold — subtle section backgrounds, card tints. |
| `secondary-dark` | `#b07e33` | Deep amber — pressed states on gold buttons. |
| `accent` | `#e7e1d5` | Warm linen — global page background, the "natural paper" of the site. |
| `accent-light` | `#f0ece3` | Near-white warm — card backgrounds, input fields. |
| `accent-dark` | `#d4cdc0` | Muted warm gray — borders, dividers, subtle card shadows. |
| White | `#ffffff` | Typography on dark maroon sections, modal backgrounds. |
| Body text | `#333333` | Default prose; dark charcoal rather than pure black for warmth. |

## Typography

**Poppins** (Google Fonts) is the sole typeface. Its geometric, rounded letterforms reinforce the bakery's friendly, handcrafted personality.

- **Display / H1**: Large sizes (48–72px on desktop), `font-semibold` or `font-bold`. Used for hero taglines ("Freshly Baked Magic") and section titles.
- **Section headings (H2/H3)**: 28–36px, `font-semibold`. Paired with gold (`secondary`) eyebrow labels above them.
- **Body text**: 16px, `font-normal`. Warm charcoal `#333333`. Comfortable and legible.
- **Price / accent labels**: `font-semibold text-secondary` — gold-coloured to draw attention without shouting.
- **Eyebrow labels**: 11–12px, `uppercase`, `tracking-wider`. Used as category identifiers and section markers.

## Page Layouts

### Homepage

Six sections that alternate between linen, maroon, and near-white backgrounds:

1. **Hero** — Full-viewport linen (`accent`) background. Headline "Freshly Baked Magic" in large bold Poppins. Two pill CTAs ("Order Now" + "Our Story"). Floating decorative food illustrations (cookie, donut, croissant SVGs) scattered in the background to create depth and whimsy.

2. **Menu Categories** — Six category pills or cards (Freshly Baked, Daily Delights, Sweet Indulgence, Seasonal Favorites, Coffee Companions, Celebration Cakes) on a light `accent-light` background. Functions as a visual quick-navigation.

3. **Product Grid** — 4-column circular photo grid on a dark maroon (`primary-dark`) background stripe. Each product shown in a round cropped image with name and price below in white/gold text. Showcases 12 items (breads, pastries, coffee, cakes).

4. **Feature Pillars** — Four features (Freshly Baked Daily, Quality Ingredients, Custom Orders, Wholesome Choices). Each has a rectangular image, title, and caption. Clean two-column grid on `accent` background.

5. **Testimonials** — Three customer quotes on white/linen cards. Circular reviewer avatars, star ratings in gold. Warm and trustworthy.

6. **Experience CTA / Footer** — Dark maroon footer with bakery name, tagline, social links, nav columns, and copyright.

### Menu / Order Page

Functional product grid using the brand color scheme — circular or square food images on `accent-light` card backgrounds, gold price text, maroon "Add to cart" button. Category filter tabs in `secondary` gold or maroon.

### About Page

Bakery story with imagery. Two-column text+image layout. Timeline of bakery milestones if included. Warm, editorial copy style.

## Component Patterns

- **Navigation**: Fixed top bar with `bg-primary` (deep maroon). Bakzy wordmark in white left-aligned. Desktop nav links (Menu, About) in white with hover underline. Cart icon + "Order Now" pill button (gold `secondary` background) on the right. Mobile: hamburger icon opens a slide-down maroon panel.
- **CTA Buttons**: Two main variants — maroon primary (`bg-primary text-white`) for main actions; gold secondary (`bg-secondary text-white`) for accents and pricing. Both use `rounded-full` pill shape.
- **Product Cards**: Circular cropped image (`rounded-full` or `aspect-square object-cover`), product name in `font-semibold`, price in `text-secondary`. Hover: subtle lift shadow.
- **Floating Illustrations**: SVG or PNG food clip-arts (`position: absolute`) placed around the hero section. They float freely outside the content column and scale down on mobile (`hidden md:block`).
- **Footer**: Multi-column dark maroon grid. White logo and tagline at top, then nav columns, then social icons as circles, then a small copyright bar.

## Visual Effects & Details

- **Floating food art**: Illustrations positioned with `absolute` and `rotate-*` transforms for a playful scattered effect in the hero.
- **Circular product photography**: `rounded-full overflow-hidden` on a square container gives the bakery grid its signature look — evokes plates and pastry trays.
- **Gold accent details**: Price tags, "Add" buttons, and highlight borders use `secondary` gold to draw the eye naturally to conversion elements.
- **Soft shadows**: `shadow-card` on product cards for subtle depth on the linen background.
- **Poppins rounded numerals**: The rounded zero in Poppins makes price text feel friendly rather than clinical.
- **Background alternation**: Sections alternate between `accent` linen, `accent-light` cream, dark `primary-dark` maroon — creates visual rhythm and prevents monotony.

## Responsive Design

- **Desktop** (768px+): 4-column product grid, 2-column feature pillars, floating illustrations visible.
- **Mobile** (<768px): Single-column. Floating illustrations hidden. Product grid collapses to 2 columns. Navigation to hamburger slide-down. Hero text reduces to `text-3xl`.

## Mood & Personality

This template suits: **artisan bakeries, pastry shops, cafés with a baked goods focus, dessert brands**. It is warm, family-friendly, and delightfully food-focused. The maroon + gold + linen palette positions the brand above a generic coffee chain while remaining approachable and neighbourhood-friendly.

Keywords: artisan bakery, warm maroon, baked goods, pastry, Poppins, whimsical food illustrations, circular photography, gold accents, neighbourhood café, handcrafted comfort.
