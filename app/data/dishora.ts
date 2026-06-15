export interface MenuItem {
  name: string
  price: string
  image: string
  category: string
}

export interface Testimonial {
  name: string
  image: string
  title: string
  text: string
  rating: number
}

export interface DrinkItem {
  name: string
  price: string
  image: string
}

export interface BlogPost {
  category: string
  date: string
  title: string
  image: string
  slug: string
}

export const brandName = 'Dishora'
export const brandTagline = "LET'S TASTE OF CATERING!"
export const brandDescription = 'At Dishora, great food is more than a meal—it\'s an experience. Crafted with fresh ingredients and served with genuine hospitality, every visit is designed to be memorable, whether for coffee, brunch, or dinner.'

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'ORDER', href: '/order' },
  { label: 'ABOUT US', href: '/about' },
]

export const signatureDishes: MenuItem[] = [
  { name: '1. MAIN DISHES', price: '', image: '/images/signature-dishes-1.avif', category: 'main' },
  { name: '2. BEVERAGE', price: '', image: '/images/signature-dishes-2.avif', category: 'beverage' },
  { name: '3. DELICIOUS DESSERTS', price: '', image: '/images/signature-dishes-3.avif', category: 'desserts' },
  { name: '4. SOUP & NOODLES', price: '', image: '/images/signature-dishes-4.avif', category: 'soup' },
  { name: '5. Tekka Maki', price: '', image: '/images/signature-dishes-5.avif', category: 'sushi' },
  { name: '6. Tsunami Roll', price: '', image: '/images/signature-dishes-6.avif', category: 'sushi' },
  { name: '7. Chicken Tikka Masala', price: '', image: '/images/signature-dishes-7.avif', category: 'main' },
]

export const breakfastMenu: MenuItem[] = [
  { name: 'Eggs Benedict', price: '$18.00', image: '/images/menu-wrap.avif', category: 'breakfast' },
  { name: 'Avocado Toast', price: '$14.00', image: '/images/menu-sushi.avif', category: 'breakfast' },
  { name: 'Smoked Salmon Bagel', price: '$20.00', image: '/images/menu-steak.avif', category: 'breakfast' },
]

export const lunchMenu: MenuItem[] = [
  { name: 'Chicken Pieces', price: '$11.99', image: '/images/menu-chicken-wrap.avif', category: 'lunch' },
  { name: 'Spicy Tuna Nigiri', price: '$16.00', image: '/images/menu-roast-chicken.avif', category: 'lunch' },
  { name: 'Teriyaki Salmon', price: '$20.00', image: '/images/menu-steak-beans.avif', category: 'lunch' },
]

export const dinnerTopMenu: MenuItem[] = [
  { name: 'Chicken Tacos', price: '$16.00', image: '/images/menu-tacos.avif', category: 'dinner' },
  { name: 'Spicy Tuna Nigiri', price: '$20.00', image: '/images/menu-toast.avif', category: 'dinner' },
  { name: 'Sakura Mocktail', price: '$56.00', image: '/images/menu-steak.avif', category: 'dinner' },
]

export const dinnerBottomMenu: MenuItem[] = [
  { name: 'Jajangmyeon', price: '$10.00', image: '/images/menu-noodles.avif', category: 'dinner' },
  { name: 'Roasted Lamb Chops', price: '$38.00', image: '/images/menu-roast-platter.avif', category: 'dinner' },
  { name: 'Wagyu Beef Tartare', price: '$32.00', image: '/images/menu-steak-beans.avif', category: 'dinner' },
]

export const signatureDrinks: DrinkItem[] = [
  { name: '1. Strawberry Citrus Bliss', price: '$11.99', image: '/images/drink-1.avif' },
  { name: '2. Lychee Elderflower Spritz', price: '$10.99', image: '/images/drink-2.avif' },
  { name: '3. Espresso Martini', price: '$14.99', image: '/images/drink-3.avif' },
  { name: '4. Ginger Peach Soda', price: '$5.99', image: '/images/drink-4.avif' },
  { name: '5. Smoked Old Fashioned', price: '$13.99', image: '/images/drink-5.avif' },
  { name: '6. Mint Cucumber Fizz', price: '$5.99', image: '/images/drink-6.avif' },
  { name: '7. Yuzu Whisky Sour', price: '$13.99', image: '/images/drink-7.avif' },
  { name: '8. Hibiscus Paloma', price: '$12.99', image: '/images/drink-8.avif' },
]

export const testimonials: Testimonial[] = [
  {
    name: 'Floyd Miles',
    image: '/images/client-1.avif',
    title: 'Exceptional Service & Amazing Food!',
    text: '"The restaurant is very clean, food is amazing and servers very attentive. You will not regret eating here."',
    rating: 5,
  },
  {
    name: 'Guy Hawkins',
    image: '/images/client-2.avif',
    title: 'Consistently Delicious, Every Time',
    text: '"Inassuming on the outside, GORGEOUS on the inside. I was dining alone and it was just stellar."',
    rating: 5,
  },
  {
    name: 'Annette Black',
    image: '/images/client-3.avif',
    title: 'Simple Outside, Exceptional Inside',
    text: '"The restaurant is very clean, food is amazing and servers very attentive. You will not regret eating here."',
    rating: 5,
  },
  {
    name: 'Esther Howard',
    image: '/images/client-4.avif',
    title: 'Incredible Taste, Every Dish!',
    text: '"I had some of the best Japani food around… Tandoori Chicken, Rogan Josh — everything was incredible."',
    rating: 5,
  },
  {
    name: 'Kristin Watson',
    image: '/images/client-5.avif',
    title: 'Exceptional Service & Amazing Food!',
    text: '"The restaurant is very clean, food is amazing and servers very attentive. You will not regret eating here."',
    rating: 5,
  },
]

export const blogPosts: BlogPost[] = [
  {
    category: 'RESTAURANT',
    date: 'January 13, 2026',
    title: 'PAIRING PERFECTION DISCOVERING THE PERFECT DRINK TO COMPLEMENT ANY MEAL DELIGHT',
    image: '/images/blog-1.avif',
    slug: 'pairing-perfection',
  },
  {
    category: "CHEF'S KITCHEN",
    date: 'January 13, 2026',
    title: "Behind the Scenes A Complete Look Inside a Chef's Busy Daily Routine In the kitchen",
    image: '/images/blog-2.avif',
    slug: 'behind-the-scenes',
  },
]

export const footerImages = [
  '/images/footer-1.avif',
  '/images/footer-2.avif',
  '/images/footer-3.avif',
  '/images/footer-4.avif',
]

export const heroMarqueeImages = [
  '/images/hero-marque-1.avif',
  '/images/hero-marque-2.avif',
  '/images/hero-marque-3.avif',
  '/images/hero-marque-4.avif',
]

export const openingHours = ['7:00 AM', '8:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM']
