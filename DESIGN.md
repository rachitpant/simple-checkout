# SavvyCal-Inspired E-Commerce Template — Design Description

A warm, sophisticated, and inviting e-commerce storefront template inspired by the elegant visual identity of SavvyCal. This design blends refined serif typography with earthy, organic color tones to create a premium yet approachable shopping experience that feels handcrafted, trustworthy, and distinctly human.

---

## Overall Aesthetic

This template radiates **warmth and confidence**. It eschews cold, sterile corporate aesthetics in favor of a rich, earthy palette anchored by a creamy oatmeal background, deep forest green accents, and bold vermillion-orange highlights. The result is a design that feels simultaneously **premium and personable** — like a beautifully curated boutique rather than a faceless online store.

The visual language is **bold yet restrained**, using oversized condensed serif headlines that command attention without overwhelming the senses. Generous whitespace, soft rounded corners, and carefully considered section rhythms create a reading experience that is **spacious, breathable, and unhurried**.

---

## Color Palette

| Token | Hex | Description |
|-------|-----|-------------|
| **brand-oatmeal** | `#fcf7ed` | A soft, creamy, sun-warmed parchment that serves as the primary background. Gentle and easy on the eyes, it evokes the feel of premium stationery or a well-loved café. |
| **brand-green** | `#1a5c3a` | A deep, lush, forest green used for dramatic hero sections and accent blocks. Rich and commanding, it anchors the design with gravitas and natural sophistication. |
| **brand-green-light** | `#b9ff78` | A vibrant, electric lime-green used exclusively for CTA text and highlights against dark green backgrounds. Eye-catching and energetic, it provides sharp, luminous contrast. |
| **brand-orange** | `#f54320` | A fiery, warm vermillion-orange used for accent text, section labels, and secondary buttons. Bold and passionate, it draws the eye to key interactive elements. |
| **brand-dark** | `#2c2118` | A deep, chocolatey brown-black used for body text and primary buttons. Softer and warmer than pure black, it maintains readability while feeling organic and inviting. |
| **brand-pink** | `#ffe3e3` | A delicate, rosy blush pink used for the bottom CTA section. Soft and welcoming, it provides a gentle visual transition before the footer. |

### Supporting Tones

- **Testimonial backgrounds** use a slightly deeper warm beige (`#e8ddd0`), creating subtle layered depth between content sections.
- **Card backgrounds** use semi-transparent white (`white/50`) with barely-visible borders (`brand-dark/5`), appearing as frosted glass panels floating above the oatmeal base.
- **Dark section cards** use translucent white overlays (`white/10`) that glow softly against the forest green, creating elegant depth without harsh contrast.

---

## Typography

The typographic system is one of the most distinctive elements of this design, combining **three carefully chosen font families** in a harmonious hierarchy:

### GT-Alpina-Condensed (Display & Section Headings)
A **tall, elegant, condensed serif** typeface used for all major headings. Set at bold weight with tight leading (line-height: 1.0), it creates dramatic, towering headlines that feel editorial and authoritative. Hero headlines reach up to **128px** on desktop, creating an unmistakable visual statement. This font gives the design its signature character — classic yet contemporary, confident yet approachable.

### GT-America-Condensed (Section Labels)
A **compact, structured sans-serif** used exclusively for small uppercase category labels like "TEAM SCHEDULING" and "OPTIMIZED AVAILABILITY". Set at 18px with generous letter-spacing (0.9px), each label is underscored by a bold 3px orange line, creating crisp, architectural section markers that guide the eye through the page.

### GT-America-Standard (Feature Headings)
A **clean, modern sans-serif** used for mid-level headings within feature cards. At 24px bold, it provides clear, readable subheadings that complement the more expressive display type above.

### InterVariable (Body Text)
The versatile, highly-legible **Inter** typeface handles all body copy, descriptions, and UI elements. Its generous x-height and open letterforms ensure comfortable reading at various sizes, from descriptive paragraphs to navigation links.

---

## Page Layouts

### Homepage (`index.vue`)

The homepage unfolds as a **rhythmic sequence of alternating sections**, each with its own distinct background color and personality:

1. **Hero Section** — A commanding, deep forest-green block with a subtle, ghostly SVG pattern (a large "S" shape) floating in the background at near-invisible opacity. The massive condensed-serif headline ("The fresh way to find a time to meet.") dominates in pure white, paired with a luminous lime-green CTA button. The effect is **bold, confident, and immediately memorable**.

2. **Scheduling Experience Section** — Returns to the warm oatmeal background. Features a centered section label with orange underline, a large serif heading, and a prominent product screenshot. Below, three feature cards sit in frosted white panels with barely-visible borders, creating a light, airy grid.

3. **Testimonial Strips** — Warm beige bands featuring circular avatar photos alongside italicized quotes. The intimate, horizontal layout feels conversational and human — like a personal recommendation from a trusted friend.

4. **Optimized Availability Section** — Shifts to the deep green palette with lime-green headings and translucent white cards. The dark-on-light reversal creates dramatic visual contrast and breaks up the reading rhythm, keeping the viewer engaged.

5. **Team Scheduling Section** — Returns to oatmeal with the same frosted-card grid pattern, maintaining consistency while introducing new content.

6. **CTA Section** — A soft blush-pink background with a large decorative orange SVG icon floating above the heading. An orange CTA button and a reassuring "30-day money-back guarantee" note close the page with warmth and confidence.

### Features Page (`Features.vue`)

The features page is the most visually dynamic, featuring **playful hand-drawn-style illustrations** that break the grid:

1. **Hero** — Deep green with the massive condensed-serif headline "What's in the box?" and a subtle background SVG pattern, matching the homepage hero's commanding presence.

2. **Feature Sections** — Each major feature (Team Scheduling, Payments, Optimized Availability) uses a distinctive two-column layout:
   - **Left column**: Bold serif heading, descriptive paragraph, and an inline illustration (car, dollar bill, desk lamp) constrained to 420-480px width
   - **Right column**: Three feature detail cards stacked vertically with bold headings and orange "Read more" links
   - Sections alternate between oatmeal, green, and oatmeal backgrounds
   - The **car illustration** and **desk lamp** use negative bottom margins to gracefully **bleed into the next section**, creating a charming visual overlap that breaks the rigid grid and adds playful dimensionality
   - The **dollar bill illustration** has a subtle CSS rotation (`-rotate-3`), as if casually tossed onto the page

3. **Standalone Sections** — Meeting Polls and Embedding features use centered layouts with orange CTA buttons and descriptive text on pink backgrounds.

4. **Workflows Section** — A clean two-column grid on oatmeal background for workflow automation features.

### About Page (`About.vue`)

The most intimate and personal page:

1. **Hero** — Warm oatmeal background with an enormous orange condensed-serif headline ("We're a small team with big ambitions") that fills the viewport width. Body text is left-aligned in a single column, creating an editorial, letter-like feel.

2. **Team Grid** — Three portrait photographs in a balanced grid, each with rounded corners and a 4:5 aspect ratio. Names appear in the same condensed serif as headings, with roles in vibrant orange beneath. The layout feels **personal, approachable, and human**.

3. **CTA** — A deep green band with lime-green serif text and an outlined CTA button that inverts on hover, closing the page with the same confident energy as the homepage hero.

### Order Page (`Order.vue`)

The transactional page maintains the brand identity with the oatmeal background, serif headings, and green accent colors while keeping the product grid and cart functionality clean and functional.

---

## Component Patterns

### Navigation
A minimal, transparent navigation bar with the brand name ("SavvyCal") in bold serif on the left, text links centered, and a cart icon + sign-in button on the right. The navigation uses the dark chocolate-brown text against the oatmeal background, creating a refined, understated header.

### Feature Cards
Semi-transparent white panels (`bg-white/50`) with `border border-brand-dark/5` borders and generous `p-8` padding. Rounded corners at `2xl` (16px). Headlines use the GT-America-Standard font at 24px bold. Action links in brand-orange with arrow icons.

### Section Labels
Condensed uppercase text with 0.9px letter-spacing, anchored by a bold 3px solid orange underline. These architectural markers provide clear wayfinding through long-scroll pages.

### CTA Buttons
Two primary styles:
- **Lime-on-dark**: Electric lime-green background with dark text, used against green sections. Rounded with generous padding.
- **Orange-on-light**: Vermillion-orange background with white text, used on light and pink sections.
- **Outlined**: Border-only buttons in lime-green for secondary CTAs, with hover states that fill with color.

### Testimonials
Horizontal layout with circular avatar photographs, italicized quotation text, and author attribution. Set against a warm beige background that is slightly deeper than the main oatmeal tone.

### Footer
A structured four-column layout (Overview, Company, Support, Connect) against the oatmeal background, with the brand name in bold serif and copyright text at the bottom. Clean, organized, and professional.

---

## Visual Effects & Details

- **Rounded corners**: Consistently `rounded-2xl` (16px) on cards, images, and interactive panels, giving everything a soft, friendly feel
- **Subtle shadows**: Minimal use of shadows — the design relies on background color shifts and semi-transparent layering for depth
- **Overflow bleed**: Feature illustrations on the Features page use negative margins to extend beyond their sections, creating a lively, editorial-magazine feel
- **CSS rotation**: The payments illustration is slightly tilted (`-rotate-3`), adding a playful, tossed-on-the-desk character
- **Semi-transparent overlays**: Cards and panels use `white/50` and `white/10` with subtle borders, creating a frosted-glass effect
- **SVG decoration**: Large brand-shape SVGs appear as subtle background textures in hero sections and as decorative elements in CTA blocks
- **Smooth transitions**: Hover states use `transition-all` and `transition-colors` for polished, fluid interactions

---

## Responsive Design

The template is fully responsive with carefully considered breakpoints:

- **Mobile (< 640px)**: Single-column layouts, scaled-down typography (6xl hero headings), stacked feature grids
- **Tablet (640px–1024px)**: Two-column grids begin to appear, medium-sized headings
- **Desktop (1024px+)**: Full three-column feature grids, maximum heading sizes (128px hero), generous spacing

Content containers use `max-w-5xl` (64rem) for text-heavy sections and `max-w-7xl` (80rem) for grid-heavy sections, keeping content comfortably readable while utilizing wider screens.

---

## Mood & Personality

This template is best suited for brands that want to project:

- **Warmth and approachability** — the earthy tones and soft backgrounds feel welcoming, not clinical
- **Confidence and authority** — the bold serif typography and deep green hero sections convey expertise and trustworthiness
- **Playful sophistication** — the tilted illustrations, section-bleeding images, and vibrant orange accents add personality without sacrificing professionalism
- **Human-centered values** — the testimonial-heavy, team-photo-forward design prioritizes people over pixels
- **Premium quality** — the editorial typography, generous spacing, and curated color palette suggest a product worth paying for

This is a design for companies that care deeply about craft, appreciate the beauty of thoughtful typography, and want their storefront to feel like an extension of their brand's personality rather than a generic checkout page.
