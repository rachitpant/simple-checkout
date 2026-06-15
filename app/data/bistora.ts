export interface MenuItem {
  id: number
  name: string
  description: string
  price: string
  image: string
  prepTime: string
  servings: string
  category: string
}

export interface Testimonial {
  id: number
  name: string
  title: string
  quote: string
  avatar: string
  rating: number
}

export interface Location {
  id: number
  name: string
  address: string
  phone: string
  image: string
  tag?: string
}

export interface TeamMember {
  id: number
  name: string
  role: string
  image: string
}

export interface ProcessStep {
  id: number
  number: string
  title: string
  description: string
}

export interface TimelineEntry {
  id: number
  year: string
  title: string
  description: string
  image: string
}

export interface JobOpening {
  id: number
  title: string
  url: string
}

export const brandName = 'Bistora'
export const tagline = 'Savor bold flavors made fresh, every time. Crafted with care. Served with pride.'
export const heroSubtext = 'Every bite tells a story. Every visit becomes a memory. Join us at the table and taste the difference.'

export const menuItems: MenuItem[] = [
  {
    id: 1,
    name: 'Crispy Sesame Shrimp Bites',
    description: 'Crispy sesame-coated shrimp with spicy mayo and fresh salad toppings.',
    price: '14.00',
    image: '/images/gallery/menu-dish-1.webp',
    prepTime: '30 Minutes',
    servings: '6 Servings',
    category: 'Featured Recipes',
  },
  {
    id: 2,
    name: 'Creamy Shrimp Pasta',
    description: 'Juicy shrimp cooked in rich garlic cream sauce over al dente pasta.',
    price: '18.00',
    image: '/images/gallery/menu-dish-2.webp',
    prepTime: '30 Minutes',
    servings: '2 Servings',
    category: 'Featured Recipes',
  },
  {
    id: 3,
    name: 'Grilled Salmon Platter',
    description: 'Flame-grilled salmon served with seasoned veggies and smoky pepper sauce.',
    price: '22.00',
    image: '/images/gallery/menu-dish-3.webp',
    prepTime: '30 Minutes',
    servings: '1 Serving',
    category: 'dinner',
  },
  {
    id: 4,
    name: 'Sesame Shrimp Bites',
    description: 'Lightly battered sesame shrimp with zesty dipping sauce and crisp greens.',
    price: '13.00',
    image: '/images/gallery/menu-dish-4.webp',
    prepTime: '25 Minutes',
    servings: '4 Servings',
    category: 'lunch',
  },
  {
    id: 5,
    name: 'Seafood Linguine',
    description: 'Tender pasta tossed in creamy white sauce with mixed seafood and herbs.',
    price: '19.00',
    image: '/images/gallery/menu-dish-5.webp',
    prepTime: '35 Minutes',
    servings: '2 Servings',
    category: 'lunch',
  },
  {
    id: 6,
    name: 'Steak & Veggie Medley',
    description: 'Juicy steak with cherry tomatoes, asparagus, and a side of herbed rice.',
    price: '26.00',
    image: '/images/gallery/menu-dish-6.webp',
    prepTime: '40 Minutes',
    servings: '1 Serving',
    category: 'dinner',
  },
]

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Brian Sanders',
    title: 'EXACTLY WHAT I NEEDED!',
    quote: 'I\'ve visited many places, but this one stood out. The flavors were well-balanced, and the plating was done with care. Staff was super polite and helpful throughout. I left full and happy, and already looking forward to my next visit!',
    avatar: '/images/gallery/about-3.webp',
    rating: 5,
  },
  {
    id: 2,
    name: 'Darrell Steward',
    title: 'ABSOLUTELY DELIGHTED!',
    quote: 'From the moment we walked in, everything felt just right. The team was welcoming, the food was rich in flavor, and the atmosphere made our evening extra special. We\'ll definitely make this our go-to spot moving forward. Loved every minute of it!',
    avatar: '/images/gallery/about-4.webp',
    rating: 5,
  },
  {
    id: 3,
    name: 'Jason Turner',
    title: 'LOVED EVERYTHING!',
    quote: 'The menu had great variety, and everything we tried was outstanding. The presentation was beautiful, and the ambiance made it even better. Truly a hidden gem with amazing service and even better food. Can\'t wait to return!',
    avatar: '/images/gallery/about-2.webp',
    rating: 5,
  },
  {
    id: 4,
    name: 'Nicole Allen',
    title: 'FLAVORFUL & FRESH!',
    quote: 'The ingredients tasted incredibly fresh, and you could tell everything was made with love. The space felt clean, modern, and cozy. Every dish had something special in it. Easily one of the best dining experiences I\'ve had in a long time!',
    avatar: '/images/gallery/food-side-1.webp',
    rating: 5,
  },
  {
    id: 5,
    name: 'Chris Doyle',
    title: 'JUST PERFECT!',
    quote: 'This place absolutely nailed it. Fast service, great presentation, and food that tasted like it came from a five-star kitchen. Everything from start to finish exceeded my expectations. I\'d gladly recommend this place to anyone who loves great food.',
    avatar: '/images/gallery/about-main.webp',
    rating: 5,
  },
  {
    id: 6,
    name: 'Laura Simmons',
    title: 'WONDERFUL TASTE!',
    quote: 'Every dish felt carefully prepared and full of flavor. The service was quick, and the staff made sure we were comfortable the whole time. It\'s rare to find this level of quality and care. We\'ll definitely be coming back again soon!',
    avatar: '/images/gallery/food-side-2.webp',
    rating: 5,
  },
]

export const locations: Location[] = [
  {
    id: 1,
    name: 'Downtown Montreal',
    address: '42 Rue de la Paix, Montreal, QC H2Y 1C4',
    phone: '(514) 555-0192',
    image: '/images/gallery/location-1.webp',
  },
  {
    id: 2,
    name: 'Old Port',
    address: '88 Rue Saint-Paul O, Montreal, QC H2Y 1Z5',
    phone: '(514) 555-0147',
    image: '/images/gallery/location-2.webp',
    tag: 'Visit Us',
  },
]

export const instagramImages = [
  '/images/gallery/instagram-1.webp',
  '/images/gallery/instagram-2.webp',
  '/images/gallery/instagram-3.webp',
  '/images/gallery/instagram-4.webp',
  '/images/gallery/instagram-5.webp',
  '/images/gallery/instagram-6.webp',
]

export const teamMembers: TeamMember[] = [
  { id: 1, name: 'Amelia Brooks', role: 'Food Stylist', image: '/images/gallery/about-4.webp' },
  { id: 2, name: 'Sophie Lane', role: 'Brand & Menu Curator', image: '/images/gallery/about-5.webp' },
  { id: 3, name: 'James Turner', role: 'Operations Lead', image: '/images/gallery/about-3.webp' },
  { id: 4, name: 'Liam Bennett', role: 'Head Chef', image: '/images/gallery/about-2.webp' },
  { id: 5, name: 'Ethan Ross', role: 'Creative Director', image: '/images/gallery/about-1.webp' },
  { id: 6, name: 'Noah Patel', role: 'Sous Chef', image: '/images/gallery/about-main.webp' },
]

export const processSteps: ProcessStep[] = [
  {
    id: 1,
    number: '1',
    title: 'Fresh First, Always',
    description: 'We handpick the best produce every morning. Every tomato, berry, and green leaf is checked for perfect ripeness and vibrant color. Only the freshest makes it to your table, guaranteed.',
  },
  {
    id: 2,
    number: '2',
    title: 'Flavor Leads Everything',
    description: 'Our recipes start with taste as the hero. We blend bold spices, rich sauces, and farm-grown vegetables to create dishes you\'ll crave every single day. Flavor is our top priority, always.',
  },
  {
    id: 3,
    number: '3',
    title: 'Generous Portions, Honest Pricing',
    description: 'You deserve meals that satisfy and prices that feel fair. Every plate is filled with hearty servings and prepared with care. No hidden fees, no shortcuts, just honest value in every bite.',
  },
  {
    id: 4,
    number: '4',
    title: 'Craft, Not Copy',
    description: 'Every dish we serve is made by real people who care about quality. We never follow trends for the sake of it. Every recipe is created in our kitchen with originality and passion.',
  },
]

export const timeline: TimelineEntry[] = [
  {
    id: 1,
    year: '2023',
    title: 'From Stove to Street',
    description: 'Bistora opened its doors on Rue de la Paix with a simple promise — bold flavors, honest ingredients, and a dining room that felt like home. Word spread fast, and within months every table was booked weeks in advance.',
    image: '/images/gallery/flavor-1.png',
  },
  {
    id: 2,
    year: '2024',
    title: 'Leveling Up',
    description: 'Riding the wave of sold-out evenings and glowing reviews, we expanded our kitchen team, launched a seasonal menu rotation, and opened our second location in the heart of the Old Port. The city had spoken — and we answered.',
    image: '/images/gallery/flavor-2.png',
  },
  {
    id: 3,
    year: '2025',
    title: 'The Brand Becomes a Bite',
    description: 'With a strong online presence, chef collaborations, and recognition from Montreal\'s top food guides, Bistora cemented its place in the city\'s dining scene. Now, we\'re planning to go beyond — new menus, new neighbourhoods, same bold soul.',
    image: '/images/gallery/flavor-3.png',
  },
]

export const jobOpenings: JobOpening[] = [
  { id: 1, title: 'Assistant restaurant manager', url: 'https://www.linkedin.com' },
  { id: 2, title: 'Restaurant operations supervisor', url: 'https://www.linkedin.com' },
  { id: 3, title: 'Kitchen safety inspector', url: 'https://www.linkedin.com' },
  { id: 4, title: 'Head cook', url: 'https://www.linkedin.com' },
  { id: 5, title: 'Senior floor staff', url: 'https://www.linkedin.com' },
]

export const howMadeFood = [
  {
    id: 1,
    title: 'PURE & WHOLESOME',
    description: 'We source the freshest local ingredients and craft every meal with care, giving you food that\'s pure, honest, and full of natural goodness you can truly taste.',
  },
  {
    id: 2,
    title: 'HANDCRAFTED WITH CARE',
    description: 'Every Bistora dish is handcrafted with passion — from precise preparation to final plating — bringing restaurant-level perfection to every single bite you enjoy.',
  },
  {
    id: 3,
    title: 'FRESH FLAVOR PACKED',
    description: 'We never compromise on freshness. Your meals are made to order, served hot and delicious, with bold flavors and farm-fresh ingredients in every forkful.',
  },
]

export const galleryImages = [
  '/images/gallery/menu-dish-1.webp',
  '/images/gallery/menu-dish-2.webp',
  '/images/gallery/menu-dish-3.webp',
  '/images/gallery/menu-dish-4.webp',
  '/images/gallery/menu-dish-5.webp',
  '/images/gallery/menu-dish-6.webp',
  '/images/gallery/behind-1.webp',
  '/images/gallery/behind-2.webp',
  '/images/gallery/behind-3.webp',
  '/images/gallery/behind-4.webp',
  '/images/gallery/about-1.webp',
  '/images/gallery/about-2.webp',
  '/images/gallery/about-3.webp',
  '/images/gallery/about-hero.webp',
  '/images/gallery/instagram-1.webp',
  '/images/gallery/instagram-2.webp',
  '/images/gallery/instagram-3.webp',
  '/images/gallery/instagram-4.webp',
  '/images/gallery/instagram-5.webp',
  '/images/gallery/instagram-6.webp',
]

export const openingHours = {
  weekday: 'Mon – Thu: 11 AM – 10 PM',
  saturday: 'Fri – Sat: 11 AM – 11 PM',
  sunday: 'Sun: 10 AM – 9 PM',
}

export const shopAddress = {
  line1: '42 Rue de la Paix,',
  line2: 'Montreal, QC H2Y 1C4',
}
