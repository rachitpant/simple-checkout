Original URL: https://dishora.webflow.io

# Dishora - Visual Design Document

## Overall Aesthetic

Dishora's design exudes a **bold, lush, and unapologetically verdant** personality. The template is saturated in deep forest greens and electrifying lime-yellow accents, creating a visual language that feels simultaneously premium and energetic. The all-caps Anton typeface gives every heading a monumental, almost cinematic presence — as if each section title were carved into the facade of a grand restaurant. The overall mood is warm yet dramatic: rich food photography is framed by generous dark-green canvases, punctuated by sharp lime highlights that pop like fresh citrus against a midnight garden. This is a design that commands attention, celebrates indulgence, and wraps the viewer in an immersive, appetite-whetting atmosphere.

## Color Palette

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `primary` | `#1b6543` | The dominant deep forest green. Anchors headers, nav, hero overlays, and section backgrounds. Feels grounded, sophisticated, and natural — like aged wood in a fine dining room. |
| `primary-600` | `#006543` | A slightly richer, jewel-toned green used for the hero section. Deeper and more immersive than the base primary. |
| `primary-700` | `#144c32` | Dark green for hover states and form placeholder text. Recedes gracefully behind the brighter greens. |
| `primary-800` | `#092317` | The darkest shade — used in the footer. Nearly black-green, it grounds the bottom of every page like rich soil. |
| `secondary` | `#62702e` | A warm olive green. Used for active accordion states and category highlights. Earthy and approachable. |
| `secondary-50` | `#f4fdd0` | A soft, buttery lime wash. The "FROM 1950" section background bathes in this pale spring-green glow. |
| `secondary-300` | `#a4bb4d` | Muted olive-lime. Used for the BREAKFAST/LUNCH/DINNER mega-headings and form input backgrounds. Feels organic and appetizing. |
| `accent` | `#daf966` | The signature electric lime-yellow. Buttons, hero subheadings, CTA pills, and the contact form wrapper all glow with this attention-grabbing citrus highlight. |
| `accent-100` | `#f4fdd0` | A whisper-light lime tint for subtle text on dark backgrounds. Barely there, like morning light through leaves. |
| `cream` | `#fdfefb` | The near-white canvas for light sections. Clean and airy, it lets the food photography and green accents breathe. |

## Typography

**Anton** is the sole typeface across the entire template — a bold, condensed sans-serif display font imported from Google Fonts. Every element, from the towering 180px hero headlines to the 18px form placeholders, shares this single typographic voice.

- **Display headings** (h1): 80–180px, uppercase, normal weight. Used for "LET'S TEST OF / CATERING!", "OUR MENU", "ABOUT US", "ORDER". These are architectural in scale, filling the viewport with commanding presence.
- **Section headings** (h2): 50–100px, uppercase. "SIGNATURE DISHES", "SIGNATURE DRINKS", "OUR FOOD BLOG", "WHAT OUR GUESTS SAY". Slightly smaller but still monumental.
- **Subsection headings** (h3): 40–80px for menu categories like BREAKFAST, LUNCH, DINNER. These use the olive-lime `#a4bb4d` to distinguish them from the primary green.
- **Body text and labels**: 16–20px, normal weight. Product names, prices, testimonial text, and form labels all use Anton at conversational sizes, giving even the smallest text a distinctive character.
- **Line-height**: Tight (0.9–1.2) across the board, creating dense, impactful text blocks. The compressed leading reinforces the bold, editorial feel.

## Page Layouts

### Homepage (index.vue)
The homepage unfolds as a dramatic nine-section journey:

1. **Hero** — A deep green (`#006543`) canvas with the split headline "LET'S TEST OF / CATERING!" at 180px, a floating circular burger photo between the text lines, and a scrolling marquee of food photos below.
2. **Scrolling Text Marquee** — A lime-yellow ribbon racing across the screen with "ORDER YOUR FAVOURITE MENU" and fork/plate icons, creating kinetic energy.
3. **Signature Dishes** — Cream background, accordion-style dish list on the left with a large rounded photo on the right. Active items get an olive-green highlight.
4. **FROM 1950** — Pale lime (`#f4fdd0`) background with a restaurant interior photo on the left and an animated counter rolling up to "1950" on the right, followed by brand description text.
5. **Menu Grid** — Time-slot pills across the top, then three meal sections (BREAKFAST, LUNCH, DINNER) each with a grid of food cards showing image, name, and price. A centered "BOOK A TABLE" CTA separates lunch from dinner.
6. **Signature Drinks** — Dark green (`#1b6543`) background, image on the left, accordion drink list on the right with prices and arrow icons.
7. **Testimonials** — Cream background with a horizontally scrollable row of white rounded cards, each containing star ratings, quote text, and a customer photo with name.
8. **Blog** — Dark green background with a two-column grid of blog post cards featuring large images, category tags, and article titles in lime text.
9. **Contact Form** — Cream background with a four-image row, a centered "Secure Your Table for a Memorable Meal" heading, a two-column form with rounded pill inputs, and a circular plate image below.

### Menu Page (Features.vue)
- **Hero**: Dark green background with "OUR MENU" in electric lime at 120px, centered with a subtitle below.
- **Tab Filter**: A row of pill-shaped category buttons (ALL MENU, FEATURED RECIPES, BREAKFAST, etc.). Active tab gets lime background with dark text; inactive tabs are transparent with a green border.
- **Menu Grid**: A 3-column grid of food items. Each card has a 4:3 image (no rounded corners or shadows), a name + display price row, and a star rating + review count row below.

### About Page (About.vue)
- **Hero**: Dark green with "ABOUT US" in white at 120px.
- **FROM 1950**: Two-column layout — restaurant interior photo on the left, "FROM" heading + large "1950" counter + brand description on the right.
- **Food Images Grid**: Three rounded images with green borders in a responsive grid.
- **Our Story**: Dark green canvas with centered paragraphs of cream-colored text.
- **Our Values**: Three-column layout with lime-green circular icons (book, flame, heart), uppercase headings, and descriptive text.
- **Testimonials**: Dark green cards with lime headings, star ratings, and customer photos.
- **CTA**: Cream background with "VISIT US TODAY" and a lime "BOOK A RESERVATION" pill button.

### Order Page (Order.vue)
- **Hero**: Dark green with "ORDER" in lime at 120px.
- **Contact Section**: Side-by-side layout — four tall vertical food image strips on the left, a lime-yellow (`#daf966`) rounded form wrapper on the right. Form inputs have olive-green backgrounds (`#a4bb4d`), and the submit button is dark green with lime text. A circular plate image sits below the form.
- **Products Section**: White background with product cards in a 3-column grid. Each card has a rounded image, product name, size, price, quantity controls, and an "Add to Cart" button.

## Component Patterns

### Navigation
A transparent header that becomes visible on scroll. Left-aligned nav links (Home, ABOUT US, MENU, CONTACT), centered logo (fork-and-knife icon + "DISHORA" wordmark), and a right-aligned lime pill CTA button ("BOOK A RESERVATION") with an arrow icon. Cart and sign-in buttons complete the right side.

### Feature Cards / Menu Items
Clean, borderless cards with no shadows or rounded corners on images. Each card shows: a 4:3 food photograph, a name + price row in green text, and a star rating with review count. The minimal styling lets the photography speak for itself.

### Section Labels
All section headings are uppercase Anton at massive scale (60–100px), centered. Dark sections use lime/accent text; light sections use primary green text. No decorative underlines or borders — the sheer size of the type is the decoration.

### CTA Buttons
Pill-shaped (`rounded-full`) buttons with generous padding. Primary style: lime background with dark green text. Secondary style: dark green background with lime text. Both include an arrow icon (right-pointing SVG). Hover states darken the background slightly.

### Testimonials
White rounded cards (`rounded-3xl`) with yellow star icons, a title, quote text in muted green, and a customer photo + name at the bottom. Cards are horizontally scrollable with snap behavior.

### Footer
Two-part footer: (1) A dark green (`#092317`) section with three columns — Contact (email link), Navigations (page links), Social Media (icon links) — plus a copyright line. (2) A "FOLLOW@DISHORA" section with a description and a horizontally scrolling marquee of food photographs.

## Visual Effects & Details

- **Marquee Animations**: Two continuous-scroll marquees — the hero food images scroll left, the text banner scrolls right. Both use CSS `translateX` keyframes at 20s linear infinite.
- **Accordion Interactions**: Signature dishes and drinks use click-to-expand accordions with olive-green highlight states and rotating arrow icons (45-degree rotation on active).
- **Counter Animation**: The "FROM 1950" counter uses a JavaScript `requestAnimationFrame` loop with cubic ease-out, scrolling from 0 to 1950 when the section enters the viewport.
- **Scroll-Triggered Reveals**: All below-fold sections use `IntersectionObserver` to fade in and slide up (`opacity-0 translate-y-8` to `opacity-100 translate-y-0`) with a 700ms ease-out transition. Hero content uses staggered delays (200ms, 400ms) for a cascading entrance.
- **Rounded Corners**: Food images use `rounded-3xl` (24px radius). Cards and form wrappers use `rounded-2xl` (16px) or `rounded-3xl`. Buttons use `rounded-full` (pill shape).
- **Image Hover Effects**: Menu grid images scale up on hover (`group-hover:scale-105`) with a 300ms transition.
- **No Shadows**: The design is deliberately flat — no drop shadows on cards or sections (except admin utility classes). Visual depth comes from color contrast and layering.

## Responsive Design

- **Desktop** (1280px+): Full multi-column layouts. Hero text at maximum 180px. Side-by-side accordions with images. 3-column menu grids. Contact section shows 4 tall vertical image strips alongside the form.
- **Tablet** (768px–1279px): 2-column grids reduce to 2 columns. Hero text scales down to ~140px. Accordion sections stack vertically. Contact images become a horizontal row above the form.
- **Mobile** (< 768px): Single-column layouts throughout. Hero text at 80px. Menu grids stack to single column. Testimonial cards in a horizontal scroll. Contact form goes full-width with a small image row above. Navigation collapses to mobile menu.
- The max content width is `1400px` (`max-w-[1400px]`) with `px-6` horizontal padding, keeping content comfortably centered on ultra-wide displays.

## Mood & Personality

**Keywords**: Bold, verdant, indulgent, cinematic, warm, editorial, appetizing, premium, energetic, monumental.

This template is best suited for **upscale casual restaurants, modern catering services, food halls, and experiential dining brands** that want to project confidence and culinary passion. The deep green palette evokes freshness and nature while the lime accents add contemporary energy. The oversized typography transforms every section heading into a statement piece, making the design feel more like a food magazine spread than a typical restaurant website. It's a template for brands that want to be seen, remembered, and craved.
