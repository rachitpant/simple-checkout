export interface FeaturedProduct {
  name: string
  price: string
  region: string
  image: string
}

export interface Collection {
  name: string
  image: string
}

export interface AboutCard {
  title: string
  description: string
  image: string
}

export interface BlogPost {
  title: string
  excerpt: string
  date: string
  image: string
  slug: string
}

export const brandName = 'Grove'
export const tagline = 'Seasonal. Local. Simple.'
export const description = 'A farm-to-table kitchen in SE Portland. We cook with what\'s in season, sourced from farms we know by name.'

export const heroImage = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1800&q=80'
export const heroShadowImage = ''

export const featuredProducts: FeaturedProduct[] = [
  {
    name: 'Wood-Roasted Half Chicken',
    price: 'Seasonal',
    region: 'Pacific Northwest',
    image: 'https://images.unsplash.com/photo-1587135941948-670b381f08ce?w=600&q=80',
  },
  {
    name: 'Market Grain Bowl',
    price: 'Seasonal',
    region: 'Sauvie Island',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80',
  },
  {
    name: 'Roasted Root Vegetable Plate',
    price: 'Seasonal',
    region: 'Gathering Together Farm',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80',
  },
]

export const collections: Collection[] = [
  {
    name: 'Small Plates',
    image: 'https://images.unsplash.com/photo-1541014741259-de529411b96a?w=400&q=80',
  },
  {
    name: 'Mains',
    image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=400&q=80',
  },
  {
    name: 'Grain & Sides',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&q=80',
  },
  {
    name: 'Soups & Broths',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80',
  },
  {
    name: 'Natural Wine',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80',
  },
  {
    name: 'House Drinks',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80',
  },
]

export const aboutCards: AboutCard[] = [
  {
    title: 'Local Sourcing',
    description: 'We buy from Sauvie Island farms and Gathering Together. We know the farmers, the fields, and the harvest dates.',
    image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&q=80',
  },
  {
    title: 'Seasonal Menu',
    description: 'The menu changes with what\'s available. Some weeks we have morels. Some weeks we have nothing but brassicas. That\'s the point.',
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=800&q=80',
  },
  {
    title: 'Wood-Fire Kitchen',
    description: 'Everything that can be cooked over wood, is. It adds a layer of flavor that gas doesn\'t give you and never will.',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  },
  {
    title: 'No Shortcuts',
    description: 'We make our own stocks, ferments, and sauces. Not because it\'s trendy, but because it tastes better.',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
  },
]

export const craftedImage = 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1400&q=80'
export const craftedOverlay = ''

export const newsletterImage = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80'

export const blogPosts: BlogPost[] = [
  {
    title: 'What we\'re cooking this week',
    excerpt: 'First morels of the season showed up Tuesday. Here\'s what we\'re doing with them.',
    date: 'June 3, 2026',
    image: 'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?w=600&q=80',
    slug: 'cooking-this-week',
  },
  {
    title: 'A visit to Adelmann\'s Farm',
    excerpt: 'We drove out to Silverton last month. Here\'s what we brought back and why it matters.',
    date: 'May 18, 2026',
    image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&q=80',
    slug: 'adelmanns-farm-visit',
  },
  {
    title: 'On fermenting with what you have',
    excerpt: 'Last fall\'s surplus became this spring\'s ferments. Nothing goes to waste in a seasonal kitchen.',
    date: 'April 30, 2026',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80',
    slug: 'fermentation-in-a-seasonal-kitchen',
  },
]

export const footerImage = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80'

export const logoSvg = ''
