# Jucier — Design Description

A vibrant, playful, and health-forward juice brand storefront that radiates freshness, energy, and natural goodness. The design is bold yet approachable, blending a striking crimson red identity with a warm palette of soft pastels that evoke the natural colors of fresh fruit.

---

## Overall Aesthetic

The Jucier template exudes a **warm, energetic, and youthful** personality. It feels like stepping into a sun-drenched juice bar — inviting, cheerful, and bursting with color. The design balances a bold, confident crimson brand identity with soft, rounded pastel accents that feel organic and wholesome. Every section breathes with generous whitespace on a creamy peach-tinted background, giving the layout an airy, premium quality without feeling sterile. The rounded corners, playful card rotations, and bouncy typography create a sense of joy and movement throughout.

---

## Color Palette

| Token | Hex | Role & Feel |
|-------|-----|------------|
| `primary-700` | `#bc032d` | **Jucier Crimson** — The bold, confident hero color. Used for the header bar, hero sections, marquee strips, and accent buttons. Feels passionate, energetic, and unmistakably branded. |
| `primary-500` | `#ff3050` | **Vibrant Red** — A brighter, more luminous red for highlights and stat numbers. Feels electric and attention-grabbing. |
| `primary-50` | `#fff1f3` | **Blush Whisper** — The lightest tint of the primary, used for subtle alert backgrounds. Barely-there warmth. |
| `cream` | `#fff3e8` | **Warm Cream** — The signature body background. A soft peach-ivory that feels like warm sunlight on linen. Gives the entire site its distinctive warmth. |
| `pink` | `#ffdae3` | **Rose Petal** — A gentle blush pink used for section backgrounds, feature cards, and product card accents. Feels feminine, soft, and nurturing. |
| `lime` | `#e1ffac` | **Fresh Lime** — A zingy yellow-green that screams freshness. Used for icon backgrounds, product cards, checkmarks, and CTA accents. Feels alive and healthy. |
| `sky` | `#b8e2ef` | **Ocean Breeze** — A cool, calming blue used for testimonial cards and ambassador photos. Provides refreshing contrast to the warm palette. |
| `lavender` | `#ffd5fe` | **Soft Lavender** — A dreamy purple-pink for product card accents and feature icons. Adds whimsy and variety. |
| `lemon` | `#fff889` | **Sunshine Yellow** — A bright, cheerful yellow used for hero text highlights, ambassador card backgrounds, and decorative accents. Feels optimistic and energizing. |
| `mint` | `#f9fee9` | **Mint Frost** — The palest green, used sparingly for subtle backgrounds. Whisper-quiet freshness. |
| `hotpink` | `#ff3067` | **Electric Pink** — A vivid, saturated pink for bold accents. Feels modern and daring. |
| `peach` | `#ffe5e3` | **Peach Blossom** — A warm, soft coral for card backgrounds. Gentle and inviting. |
| `black` | `#000000` | **Rich Black** — Used for CTA sections, stat bars, and text. Provides strong contrast and premium weight. |

---

## Typography

### Fredoka (Display & Headings)
A **rounded, bubbly sans-serif** typeface that defines Jucier's playful personality. Used at weight 600 (semi-bold) for all headings and weight 500 (medium) for buttons and labels. The soft, rounded letterforms feel friendly and approachable — like hand-lettering on a chalkboard menu. At large display sizes (text-7xl to text-8xl), Fredoka creates dramatic, eye-catching hero statements. The font carries a sense of fun without sacrificing legibility.

### Blinker (Body Text)
A **clean, modern geometric sans-serif** that provides excellent readability for body copy, descriptions, and UI elements. At weight 400 (regular), it reads effortlessly against the warm cream backgrounds. Blinker's slightly condensed proportions and open counters make it feel contemporary and efficient, balancing Fredoka's playfulness with professional clarity.

---

## Page Layouts

### Homepage (index.vue)
The homepage unfolds as a visual journey through the Jucier brand:

1. **Hero Section** — A bold crimson (`primary-700`) full-width banner with the tagline "Pure Sips, *Straight* From Nature's Can!" rendered in massive Fredoka type. The word "Straight" glows in sunshine yellow (`lemon`) italic, creating a focal highlight. The section feels confident and immediately establishes the brand palette.

2. **CTA Section** — A two-column layout on warm cream background. Left column features a compelling heading in Fredoka with body copy in Blinker, anchored by an outlined pill button. Right column shows a large pink rounded card as an image placeholder. Generous spacing creates a relaxed, editorial feel.

3. **Explore Favorites** — A four-column grid of product cards, each featuring a different pastel background (lime, lemon, lavender, pink). Cards have large rounded corners, subtle shadows, and a hover lift effect. Product names in Fredoka with outlined "Shop now" pill buttons below.

4. **Marquee Strip** — A crimson red horizontal band with scrolling white text listing benefits ("Probiotic", "No added sugar", etc.) separated by yellow dots. Continuous left-scrolling animation creates energy and movement.

5. **Product Features** — A symmetrical three-column layout: features on left, central product placeholder on lime background, features on right. Clean, minimalist typography communicates key benefits (Gluten free, Zero calories, Lightly carbonated, No artificial sweetness).

6. **Summer Juices CTA** — A pink background section with two-column layout. Left side has Fredoka heading, body text, and dark pill button. Right side shows three product highlight cards in different pastels (lime, sky, pink) with slight overlapping layout and names in Fredoka.

7. **Testimonials** — A horizontally-scrollable row of testimonial cards in alternating pastel colors (sky, pink, lemon). Each card shows the reviewer name in Fredoka, five filled black stars, and an italic quote. Snap-scrolling on mobile.

8. **Crispness Section** — A clean, centered cream section with "The crispness of freshness" in large Fredoka type and an outlined pill button.

### Features Page (Features.vue)
1. **Hero** — Crimson background with centered white Fredoka heading, subtitle in semi-transparent white, and a white pill button with crimson text.
2. **Stats Bar** — Black background with four stat counters in bright primary-500 red (100%, 0, 12+, 50K+) with gray labels below. Staggered entrance animation.
3. **Feature Grid** — Six white cards in a 3-column layout on cream, each with a pastel-colored circular icon (lime, pink, sky, lemon, lavender, peach), Fredoka heading, and Blinker description. Cards lift on hover.
4. **Marquee** — Same crimson scrolling strip as homepage.
5. **Bottom CTA** — Black background with white Fredoka heading, lime checkmark bullets, outlined white button, and two rotated pastel product placeholders.

### About Page (About.vue)
1. **Our Story** — Two-column layout with a large pink rounded image placeholder on the left and Fredoka title/subtitle/body text on the right, with an outlined pill button.
2. **100% Natural Section** — Pink background with centered Fredoka heading and three white feature cards with lime circular icons, titles, and descriptions.
3. **Marquee** — Crimson scrolling benefits strip.
4. **Our Ambassadors** — Three team member cards with pastel backgrounds (lemon, pink, sky), each slightly rotated for a casual, scattered-photo effect. Names in bold Fredoka with role labels above.
5. **Testimonials** — Same scrollable pastel cards as homepage.

### Order Page (Order.vue)
1. **Page Header** — Centered "All products" in large Fredoka on cream, with a descriptive subtitle.
2. **Store Status** — Conditional alerts: a crimson-accented "Store Currently Closed" notice or a lime "Never Miss Your Weekly Order" subscription prompt.
3. **Product Grid** — Four-column layout of product cards with cycling pastel backgrounds (pink, lime, sky, lemon, lavender, peach, mint). Each card has quantity controls with rounded pill buttons, and a black "Shop now" pill button. Cards lift on hover.
4. **Bottom CTA** — A rounded black card with the "Feel the zing!" heading, lime checkmark features, and rotated pastel product placeholders.

---

## Component Patterns

### Navigation
A fixed-top header bar in crimson (`primary-700`) with the "JUCIER" wordmark in white Fredoka on the left, centered navigation links in white Blinker with hover opacity transitions, and right-aligned cart/sign-in buttons with rounded pill borders.

### Brand Logo
Text-only wordmark "JUCIER" rendered in Fredoka semi-bold. Available in light (white) and dark (black) variants at four sizes (sm, md, lg, xl). Links to homepage.

### Product Cards
Rounded-2xl containers with pastel-colored upper sections holding product images, and white lower sections with Fredoka product name, price, quantity controls, and a full-width black pill "Shop now" button. Subtle card shadow with lift-on-hover transition.

### Section Labels & Headings
Large Fredoka headings (text-3xl to text-6xl) in black on cream backgrounds. Centered or left-aligned depending on context. Never underlined — the rounded typeface provides enough visual weight.

### CTA Buttons
Four button styles, all with rounded-full (pill) shape and Fredoka medium font:
- **Primary**: Crimson background, white text, shadow on hover
- **Outline**: Transparent with black border, fills black on hover
- **Dark**: Black background, white text
- **Secondary**: Transparent with white border, subtle background on hover

### Testimonial Cards
Rounded-2xl containers in alternating pastel colors (sky, pink, lemon). Name in Fredoka, five filled black star icons, and italic quote in Blinker. Horizontally scrollable with snap-scrolling behavior.

### Footer
Three-column layout on cream background:
- **Contact**: Address, phone (linked), email (linked) in Blinker
- **Center**: JUCIER wordmark in dark Fredoka with social links (Facebook, Twitter, Instagram) below
- **Opening Hours**: Schedule in Blinker with heading in Fredoka
Footer links row above in Blinker. Copyright line below in centered small text.

---

## Visual Effects & Details

- **Rounded Corners**: Pervasive use of `rounded-2xl` (1rem) on cards, `rounded-3xl` (1.5rem) on larger containers, and `rounded-full` on all buttons and badges. Creates a consistently soft, friendly aesthetic.
- **Card Shadows**: Subtle `shadow-card` (4px blur, 6% opacity) for resting state, elevating to `shadow-lg` on hover. Product shadows are deeper (`shadow-product` with 40px blur) for dramatic depth.
- **Hover Transitions**: Cards lift `-translate-y-1` on hover with `duration-300` easing. Buttons scale with `active:scale-95` for tactile feedback.
- **CSS Rotation**: Ambassador photo cards use slight rotation (`rotate-[-3deg]` and `rotate-[3deg]`) for a casual, scattered-photo effect. Product placeholder cards in CTA sections use `rotate-[-5deg]` and `rotate-[5deg]`.
- **Marquee Animation**: Continuous horizontal scroll at 20s linear infinite, pausing on hover. White text on crimson with yellow dot separators.
- **Scroll-Triggered Reveals**: Below-fold sections fade in with a translate-y-8 upward slide using `IntersectionObserver` at 15% threshold. 700ms duration with ease-out easing. Grid items stagger with 100-150ms delays between each card.
- **Hero Entrance Animation**: Hero container scales from 0.97 to 1.0 with opacity fade. Inner content elements (heading, subtitle, CTA) cascade in with staggered delays (200ms, 400ms, 600ms) sliding up from translate-y-6.
- **Pastel Color Cycling**: Product cards and decorative elements cycle through an array of pastel colors, ensuring visual variety and a fruit-basket vibrancy.

---

## Responsive Design

- **Mobile (< 640px)**: Single-column layouts for all grids. Hero text scales down to text-5xl. Navigation collapses to a hamburger menu. Product cards stack vertically. Testimonials become touch-scrollable. Footer stacks vertically.
- **Tablet (640-1024px)**: Two-column grids for products and features. Hero text at text-6xl. Ambassador cards in 2-column layout.
- **Desktop (> 1024px)**: Full four-column product grids. Three-column feature layouts. Two-column CTA sections with generous 12-unit gap. Hero text reaches text-8xl for maximum impact. Max-width 7xl (80rem) container with comfortable side padding.

---

## Mood & Personality

**Best suited for**: Fresh food and beverage brands, health and wellness products, organic juice companies, smoothie bars, vegan food brands, natural skincare, or any brand that wants to feel **fresh, playful, health-conscious, and approachable**.

**Keywords**: Vibrant, cheerful, wholesome, fruity, bold, warm, inviting, youthful, natural, energetic, premium-casual, sun-kissed, organic, lively, friendly, confident.

The template strikes a balance between **boldness** (the crimson hero, black CTA sections, large display type) and **softness** (pastel accents, rounded everything, warm cream background, playful rotations). It never feels clinical or corporate — instead, it radiates the warmth and vitality of a farmers' market on a sunny morning.
