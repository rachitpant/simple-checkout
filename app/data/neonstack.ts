export interface NavLink {
  label: string
  to: string
}

export interface HeroData {
  title: string
  subtitle: string
  ctaText: string
  ctaLink: string
  videoQuote: string
  videoCtaText: string
}

export interface Feature {
  id: string
  title: string
  description: string
}

export interface Product {
  id: string
  name: string
  description: string
  ctaText: string
  ctaLink: string
}

export interface FeatureCard {
  icon: string
  title: string
  description: string
}

export interface Testimonial {
  id: number
  quote: string
  name: string
  role: string
  company: string
}

export interface BlogPost {
  id: number
  title: string
  excerpt: string
  category: string
  date: string
  link: string
}

export interface FAQ {
  question: string
  answer: string
}

export interface FooterLink {
  label: string
  href: string
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

export const navLinks: NavLink[] = [
  { label: 'Our Story', to: '/about' },
  { label: 'Order', to: '/order' }
]

export const heroData: HeroData = {
  title: 'Portland\'s boldest smash burger',
  subtitle: 'Hand-pressed patties, never frozen beef, and a crispy sear you can hear from the street. Open late, every night.',
  ctaText: 'Order Now',
  ctaLink: '/order',
  videoQuote: 'See how we build the perfect stack — from grind to bun.',
  videoCtaText: 'Watch it happen'
}

export const features: Feature[] = [
  {
    id: 'the-smash',
    title: 'The smash',
    description: 'We press every patty hard onto a 700°F flat-top until the edges crinkle and the crust is locked in. That\'s the only way to get the sear that makes a smash burger what it is.'
  },
  {
    id: 'fresh-never-frozen',
    title: 'Fresh, never frozen',
    description: 'Beef delivered daily from a family ranch in Silverton, Oregon. Ground fresh every morning. We don\'t freeze it, we don\'t hold it — we cook it the day it arrives.'
  },
  {
    id: 'the-sauce',
    title: 'The sauce',
    description: 'Our house sauce has been tweaked 47 times. It\'s tangy, it\'s got heat, and it pulls everything on the bun together. We\'re not sharing the recipe.'
  },
  {
    id: 'the-bun',
    title: 'The bun',
    description: 'Brioche buns baked fresh by Little T Baker in SE Portland. Toasted face-down on the griddle every single order. Soft, slightly sweet, structurally committed to the task.'
  }
]

export const products: Product[] = [
  {
    id: 'the-stack',
    name: 'The Stack',
    description: 'Double smash patty, American cheese, house sauce, crispy onions, pickles, brioche bun. The one that started it all.',
    ctaText: 'Order The Stack',
    ctaLink: '/order'
  },
  {
    id: 'the-beast',
    name: 'The Beast',
    description: 'Triple patty, bacon jam, smoked cheddar, jalapeño aioli, beer-battered onion ring, brioche bun. Not for the faint of heart.',
    ctaText: 'Order The Beast',
    ctaLink: '/order'
  }
]

export const featureCards: FeatureCard[] = [
  {
    icon: 'flame',
    title: '700° flat-top',
    description: 'Our griddle runs hotter than most kitchens dare. That temperature is what creates the crust — no crust, no smash burger.'
  },
  {
    icon: 'truck',
    title: 'Daily delivery',
    description: 'Beef in at 8am, doors open at 11am. We don\'t carry overnight stock. If we sell out, we sell out — that\'s just how it works.'
  },
  {
    icon: 'clock',
    title: 'Open until 2am',
    description: 'We\'re the best burger in Portland at midnight. Whether you\'re ending a shift or starting a night out, the griddle stays hot.'
  }
]

export const testimonials: Testimonial[] = [
  {
    id: 1,
    quote: 'I\'ve eaten at every smash burger spot in the city. Neon Stack isn\'t even in the same conversation — it\'s a different category.',
    name: 'Marcus T.',
    role: 'Regular',
    company: 'Eater PDX'
  },
  {
    id: 2,
    quote: 'The crust on these patties is genuinely insane. I drove from Beaverton twice in one week. No regrets.',
    name: 'Priya K.',
    role: 'Verified customer',
    company: ''
  },
  {
    id: 3,
    quote: 'Came in at 1am on a Friday. Line was out the door. Waited 20 minutes. Completely worth it. I\'d do it again tonight.',
    name: 'Jordan W.',
    role: 'Late-night regular',
    company: ''
  }
]

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    title: 'We added a crispy chicken stack — here\'s why it took us two years',
    excerpt: 'Fried chicken is easy to mess up. We wanted a bird that could hold the same sauce, same bun, same standard as the beef. It took 26 test runs and one very honest focus group to get there.',
    category: 'New menu',
    date: 'May 2026',
    link: '/about'
  },
  {
    id: 2,
    title: 'The ranch in Silverton that supplies our beef',
    excerpt: 'Bard Family Farms has been running cattle in the Willamette Valley for four generations. We visited in March. Here\'s what we found.',
    category: 'Sourcing',
    date: 'April 2026',
    link: '/about'
  },
  {
    id: 3,
    title: 'Summer hours are here — we\'re open earlier on weekends',
    excerpt: 'Starting June 1st, doors open at 10am Saturday and Sunday. Smash burgers for brunch is a thing now. You\'re welcome.',
    category: 'Hours',
    date: 'June 2026',
    link: '/about'
  }
]

export const faqs: FAQ[] = [
  {
    question: 'Do you take reservations?',
    answer: 'We don\'t do reservations — we\'re counter service, walk-in only. Busy times are Friday and Saturday 8–11pm. If there\'s a wait, it moves fast.'
  },
  {
    question: 'Can I order online for pickup?',
    answer: 'Yes. Place your order on this site, pick a pickup window, and we\'ll have it ready. We don\'t do third-party delivery — we want the burger to reach you hot.'
  },
  {
    question: 'Is there a vegetarian option?',
    answer: 'Yes — the Veggie Stack uses a smashed portobello and white bean patty. Same flat-top, same sauce, same bun. It\'s actually really good.'
  },
  {
    question: 'What are your hours?',
    answer: 'Monday–Thursday 11am–midnight. Friday–Saturday 11am–2am. Sunday noon–11pm. Summer weekend hours: 10am Saturday and Sunday.'
  }
]

export const footerSections: FooterSection[] = [
  {
    title: 'Menu',
    links: [
      { label: 'Burgers', href: '/order' },
      { label: 'Sides', href: '/order' },
      { label: 'Drinks', href: '/order' },
      { label: 'Catering', href: '/about' }
    ]
  },
  {
    title: 'Info',
    links: [
      { label: 'Our story', href: '/about' },
      { label: 'Hours & location', href: '/about' },
      { label: 'Catering inquiry', href: '/about' },
      { label: 'Contact', href: '/about' }
    ]
  },
  {
    title: 'Order',
    links: [
      { label: 'Order pickup', href: '/order' },
      { label: 'My account', href: '/account' },
      { label: 'Order status', href: '/order-status' },
      { label: 'FAQ', href: '/#faq' }
    ]
  }
]

export const newsletter = {
  title: 'Get the drop on new menu items',
  subtitle: '',
  placeholder: 'Enter your email',
  cta: 'Subscribe'
}

export const shopLink = {
  url: '/order',
  text: 'Order'
}

export const ctaBanner = {
  title: 'Come eat something worth talking about',
  subtitle: 'SE Portland. Open late. Parking in the back.'
}
