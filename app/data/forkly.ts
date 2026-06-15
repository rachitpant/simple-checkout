export interface MenuItem {
  name: string
  description: string
  price: string
  image: string
}

export interface PartyCard {
  title: string
  description: string
  image: string
  color: 'yellow' | 'peach' | 'green'
}

export interface Testimonial {
  text: string
  image: string
  rating: number
}

export interface GalleryImage {
  src: string
  alt: string
  rotated?: boolean
}

export interface AboutCard {
  icon: string
  title: string
  description: string
}

export interface Stat {
  value: string
  label: string
}

export const brandName = 'Forkly'
export const tagline = 'Fries speak louder@'
export const heroDescription = 'Craving something delicious? Forkly brings you the tastiest dishes, curated from the best chefs and local favorites.'

export const menuItems: MenuItem[] = [
  { name: 'Chicken wings', description: 'Crispy on the outside, juicy inside — tossed in your choice of sauce', price: '$14.00', image: '/images/forkly/hero-banner.avif' },
  { name: 'Chicken Grill', description: 'Free-range chicken, marinated and char-grilled over open flame', price: '$22.00', image: '/images/forkly/hero-3.png' },
]

export const products: MenuItem[] = [
  { name: 'Tuna salad', description: '', price: '$ 40.00 USD', image: '/images/forkly/product-1.avif' },
  { name: 'Vegetable Maki', description: '', price: '$ 27.00 USD', image: '/images/forkly/product-2.avif' },
  { name: 'Seaweed Salad', description: '', price: '$ 17.49 USD', image: '/images/forkly/product-3.avif' },
  { name: 'White Miso Soup', description: '', price: '$ 15.00 USD', image: '/images/forkly/product-4.avif' },
  { name: 'Best Tuna Salad', description: '', price: '$ 24.00 USD', image: '/images/forkly/product-5.avif' },
  { name: 'Best Pizza', description: '', price: '$ 70.00 USD', image: '/images/forkly/product-6.avif' },
]

export const partyCards: PartyCard[] = [
  {
    title: 'New Year Party',
    description: 'Celebrate the new year with sizzling food, festive drinks, and a lively atmosphere that makes every moment special.',
    image: '/images/forkly/party-1.avif',
    color: 'yellow',
  },
  {
    title: 'Success Party',
    description: 'Toast your achievements with friends, enjoy fresh grills, and make your milestone truly unforgettable.',
    image: '/images/forkly/party-2.avif',
    color: 'peach',
  },
  {
    title: 'Kitty Party',
    description: 'Gather your group for laughter, tasty bites, and a cozy setting that keeps the fun going all day.',
    image: '/images/forkly/party-3.avif',
    color: 'green',
  },
]

export const testimonials: Testimonial[] = [
  {
    text: "I've tried pizza all over the city, but Forkly's wood-fired crust is something else. The toppings taste fresh, the cheese melts perfectly, and the smoky flavor gives it a homemade touch. Even when I order delivery, the quality stays the same, which is rare. Easily my favorite pizza spot now.",
    image: '/images/forkly/testimonial-1.png',
    rating: 5,
  },
  {
    text: "We ordered a mix of wings, fries, and pizza for a family night, and every single dish was a hit. The wings were perfectly crispy without being greasy, the fries stayed crunchy, and the pizza was still hot and full of flavor. The staff went out of their way to make sure our order was just right. You can tell they really care about their food and customers.",
    image: '/images/forkly/testimonial-1.png',
    rating: 5,
  },
  {
    text: "The first thing you notice when you walk into Forkly is the amazing smell from the grill. I had the grilled chicken with sides, and it was juicy, flavorful, and cooked to perfection. The place is small, but it feels warm and welcoming, almost like eating at a friend's house. It's the kind of spot you want to keep coming back to.",
    image: '/images/forkly/testimonial-2.avif',
    rating: 5,
  },
  {
    text: "Honestly, Forkly has become my comfort food spot. The service is always friendly, the delivery is reliable, and the food tastes like it's made with care. The loaded fries are a guilty pleasure I can't resist, and the pizza hits that balance of light and satisfying. It feels like real food, not fast food.",
    image: '/images/forkly/testimonial-2.avif',
    rating: 5,
  },
  {
    text: "I stumbled on Forkly while looking for something quick, and I've been hooked ever since. Their menu has just enough variety without being overwhelming, and everything tastes fresh. The prices are fair, especially for the quality, and the portions leave you full. It's the kind of local place you want to tell your friends about.",
    image: '/images/forkly/testimonial-3.png',
    rating: 5,
  },
]

export const galleryImages: GalleryImage[] = [
  { src: '/images/forkly/hero-3.png', alt: 'food' },
  { src: '/images/forkly/hero-1.png', alt: 'food' },
  { src: '/images/forkly/cta-2.png', alt: 'food', rotated: true },
  { src: '/images/forkly/cta-1.png', alt: 'food', rotated: true },
  { src: '/images/forkly/pd-3-gallery.avif', alt: 'food' },
  { src: '/images/forkly/pd-2-gallery.avif', alt: 'food', rotated: true },
]

export const cookingTabs = ['Sear', 'Fry', 'Grill', 'Roast', 'Back', 'Garnish', 'Knead']

export const tabImages: Record<string, string> = {
  Sear: '/images/forkly/hero-3.png',
  Fry: '/images/forkly/hero-1.png',
  Grill: '/images/forkly/cta-2.png',
  Roast: '/images/forkly/cta-1.png',
  Back: '/images/forkly/testimonial-3.png',
  Garnish: '/images/forkly/pd-5.png',
  Knead: '/images/forkly/pd-3-gallery.avif',
}

export const aboutCards: AboutCard[] = [
  { icon: '/images/forkly/card-1.svg', title: 'Happy customers', description: 'We love seeing smiles at every table. Thousands of guests trust Forkly for fresh, tasty meals that feel like home.' },
  { icon: '/images/forkly/card-2.svg', title: 'Impressive flavors', description: 'From smoky grills to wood-fired pizzas, every bite is made to impress. Bold flavors, fresh ingredients, and a touch of fire.' },
  { icon: '/images/forkly/card-3.svg', title: 'The best food', description: 'Quality comes first. We use fresh produce, premium meats, and handpicked spices to serve food that speaks for itself.' },
  { icon: '/images/forkly/card-4.svg', title: 'We listen to you', description: 'Your feedback makes us better. Tell us what you love (or what we can improve), and we\'ll make every visit even more special.' },
]

export const stats: Stat[] = [
  { value: '400+', label: 'Happy guests seated' },
  { value: '99%', label: 'Customer satisfaction rate' },
  { value: '4.9★', label: 'Average guest rating' },
]

export const footerLinks = {
  pages: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Order Online', href: '/order' },
  ],
  social: [
    { label: 'Facebook', href: 'https://www.facebook.com/' },
    { label: 'Instagram', href: 'https://www.instagram.com/' },
    { label: 'Twitter', href: 'https://x.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  ],
}
