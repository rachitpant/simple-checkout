export interface Testimonial {
  id: number;
  name: string;
  quote: string;
  rating: number;
  image?: string;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  image?: string;
}

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

export const heroData = {
  titleLine1: 'Pure Sips,',
  titleHighlight: 'Straight',
  titleLine2: "From Nature's Can!",
  primaryCta: 'Explore products',
  secondaryCta: 'Learn more',
};

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Shop', href: '/order' },
  { label: 'Features', href: '/features' },
];

export const ctaSection = {
  title: 'Where the freshness meets convenience in every sip!',
  description: 'At Jucier, we believe that real refreshment comes from nature. Our juices are crafted using 100% natural ingredients, bursting with the authentic flavors of fresh fruits — no additives, no artificial nonsense. Whether you\'re on the go or relaxing at home, each can delivers the perfect blend of taste and energy.',
  cta: 'Explore products',
};

export const summerSection = {
  title: 'Perfect summer juices try the sampler',
  description: 'Embark on a journey where freshness meets convenience in every meticulously crafted sip. Our natural ingredients with the ease of accessibility — just clean refreshment made for your lifestyle.',
  cta: 'Shop now',
};

export const productHighlights = [
  { name: 'Apple juice', color: 'bg-lime' },
  { name: 'Blueberry juice', color: 'bg-sky' },
  { name: 'Dragonfruit juice', color: 'bg-lavender' },
];

export const productFeatures = [
  { label: 'Gluten free product', position: 'left' },
  { label: 'Zero calories sugar', position: 'left' },
  { label: 'Lightly carbonated', position: 'right' },
  { label: 'No artificial sweetness', position: 'right' },
];

export const testimonials: Testimonial[] = [
  {
    id: 0,
    name: 'Morgan Hayes',
    quote: 'So fresh it tastes like I squeezed it myself. Perfectly tangy with just the right sweetness — my morning must-have full of energatic',
    rating: 5,
    image: '/images/jucier/author-img-01.jpg',
  },
  {
    id: 1,
    name: 'Taylor Morgan',
    quote: 'Tastes just like freshly squeezed oranges — zesty, bright, and full of life. You can tell it\'s the real deal, not from concentrate.',
    rating: 5,
    image: '/images/jucier/author-img-03.avif',
  },
  {
    id: 2,
    name: 'Casey Rivers',
    quote: 'This strawberry juice is perfectly sweet with a smooth, fruity finish. It\'s like sipping summer in a glass! I love how natural it tastes, not too sugary.',
    rating: 5,
    image: '/images/jucier/author-img-02.avif',
  },
  {
    id: 3,
    name: 'Sarah Thompson',
    quote: 'Tropical and tangy with just the right amount of sweetness. The pineapple flavor is super refreshing and instantly lifts my mood.',
    rating: 5,
    image: '/images/jucier/author-img-04.avif',
  },
  {
    id: 4,
    name: 'Jessica Williams',
    quote: 'So crisp and clean — like biting into a fresh apple. Not overly sweet, just really smooth and refreshing. My kids and I both love it!',
    rating: 5,
    image: '/images/jucier/author-img-05.avif',
  },
  {
    id: 5,
    name: 'Avery Stone',
    quote: 'Rich, and bursting with mango flavor. It\'s like a tropical dessert in a bottle, but still feels healthy. Easily one of the best mango juices I\'ve tried.',
    rating: 5,
    image: '/images/jucier/author-img-03.avif',
  },
  {
    id: 6,
    name: 'John Snow',
    quote: 'Deep, juicy grape flavor that\'s bold but not too sweet. Tastes natural, like it came straight from the vineyard. So good chilled with ice.',
    rating: 5,
    image: '/images/jucier/author-img-02.avif',
  },
];

export const teamMembers: TeamMember[] = [
  { id: 1, name: 'Armento Jordon', role: 'President' },
  { id: 2, name: 'Georgia Belly', role: 'Founder' },
  { id: 3, name: 'Cyanic Fredom', role: 'Co-Founder' },
];

export const aboutStory = {
  title: 'Our story',
  subtitle: 'Bringing pure, natural goodness to every sip since 2019',
  description: 'Juicier began with a simple idea: to bring real fruit, real flavor, and real refreshment into everyday life, one can at a time. What started as a small passion for natural, healthy juice blends has grown into a vibrant brand dedicated to freshness, wellness, and sustainability. Our juices are crafted from handpicked fruits, carefully blended to retain nutrients and capture that just-squeezed flavor. Whether you\'re fueling your morning or refreshing your afternoon, every sip is packed with care and intention.',
};

export const naturalFeatures: Feature[] = [
  {
    icon: 'leaf',
    title: 'Plant-based & all-Natural',
    description: 'From nature to you 100% vegan 100% real Purely natural proudly.',
  },
  {
    icon: 'heart',
    title: 'Wholesome Organic Sweetness',
    description: 'All-natural goodness, backed by vegan certification approved.',
  },
  {
    icon: 'zap',
    title: 'Low in calories, high in nutrients',
    description: '100% Certified vegan, completely natural just as it should be.',
  },
];

export const marqueeItems = [
  'Probiotic',
  'No added sugar',
  'No artificial flavouring',
  'No additives',
  'Low calories',
];

export const shopCtaSection = {
  title: 'Feel the zing! orange blast just landed now!',
  features: [
    'No artificial sweetness',
    'No preservatives added',
    '100% natural ingredients',
  ],
  cta: 'View all juices',
};

export const productStrip = [
  { name: 'Blueberry juice', image: '/images/jucier/product-08.avif' },
  { name: 'Dragonfruit juice', image: '/images/jucier/product-09.png' },
  { name: 'Grapes juice', image: '/images/jucier/product-03.avif' },
  { name: 'Lemon juice', image: '/images/jucier/product-01.avif' },
  { name: 'Lime juice', image: '/images/jucier/product-05.avif' },
];

export const featuredProducts = [
  { name: 'Apple juice', image: '/images/jucier/product-10.png', color: 'bg-pink' },
  { name: 'Blueberry juice', image: '/images/jucier/product-08.avif', color: 'bg-sky' },
  { name: 'Dragonfruit juice', image: '/images/jucier/product-09.png', color: 'bg-lavender' },
];

export const instagramSection = {
  title: 'The crispness of freshness',
  cta: 'Shop now',
  images: [
    '/images/jucier/insta-fid-01.avif',
    '/images/jucier/insta-fid-02.avif',
    '/images/jucier/insta-fid-03.avif',
    '/images/jucier/insta-fid-04.avif',
  ],
};

export const footerData = {
  links: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Shop', href: '/order' },
    { label: 'Features', href: '/features' },
  ],
  contact: {
    address: ['55 Queen Street East', 'Toronto, ON M5C 1R6'],
    phone: '+1 (647) 555-0143',
    email: 'hello@jucier.com',
  },
  social: [
    { label: 'Facebook', href: '#' },
    { label: 'Twitter', href: '#' },
    { label: 'Instagram', href: '#' },
  ],
  hours: {
    title: 'Opening hours',
    schedule: [
      'Mon–Fri: 7am–8pm',
      'Sat–Sun: 8am–7pm',
    ],
  },
};

export const newsletter = {
  title: 'Stay Fresh, Stay Juicy',
  subtitle: 'Get the latest on new flavors and exclusive deals.',
  placeholder: 'Enter your email',
  cta: 'Subscribe',
};
