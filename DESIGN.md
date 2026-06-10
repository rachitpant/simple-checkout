# Neon Stack — Design Reference

## Overall Aesthetic

Late-night urban smash burger bar. Dark, bold, high-contrast. Think neon signage against a dark street, the glow of a flat-top grill, loud typography that doesn't apologize. The design borrows from tech product branding (big rounded cards, clean grid) but wrings it through a Portland food culture lens: unapologetic, quality-obsessed, midnight-viable.

---

## Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `#ff5c00` | Neon orange | Primary CTA, accent, category labels, icon backgrounds |
| `#0a0a0a` | Near-black | Hero cards, dark sections, product cards |
| `#ffffff` | White | Page background, light cards |
| `#f5f5f5` | Off-white | Section backgrounds, feature card backgrounds |
| `#444444` | Body gray | Body copy |
| `#a0a0a0` | Mid gray | Secondary text on dark backgrounds |
| `#e8e8e8` | Border gray | Card borders |

### Key Theme Variables

```css
--color-primary: #ff5c00;
--color-dark: #0a0a0a;
--color-neon: #ff5c00;
```

---

## Typography

**Body / UI**: Inter (loaded via Google Fonts, all weights 400–800)

| Use | Size | Weight | Tracking |
|-----|------|--------|---------|
| Hero headline | 64px | 700 | -1px |
| Section headings | 48px | 700 | -0.48px |
| Card headings | 20–24px | 700 | -0.48px |
| Body copy | 16px | 400 | normal |
| Labels / tags | 12px | 700 | 0.1em uppercase |

No display/serif fonts — everything is Inter. Weight and size do the visual heavy lifting.

---

## Layout & Spacing

- Max content width: `1272px`
- Section padding: `py-20` (desktop `py-28` on key sections)
- Horizontal padding: `px-4 sm:px-6`
- Card border-radius: `32px` (hero/full-bleed: `48px`)
- Pill buttons: `rounded-[300px]`

---

## Page Layouts

### Homepage (`index.vue`)

1. **Hero** — Full-bleed dark card (48px radius), burger photo, dark overlay, neon orange top accent line. Left: headline + subtitle + neon CTA button. Right (bottom-right float): video card with play button.
2. **How we make it** — Two-column: left = accordion tabs (4 items, neon orange active state), right = dark card with burger photo and neon tag.
3. **Signature burgers** — Two-column product cards on dark (`#0a0a0a`) background. Each card: full-bleed photo, name overlay, description + neon "Order" CTA below.
4. **The kitchen** — Dark card full bleed: left = moody kitchen photo, right = story copy + border-divided list + neon CTA.
5. **Why Neon Stack** — Three feature cards with dark photo thumbnails and neon icon badges.
6. **CTA banner** — Full-width neon orange card with white headline and white CTA button.
7. **Testimonials** — Tab-selector (pill buttons, dark active), large quote in bold, avatar with neon initial.
8. **From the grill** — Blog-style: featured post (dark card with overlay tags), stacked secondary posts with neon category tags.
9. **FAQ** — Accordion, neon chevron on open state.

### About (`About.vue`)

1. **Hero** — Same dark card pattern as homepage. "A burger built to shut you up."
2. **Quote** — Left neon orange border, large bold quote from founder.
3. **Story** — Two-column: copy on left, dark card photo on right.
4. **Timeline** — Dark card (`#0a0a0a`), four milestones with neon year labels.
5. **CTA** — Neon orange card with hours and address.

### Menu Highlights (`Features.vue`)

- Reuses accordion + feature cards pattern
- Redirects via nav to `/order` for actual ordering

### Order (`Order.vue`)

- Functional order page — colors update via theme tokens, no structural changes needed.

---

## Component Patterns

### Nav
- White background, `shadow-sm` on scroll
- Logo: `NEON` (black) `STACK` (neon orange), 160×36px SVG wordmark
- Nav links: "Our Story" → `/about`, "Order" → `/order`
- CTA pill: neon orange, "Order"

### Hero Card
```html
<div class="relative bg-[#0a0a0a] rounded-[32px] sm:rounded-[48px] overflow-hidden">
  <!-- top accent line -->
  <div class="absolute top-0 left-0 right-0 h-1 bg-[#ff5c00]" />
  <!-- photo + overlay -->
  <!-- content over z-[2] -->
</div>
```

### Neon Tag / Label
```html
<div class="inline-flex items-center bg-[#ff5c00]/20 border border-[#ff5c00]/40 text-[#ff8040] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full">
  SE Portland, Oregon
</div>
```

### CTA Pill Button (neon)
```html
<NuxtLink class="inline-flex items-center bg-[#ff5c00] text-white px-8 py-3.5 rounded-full font-semibold hover:bg-[#e04e00] transition-colors">
```

### Dark CTA Card
```html
<div class="bg-[#ff5c00] rounded-[32px] px-8 sm:px-16 py-16 text-center">
  <!-- white headline + white/80 body + white button -->
</div>
```

---

## Visual Effects

- **Hero entry**: `opacity-0 scale-[0.97]` → `opacity-100 scale-100` on mount via `useScrollReveal()`
- **Scroll reveal**: `section-animate` + `sectionClass(n)` on all below-fold sections
- **Image hover on product cards**: `group-hover:scale-105 transition-transform duration-500`
- **Card lift**: `hover:shadow-xl transition-shadow` on product cards

---

## Responsive Design

- Mobile: single-column stacked layout, full-width cards
- Tablet: 2-column grids kick in at `md:`
- Desktop: 3-column feature grids, 2-column hero split at `lg:`
- Nav collapses to hamburger at `lg:hidden`

---

## Mood & Personality

- **Voice**: Direct. Confident. A little cocky. The food is the point.
- **Copy style**: Short sentences. No filler. Present tense.
- **Photography**: Dark, moody, close-up food shots. Steam, crust, sauce.
- **Not**: Precious, artisanal, farm-to-table twee. Bold and late-night.
