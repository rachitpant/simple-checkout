export interface HeroStory {
  eyebrow: string
  headline: string
  body: string
  ctaText: string
  ctaLink: string
  bgColor: string
  videoId: string
  thumbnailUrl: string
}

export interface ProductCard {
  name: string
  slug: string
  imageUrl: string
  highlightColor: string
}

export interface FeedItem {
  type: 'video' | 'article' | 'shop' | 'instagram'
  title: string
  subtitle?: string
  imageUrl: string
  link: string
  date?: string
  description?: string
  videoId?: string
  source?: string
  size: 'small' | 'medium' | 'large'
}

export interface TeamMember {
  name: string
  slug: string
  profilePic: string
  heroImage: string
  role: string
  hometown: string
  favoriteIngredient: string
  bio: string
  color: string
  accentColor: string
  editorialImages: string[]
  instagramHandle: string
  instagramImages: string[]
}

export interface NavLink {
  label: string
  to: string
}

// ---------------------------------------------------------------------------
// Salt & Pine — Seasonal Wood-fired Cooking, Portland OR
// ---------------------------------------------------------------------------

export const heroStory: HeroStory = {
  eyebrow: 'Now Open for Dinner',
  headline: 'Where Fire\nMeets Forest',
  body: 'Salt & Pine started as a wood-fired experiment on a concrete floor in industrial SE Portland. It\'s still that — same fire, same obsession with what the Pacific Northwest grows best.',
  ctaText: 'Order Online',
  ctaLink: '/order',
  bgColor: 'bg-sb-pale-green',
  videoId: 'XMfGreQrqoo',
  thumbnailUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80'
}

export const navLinks: NavLink[] = [
  { label: 'Our Story', to: '/about' },
  { label: 'Order', to: '/order' }
]

export const shopLink = {
  url: '/order',
  text: 'Order'
}

export const productCards: ProductCard[] = [
  {
    name: 'Wood-fired Lamb Chop',
    slug: 'lamb-chop',
    imageUrl: 'https://images.unsplash.com/photo-1555243896-c709bfa0b564?w=400&auto=format&fit=crop&q=80',
    highlightColor: '#a0522d'
  },
  {
    name: 'Dungeness Crab Bisque',
    slug: 'crab-bisque',
    imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&auto=format&fit=crop&q=80',
    highlightColor: '#e07b39'
  },
  {
    name: 'Smoked Beet & Goat Cheese',
    slug: 'beet-goat-cheese',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop&q=80',
    highlightColor: '#7B9971'
  },
  {
    name: 'Cast Iron Duck Breast',
    slug: 'duck-breast',
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&auto=format&fit=crop&q=80',
    highlightColor: '#c4a35a'
  },
  {
    name: 'Pine Nut Hazelnut Tart',
    slug: 'pine-nut-tart',
    imageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&auto=format&fit=crop&q=80',
    highlightColor: '#d4a35a'
  }
]

export const feedItems: FeedItem[] = [
  {
    type: 'video',
    title: 'Inside the Kitchen',
    subtitle: 'Behind the Line',
    imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&auto=format&fit=crop&q=80',
    link: '/features',
    date: '2026-05-28',
    description: 'A morning with Chef Marcus Webb, where the day starts at 5am with a delivery from Springwater Farm and ends three services later.',
    videoId: 'XMfGreQrqoo',
    size: 'large'
  },
  {
    type: 'article',
    title: 'The Foragers',
    subtitle: 'Spring Sourcing',
    imageUrl: 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=600&auto=format&fit=crop&q=80',
    link: '/about',
    date: '2026-05-15',
    description: 'How a loose network of Cascade foragers, coastal fishers, and Willamette Valley farmers became the backbone of every Salt & Pine plate.',
    size: 'medium'
  },
  {
    type: 'shop',
    title: 'Order Online',
    subtitle: 'Dinner Service',
    imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&auto=format&fit=crop&q=80',
    link: '/order',
    description: 'Dinner service Wednesday through Sunday. The menu changes with what\'s in season. Walk-ins welcome at the bar.',
    size: 'medium'
  },
  {
    type: 'instagram',
    title: '@saltandpine',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&auto=format&fit=crop&q=80',
    link: '#',
    source: 'instagram',
    date: '2026-06-01',
    size: 'small'
  },
  {
    type: 'video',
    title: 'Fire Season',
    subtitle: 'Chef\'s Table',
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
    link: '/about',
    date: '2026-04-22',
    description: 'What happens to a menu when the first fiddleheads arrive in April and the last summer tomatoes disappear in October.',
    videoId: 'dQw4w9WgXcQ',
    size: 'small'
  },
  {
    type: 'article',
    title: 'The Farmers Behind the Plate',
    subtitle: 'Local Sourcing',
    imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=800&auto=format&fit=crop&q=80',
    link: '/about',
    date: '2026-03-10',
    description: 'Meet the eight farms within 60 miles of Portland that supply the produce, proteins, and story behind every Salt & Pine menu.',
    size: 'large'
  }
]

export interface MenuCategory {
  name: string
  eyebrow: string
  description: string
  image: string
  color: string
  highlightStyle: string
}

export const menuCategories: MenuCategory[] = [
  {
    name: 'From the Fire',
    eyebrow: 'WOOD-FIRED',
    description: 'Everything passes over live alder wood. Lamb chops, duck breast, whole fish — cooked at the hearth and finished simply.',
    image: 'https://images.unsplash.com/photo-1555243896-c709bfa0b564?w=800&auto=format&fit=crop&q=80',
    color: 'text-sb-red',
    highlightStyle: 'headline-highlight-red'
  },
  {
    name: 'The Garden',
    eyebrow: 'VEGETABLES',
    description: 'Seasonal vegetables from Springwater Farm and Headwaters. Roasted, charred, or raw.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80',
    color: 'text-sb-pale-green',
    highlightStyle: 'headline-highlight-pale-green'
  },
  {
    name: 'Something Sweet',
    eyebrow: 'DESSERTS',
    description: 'Willamette hazelnuts, Oregon honey, seasonal fruit. Two or three choices. Always.',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&auto=format&fit=crop&q=80',
    color: 'text-sb-gold',
    highlightStyle: 'headline-highlight-gold'
  },
  {
    name: 'Natural Wine',
    eyebrow: 'CELLAR',
    description: 'Oregon-focused, biodynamic and natural. A few outsiders we can\'t resist.',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&auto=format&fit=crop&q=80',
    color: 'text-sb-purple',
    highlightStyle: 'headline-highlight-red'
  },
  {
    name: 'Starters',
    eyebrow: 'SMALL PLATES',
    description: 'Order two or three. Smoked beet, crab bisque, wood-roasted bone marrow.',
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&auto=format&fit=crop&q=80',
    color: 'text-sb-sky-blue',
    highlightStyle: 'headline-highlight-sky-blue'
  },
  {
    name: 'The Bar',
    eyebrow: 'WALK-INS WELCOME',
    description: 'Cocktails built around local spirits. Walk-in seating from 5pm.',
    image: 'https://images.unsplash.com/photo-1574096079513-d8259312b785?w=800&auto=format&fit=crop&q=80',
    color: 'text-white',
    highlightStyle: 'headline-highlight-sky-blue'
  }
]

export const teamMembers: TeamMember[] = [
  {
    name: 'Marcus Webb',
    slug: 'marcus-webb',
    profilePic: 'https://images.unsplash.com/photo-1583394293214-57f4eff7e3c7?w=400&auto=format&fit=crop&q=80',
    heroImage: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&auto=format&fit=crop&q=80',
    role: 'Executive Chef & Founder',
    hometown: 'Astoria, Oregon',
    favoriteIngredient: 'Morel mushrooms',
    bio: 'Marcus Webb grew up on the Oregon coast watching his grandmother process alder-smoked salmon. He spent a decade in fine dining kitchens across San Francisco and London before returning to Portland to open Salt & Pine in 2019. His cooking resists categorization — too precise for rustic and too honest for fine dining. The through line is fire: every dish passes over live wood at some point. He works directly with eight farms within 60 miles, changing the menu as often as they change what they grow.',
    color: '#338022',
    accentColor: '#f4e372',
    editorialImages: [
      'https://images.unsplash.com/photo-1605478371310-a9f1e96b4ff4?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80'
    ],
    instagramHandle: '@marcuswebb_chef',
    instagramImages: [
      'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1555243896-c709bfa0b564?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop&q=80'
    ]
  },
  {
    name: 'Soo-Jin Park',
    slug: 'soojin-park',
    profilePic: 'https://images.unsplash.com/photo-1607631568010-a87245c0daf8?w=400&auto=format&fit=crop&q=80',
    heroImage: 'https://images.unsplash.com/photo-1530062845289-9109b2c9c868?w=1200&auto=format&fit=crop&q=80',
    role: 'Pastry Chef',
    hometown: 'Eugene, Oregon',
    favoriteIngredient: 'Willamette hazelnuts',
    bio: 'Soo-Jin Park joined Salt & Pine in 2020 after four years running the pastry program at a Michelin-starred restaurant in Chicago. Back in the Pacific Northwest, she works with what grows here: Willamette Valley hazelnuts, Cascade berries, Oregon honey. Her desserts share Marcus\'s obsession with restraint — one or two clear flavors, never more, executed without compromise.',
    color: '#33157f',
    accentColor: '#cffa26',
    editorialImages: [
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&auto=format&fit=crop&q=80'
    ],
    instagramHandle: '@soojin.bakes',
    instagramImages: [
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&auto=format&fit=crop&q=80'
    ]
  }
]
