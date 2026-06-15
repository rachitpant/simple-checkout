# Bistora — Design Description

**Original URL:** https://bistora.webflow.io

## Overall Aesthetic

Bistora radiates a warm, bold, and appetizing energy — a restaurant brand that feels both premium and approachable. The design is unapologetically confident, with oversized uppercase typography, a fiery red-and-deep-brown color scheme, and generous white space on a soft cream canvas. There is a distinct editorial quality to the layout: large hero images with dark overlays, centered typographic statements, and horizontally scrolling testimonial cards give the site the feel of a curated food magazine. The rounded corners and soft shadows on cards temper the boldness with a friendly, inviting warmth. Every section is deliberately paced, alternating between cream backgrounds, full-bleed dark imagery, and vivid red marquee banners that create a rhythmic visual heartbeat as you scroll.

## Color Palette

| Token | Hex | Role & Feel |
|-------|-----|-------------|
| `primary` | `#cd0808` | A bold, appetizing crimson red — the signature Bistora color. Used for CTAs, active tabs, marquee banners, stats bars, and accent highlights. It evokes passion, heat, and culinary fire. |
| `primary-light` | `#e02020` | A brighter, more energetic red for hover states and highlights. |
| `primary-dark` | `#9b0606` | A deeper, richer red for button hover states and pressed interactions. Feels like smoldering embers. |
| `secondary` | `#4b1007` | A dark, warm chocolate-brown — the primary text and heading color. Grounded and sophisticated, it anchors the design with a rich, earthy gravitas. |
| `secondary-light` | `#6b2010` | A lighter brown for secondary accents and borders. |
| `secondary-dark` | `#350b05` | Near-black brown for deep overlays and maximum contrast. |
| `accent` | `#fff5f0` | A delicate, warm cream — the primary background color. Soft and inviting, it wraps every section in a gentle warmth that feels like fresh linen on a bistro table. |
| `accent-light` | `#fffaf7` | An even lighter cream for subtle differentiation. |
| `accent-dark` | `#ffdede` | A blush-pink cream for hover states and soft highlights. |

## Typography

### Oswald (Display & Headings)
The primary typeface is **Oswald**, a condensed sans-serif with an architectural, poster-like quality. It is used for all headings, navigation links, buttons, tabs, and labels — always in **uppercase**. Weights range from 200 (thin) to 700 (bold), with most headings using bold (700). The tight letter-spacing (as aggressive as `-5px` on the hero) and compressed line-heights give headings a stacked, monumental presence. Hero titles reach up to 109px on desktop, while section headings sit at 68px — both feel commanding and unapologetic.

### PT Sans (Body Text)
Body text, descriptions, and supporting copy use **PT Sans**, a humanist sans-serif that is warm, legible, and unobtrusive. Applied via the `.font-body` utility class, it provides a comfortable reading experience at 14-16px sizes. Its rounded letterforms complement Oswald's sharpness, creating a pleasing contrast between headline impact and body readability.

## Page Layouts

### Homepage
The homepage unfolds as a dramatic visual narrative. It opens with a **full-screen hero** — a large food photograph behind a dark overlay, with staggered text reveals (subtitle, massive title, description, CTA button) that cascade into view. Below, a **quote section** flanked by two rounded food images creates a bold typographic centerpiece. A **red marquee banner** with star icons scrolls infinitely, injecting kinetic energy. The **menu grid** presents six dishes in a 3-column layout with category tabs above. A **dark CTA section** with a background image and overlay invites ordering. The **"How Made Food" section** displays three process icons in a grid. Another **reverse-scrolling marquee** provides rhythm. **Testimonials** scroll horizontally with flower-shaped avatar clip-paths. **Location cards** are horizontal (image left, text right) with large headings. The page closes with an **Instagram marquee** of food photography.

### Features (Menu Page)
Opens with a distinctive hero: **two food images flanking centered text** on a cream background — no dark overlay, just clean typography. Below, the **full menu grid** with **tabbed category filters** (All Menu, Featured, Breakfast, Dinner, Dessert, Lunch) allows exploration. Each card features a food image with hover zoom, prep time/servings metadata, bold title, description, price, and an order button. A red marquee and "How Made Food" section close the page.

### About Page
The About page begins with a **70vh hero** with dark overlay and staggered text reveal. Immediately below, a **red stats bar** displays key metrics (12,000+ meals, 6 chefs, 2 locations, 5★ rating) with vertical dividers. The **"Where Taste Meets Passion" section** pairs narrative text with a 2x2 image grid with offset positioning. **Process steps** appear as four numbered red circles with descriptions. The **timeline** alternates image/text placement left-to-right. **Team members** are displayed with flower-shaped clip-path avatars. A **"JOIN OUR TEAM" marquee** precedes a **job openings** list with arrow links. Instagram section closes the page.

### Order (Contact Page)
The contact page opens with a **split hero**: reservation form on the left (date, time, people count, name, email, phone) inside a white card with shadow, and a food image on the right. Below, **horizontal location cards** display restaurant addresses with phone links and "explore locations" buttons. The **"How Made Food" section** adds visual interest. The **products section** shows the live e-commerce inventory with quantity controls and add-to-cart functionality, maintaining full shopping cart integration.

## Component Patterns

### Navigation
A **fixed, sticky navbar** with a vivid red (`#cd0808`) background, rounded corners (`rounded-2xl`), and small margin from viewport edges (`mx-3 mt-3`). The logo is centered, with navigation links on the left and cart/auth controls on the right. On mobile, a hamburger button in a dark brown circle (`#4b1007`) toggles a slide-out menu. The navbar floats above content with a confident, branded presence.

### Cards (Menu Items)
White background, `rounded-2xl` corners, subtle `shadow-card` elevation. Food images fill the top with hover zoom (`scale-105`). Below: metadata in small uppercase text, bold title, description, price in primary red, and a compact red CTA button with arrow icon.

### Section Labels
A consistent pattern: small uppercase text in `tracking-[3px]` and `text-secondary/60` opacity serves as a category label ("Our Process", "Follow Us", "Our Team"), followed by a massive bold heading.

### CTA Buttons
Two styles: **`.bistora-btn`** (solid red, white text, 8px border-radius, Oswald font, uppercase, arrow icon) and **`.bistora-btn-outline`** (transparent background, brown border, brown text, inverts on hover). Both have generous padding (14px 28px) and smooth 300ms transitions.

### Testimonials
Horizontally scrolling cards with hidden scrollbars and snap alignment. Each card has star ratings in primary red, bold uppercase title, quoted text in body font, and a **flower-shaped clip-path avatar** — an organic, eye-catching shape that adds visual personality.

### Footer
A rich red (`#cd0808`) background with four content columns: brand name with tagline, opening hours, shop address with social media icons (circular bordered buttons), and a decorative stacked text element ("having my meal"). Below, a secondary row with navigation link columns and copyright. The footer feels warm and complete.

## Visual Effects & Details

- **Rounded corners**: `rounded-2xl` (16px) on cards, images, and navigation — creating a soft, friendly feel throughout
- **Shadows**: `shadow-card` provides subtle depth — cards float gently above the cream background
- **Marquee banners**: Infinite-scrolling red strips with white text and star icons create rhythmic breaks between sections, with forward and reverse directions
- **Flower clip-path avatars**: A distinctive organic polygon shape applied to testimonial and team member images — the signature decorative element
- **Dark overlays**: Hero images use `bg-black/40` to `bg-black/50` overlays; CTA sections use `bg-secondary/90` for dramatic depth
- **Hover transitions**: Image zoom on cards (500ms), button color changes (300ms), arrow icon translation on links
- **Scroll-triggered reveals**: Sections animate in with `translate-y-8` slides and opacity fades as they enter the viewport. Grid items stagger with 150ms delays. Timeline entries alternate sliding from left and right.
- **Hero entrance animations**: Staggered text reveals with 200ms incremental delays — subtitle, title, description, and CTA button cascade into view
- **Offset image grids**: The About page's 2x2 image grid uses `mt-8` on alternating images to create a staggered, editorial layout

## Responsive Design

The layout gracefully adapts across breakpoints. On **desktop** (lg), content sits within a 1470px max-width container with generous padding. Grids use 3-column layouts for menu items, 4-column for process steps, and 2-column for location cards. On **tablet** (md), grids reduce to 2 columns, and side images in the Features hero become visible. On **mobile**, everything stacks vertically — single-column grids, full-width cards, centered text, and the hamburger navigation replaces the horizontal link bar. The hero text scales from 109px desktop to 60px mobile. Marquee banners and testimonial scrolling remain functional at all sizes.

## Mood & Personality

**Bold. Warm. Appetizing. Confident. Editorial. Inviting.**

This template is best suited for **restaurant brands, food delivery services, artisan kitchens, and culinary ventures** that want to project confidence and quality without feeling corporate or sterile. The fiery red palette speaks to passion and heat — perfect for grills, smokehouses, Mediterranean bistros, or any food brand that leads with bold flavors. The combination of condensed uppercase typography and soft cream backgrounds creates a sophisticated yet accessible personality: this is food that takes itself seriously but still wants you to feel at home.
