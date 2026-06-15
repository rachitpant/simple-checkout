# Forkly - Design Reference

## Overall Aesthetic

Forkly is a warm, bold, and playful food-centric storefront with a distinctly editorial personality. The design blends retro diner energy with modern health-conscious branding. Generous whitespace on a soft cream canvas lets oversized uppercase typography and vivid red accents command attention. The layout is confident and unapologetic — large type, chunky asymmetric card borders, floating decorative SVGs, and animated marquee text strips give it an almost magazine-editorial quality. Despite its boldness, the palette stays inviting and approachable thanks to warm peach, golden yellow, and soft green accent tones.

## Color Palette

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `primary` | `#C94430` | A rich, smoky brick-red — the signature Forkly color. Used for headings, section labels, CTA highlights, and the distinctive striped button bars. Feels fiery, appetizing, and energetic. |
| `primary-light` | `#D9614F` | A softer coral-red for lighter accents and hover states. |
| `primary-dark` | `#A83829` | A deeper, more intense red for pressed states and emphasis. |
| `secondary` | `#FFD752` | A warm golden-yellow used for stat banners, badges, and cheerful accent backgrounds. Feels sunny and optimistic. |
| `secondary-light` | `#FFDB66` | A lighter buttery yellow for party cards and highlight backgrounds. |
| `cream` | `#FFF9E0` | The signature canvas color — a warm, slightly yellow off-white that wraps the entire site in a cozy, parchment-like warmth. Used as the primary page background and button text color. |
| `dark` | `#070707` | Near-black used for body text, headings, and the dark hover state on striped buttons. Provides sharp contrast against the cream canvas. |
| `dark-muted` | `#1F282D` | A softer charcoal for secondary text and muted UI elements. |
| `peach` | `#FFD199` | A warm apricot tone used for the Yumminess section menu cards. Feels inviting and appetizing. |
| `green-light` | `#D9EFA1` | A fresh lime-green for the Kitty Party card. Feels light, fun, and healthy. |
| `salmon` | `#EFC3BC` | A soft pinkish-salmon for subtle warm accents. |
| `gray-text` | `#42505A` | A cool slate gray for secondary text and descriptions. |

## Typography

**Primary Font: Rubik** (Google Fonts) — A geometric sans-serif with subtly rounded corners that perfectly bridges the gap between friendly approachability and modern confidence.

- **Display / Hero Headings**: Rubik Bold (700–900), 72–86px, uppercase, extremely tight leading (0.88–1.0 line-height), tight tracking (-1.72px). Creates massive, commanding text blocks that dominate the viewport. Some headings use outlined/stroke text (`-webkit-text-stroke`) for visual variety.
- **Section Headings**: Rubik Semibold (600), 48–72px, uppercase, tight leading (1.0). Used for section titles like "PROTEIN FOODS TO SUPPORT YOU" and "FOOD GALLERY."
- **Section Labels**: Rubik Semibold (600), 14px, uppercase, wide tracking (0.05em), with a thin primary-colored border and rounded corners. Small, refined badges that introduce sections like "About Us."
- **Body Text**: Rubik Regular (400), 16–18px, normal case, relaxed leading (1.5–1.625). Warm and readable against the cream background.
- **Button Text**: Rubik Semibold (600), 14–16px, uppercase, tight tracking (-0.01em). Compact and punchy.

## Page Layouts

### Homepage (index.vue)

The homepage unfolds as a dramatic visual journey through nine distinct sections, alternating between cream and primary-red backgrounds to create a bold rhythmic flow:

1. **Hero**: Split two-column layout. Left column features a massive 86px uppercase headline ("FRIES SPEAK LOUDER@") with a rotated (-12.4deg) striped "Order Now" button floating over it. Right column holds a rounded hero banner image with a play/pause overlay button and a decorative corner border-shape SVG. Staggered entrance animations bring elements in sequentially.

2. **Yumminess Section**: A dramatic split-background section — 55.5% primary red (with a repeating texture pattern) and 44.5% golden yellow. Left side has two menu item cards on peach backgrounds with chunky asymmetric borders (1px top/left, 4px right/bottom in dark). Right side features a large outlined-text heading ("YOU CAN feel the LOVE FROM OUR GRILL") using stroke text for "feel the."

3. **About Section**: Full-width cream background with a section-label badge, massive 72px heading, and a striped "Get Started" CTA. Below, two scroll-animated images with asymmetric primary-red borders bob gently with alternating float animations. Images fly in from off-screen with rotation as the user scrolls.

4. **Products Section**: Full primary-red background. A 72px cream heading with an outlined "Get Started" button (cream border, transparent fill). Six product cards in a 3-column grid with dashed cream borders, hover-scale images with dark overlay, and subtle reveal text. A food-icons marquee scrolls endlessly below at 30% opacity.

5. **Hospitality Section**: Cream background. Three party cards in a 2+1 layout (two side-by-side, one centered below). Cards use warm background colors (yellow, peach, green) with the signature asymmetric borders. Floating dot-pattern SVG decorations animate with gentle float/float-reverse keyframes.

6. **Cooking Tabs Section**: Primary-red background with scattered tab buttons at varied absolute positions creating an organic, floating layout. Selecting a tab reveals a food image with a "Get Started" overlay. Below, two counter-scrolling text marquees in faded cream display cooking verbs.

7. **Food Gallery**: Cream background, 6 images in a 3-column grid. Some images are rotated 2 degrees for a casual, scattered-polaroid feel. Images scale on hover.

8. **Testimonials**: A bento/masonry grid across 3 columns mixing text review cards (with star ratings) and testimonial portrait images. Cards have subtle borders and warm cream backgrounds.

9. **Newsletter CTA**: Centered content flanked by two tilted food images (-3deg left, +3deg right). Email input with a rounded-left edge paired with a primary-red submit button with a rounded-right edge.

### About Page (About.vue)

1. **Hero**: Large "About Us" heading in primary red, followed by a massive 72px uppercase headline. Two-column image grid below (two stacked images left, one large right). A descriptive paragraph and decorative SVG star close the section.

2. **Why Choose Us**: Full primary-red background with decorative corner SVGs at low opacity. Two-column layout: left has cream text and an outlined "Get Started" button; right has a 2x2 grid of cream-colored cards with icon illustrations, each revealing on scroll with staggered delays.

3. **Company Story**: Cream background with a large "2025@" year heading. Two-column layout of narrative text and a story image.

4. **Stats Banner**: A golden-yellow rounded card with three large stat counters (64px bold numbers) that animate in with staggered delays on scroll.

5. **Newsletter**: Same CTA pattern as homepage.

### Menu / Features Page (Features.vue)

1. **Hero**: Two-column with a decorative dot grid (10x10 primary-red dots at 30% opacity), an italicized "Our" + bold "menu" heading, and a hero image with a play button overlay and border-shape decoration.

2. **Product Tabs**: Primary-red background with rounded-pill tab buttons (cream active, outlined inactive). Six products in a 3-column grid with hover overlays showing "View" text.

3. **Soups & Sides**: Cream background repeating the product grid with dark text variants.

4. **Newsletter**: Same CTA pattern.

### Order Page (Order.vue)

1. **Store Status**: Conditional banner showing whether the store is open/closed with a clock icon and primary-red left border.

2. **Product Grid**: Three-column grid of purchasable product cards with quantity increment/decrement controls, "Add to Cart" buttons with loading/success states, and availability badges.

3. **Newsletter**: Same CTA pattern.

## Component Patterns

### Navigation
Fixed top bar on cream background with subtle bottom border. Logo left, centered page links (Order Online, About) in 18px regular weight, right-side cart icon with red badge counter and a striped "Get Started" button. Clean, minimal, and uncluttered.

### Striped Button (BtnStriped)
The signature Forkly button. Four horizontal rounded bars (border-radius: 100px) stacked vertically as the background — primary red by default. Cream uppercase text floats above at z-index 10. On hover, dark inner bars slide in from alternating directions (bars 1 & 3 from bottom-left, bars 2 & 4 from top-right) with a smooth 0.4s cubic-bezier transition. The hero instance is rotated -12.4 degrees for a playful, tilted look.

### Section Labels
Small inline badges with primary-red text, a thin primary-red border (1.5px), 4px border-radius, and uppercase 14px text with wide letter-spacing. Used sparingly to introduce major sections.

### Card Borders (Asymmetric)
A distinctive pattern used on party cards, about images, and menu items: 1px border on top and left, 6px thick border on right and bottom, all in primary red. Creates a tactile, almost rubber-stamp impression.

### Product Cards (Storefront)
Rounded-2xl corners, subtle card shadows, cream background. Product image fills the top with object-cover. Price in bold 2xl, quantity controls as small rounded-full bordered buttons, and a full-width primary-red "Add to Cart" button with icon.

### Footer
Dark (#070707) background. Centered logo with a decorative oval SVG shape behind it. Dashed primary-red separator line. Below: a massive "TELL US HOW YOU FEEL" heading (64–88px) on the left with address and contact info in muted cream, and three link columns (Pages, Contact, Follow Us) on the right in gray (#8e8e8e) text that brightens to cream on hover. A faint "Good Food" SVG marquee scrolls across the bottom at 4% opacity in 200px height. Dot-pattern decorations float in corners at 20% opacity.

## Visual Effects & Details

- **Rounded Corners**: Generous use of `rounded-2xl` (16px) for images, cards, and containers. Buttons use `rounded` (4px). Striped button bars use `rounded-full` (100px) for pill shapes.
- **Card Shadows**: Soft `0 4px 20px rgba(0,0,0,0.08)` resting shadow, deepening to `0 8px 30px rgba(0,0,0,0.12)` on hover.
- **CSS Rotation**: Hero "Order Now" button rotated -12.4 degrees. Gallery images alternate between 0 and 2-degree rotations. Newsletter flanking images tilt at +/-3 degrees.
- **Scroll-Triggered Reveals**: IntersectionObserver-based animations. Below-fold sections slide up with `translate-y-8` and fade from `opacity-0`. Some sections use `scale-95` entrance. Grid items stagger with 150ms delays between each.
- **Hero Entrance**: Container scales from 0.97 to 1.0 with opacity fade on first page load. Internal elements stagger in with 200ms incremental delays — heading, button (with scale bounce), description, hero image (slides from right), and decorative stars.
- **Floating Animations**: Decorative SVG elements use gentle multi-axis float keyframes (`translateY +-10px, translateX +-5px`) over 4–5 second cycles. About section images bob vertically over 3 seconds with alternating timing.
- **Marquee Scrolling**: Continuous horizontal scroll at 30s linear infinite, with a reverse variant for counter-directional text strips. Used for food icons and cooking verb text.
- **Hover Transitions**: Product images scale 1.05x with dark overlay. Links transition color over 200ms. Striped buttons animate dark bars sliding in over 400ms.
- **Asymmetric Borders**: Party cards and about images use uneven CSS borders (1px top/left, 6px right/bottom) in primary red for a hand-crafted, stamp-like effect.
- **Dot Pattern Decorations**: 5x5 grids of tiny primary-red circles at low opacity, positioned absolutely in section corners for texture.
- **Outlined Text**: "feel the" heading uses `-webkit-text-stroke: 1px #070707` with transparent fill for a striking hollow-letter effect.

## Responsive Design

- **Desktop (1280px+)**: Full multi-column layouts. Hero is two-column with rotated floating button. Yumminess uses the split 55/45 background. Products in 3-column grids. Hospitality in 2+1 card layout. Cooking tabs use scattered absolute positioning. Footer uses side-by-side heading + columns.
- **Tablet (768px–1279px)**: Grids collapse to 2 columns where appropriate. Hero stacks vertically. Typography scales down (86px to ~60px headlines). Party cards stack. Dot decorations hide. Footer columns wrap.
- **Mobile (<768px)**: Single-column layouts throughout. Hero heading scales to viewport. Menu cards and products stack fully. Cooking tabs would need repositioning. Gallery goes 2-column. Newsletter images hide. Footer heading and columns stack vertically.

## Mood & Personality

Forkly is best suited for **bold, personality-driven food brands** — fast-casual restaurants, meal prep services, health-food delivery, or grill-focused eateries. The design exudes confidence without pretension. It says: "We take our food seriously, but we don't take ourselves too seriously."

**Keywords**: Warm, bold, editorial, playful, appetizing, confident, approachable, retro-modern, tactile, energetic, health-conscious, community-driven.
