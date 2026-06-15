export interface Room {
  name: string;
  description: string;
  size: string;
  view: string;
  bed: string;
  price: string;
  image: string;
  slug: string;
}

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

export interface Experience {
  title: string;
  description: string;
  image: string;
}

export interface BlogPost {
  date: string;
  title: string;
  excerpt: string;
  image: string;
  slug: string;
}

export interface Testimonial {
  quote: string;
  title: string;
  author: string;
  location: string;
  avatar: string;
}

export const brandName = 'Graandline';
export const tagline = 'Experience Timeless Fine Dining';

export const heroRoom: Room = {
  name: "Chef's Tasting Menu",
  description: 'A nine-course journey through seasonal ingredients and bold technique.',
  size: 'Seats 2–6',
  view: 'Wine pairing available',
  bed: 'Chef-curated',
  price: '$185 / person',
  image: '/images/graandline/hero-room.png',
  slug: 'chefs-tasting-menu',
};

export const rooms: Room[] = [
  {
    name: 'The Garden Terrace',
    description: 'Al fresco dining under string lights — perfect for a relaxed evening.',
    size: 'Seats 2–8',
    view: 'Open-air garden',
    bed: 'À la carte',
    price: 'À la carte',
    image: '/images/graandline/carousel-4.png',
    slug: 'garden-terrace',
  },
  {
    name: 'Private Dining Salon',
    description: 'An intimate space for celebrations and confidential dinners.',
    size: 'Up to 14 guests',
    view: 'Curated wine list',
    bed: 'Chef-curated',
    price: '$220 / person',
    image: '/images/graandline/carousel-3.png',
    slug: 'private-dining-salon',
  },
  {
    name: 'The Chef\'s Counter',
    description: 'Six seats facing the open kitchen — watch every dish come to life.',
    size: '6 seats only',
    view: 'Open kitchen view',
    bed: 'Omakase-style',
    price: '$145 / person',
    image: '/images/graandline/carousel-2.png',
    slug: 'chefs-counter',
  },
  {
    name: 'Main Dining Room',
    description: 'Our signature dining room — elegant, warm, and always memorable.',
    size: 'Seats up to 60',
    view: 'Full menu available',
    bed: 'À la carte',
    price: 'À la carte',
    image: '/images/graandline/carousel-1.png',
    slug: 'main-dining-room',
  },
  {
    name: "Chef's Tasting Menu",
    description: 'A nine-course journey through seasonal ingredients and bold technique.',
    size: 'Seats 2–6',
    view: 'Wine pairing available',
    bed: 'Chef-curated',
    price: '$185 / person',
    image: '/images/graandline/hero-room.png',
    slug: 'chefs-tasting-menu',
  },
];

export const accommodations = [
  { name: 'Main Dining Room', details: 'Capacity: 60 guests | Style: À la carte | Ambiance: Grand & Elegant', image: '/images/graandline/accommodations-1.png' },
  { name: 'Private Dining Salon', details: 'Capacity: 14 guests | Style: Set menu | Ambiance: Intimate', image: '/images/graandline/accommodations-2.png' },
  { name: 'The Chef\'s Counter', details: 'Capacity: 6 seats | Style: Omakase | Ambiance: Interactive', image: '/images/graandline/accommodations-3.png' },
  { name: 'Garden Terrace', details: 'Capacity: 40 guests | Style: À la carte | Ambiance: Open-air', image: '/images/graandline/accommodations-4.png' },
  { name: 'Wine Cellar Table', details: 'Capacity: 8 guests | Style: Paired menu | Ambiance: Exclusive', image: '/images/graandline/accommodations-5.png' },
];

export const features: Feature[] = [
  { icon: 'elegance', title: 'Impeccable Presentation', description: 'Every dish is a canvas — plated with precision, served with artistry.' },
  { icon: 'hospitality', title: 'Warm Hospitality', description: 'Our team anticipates your needs before you voice them.' },
  { icon: 'dining', title: 'Seasonal Tasting Menus', description: 'Each course tells the story of what\'s freshest this week.' },
  { icon: 'wellness', title: 'Sommelier-Guided Pairings', description: 'Every glass chosen to elevate every bite.' },
];

export const signatureExperiences = [
  {
    title: 'Chef\'s Tasting Menu',
    description: 'Embark on a nine-course culinary journey crafted from the season\'s finest ingredients. Each plate is a dialogue between technique and terroir — from the first amuse-bouche to the final petit four.',
    image: '/images/graandline/signature-1.png',
  },
  {
    title: 'Exquisite À La Carte Dining',
    description: 'Indulge at your own pace in our main dining room. From hand-rolled pasta to dry-aged prime cuts, every dish on our à la carte menu is crafted with the same devotion as the tasting experience.',
    image: '/images/graandline/signature-2.png',
  },
  {
    title: 'Private Dining & Celebrations',
    description: 'Host your most important moments in our exclusive Private Dining Salon. From anniversaries to corporate dinners, our team tailors every detail — menu, wine, florals, and service — to your occasion.',
    image: '/images/graandline/signature-3.png',
  },
  {
    title: 'The Chef\'s Counter Experience',
    description: 'Six seats. An open kitchen. An evening unlike any other. Watch our brigade in action as you enjoy an omakase-style progression of courses, with the chef narrating each creation personally.',
    image: '/images/graandline/signature-4.png',
  },
];

export const experienceSlides = [
  { title: 'A Table for Every Occasion', description: 'Whether a quiet dinner for two or a private celebration, we set the scene for your most treasured moments.', image: '/images/graandline/experience-1.png' },
  { title: 'Crafted with Intention', description: 'Every ingredient is sourced with care, every technique chosen with purpose. This is cooking as a conversation.', image: '/images/graandline/experience-2.png' },
  { title: 'From Intimate to Grand', description: 'Six seats at the counter or sixty in the main room — every guest receives the same unwavering attention.', image: '/images/graandline/experience-3.png' },
  { title: 'Memories at the Table', description: 'Great meals linger long after the last course. At Graandline, every dinner becomes a story worth retelling.', image: '/images/graandline/experience-4.png' },
];

export const amenities = [
  { title: 'Private Dining', icon: 'dining' },
  { title: 'Tasting Menus', icon: 'dining' },
  { title: 'Sommelier Service', icon: 'spa' },
];

export const blogPosts: BlogPost[] = [
  {
    date: 'Nov 1, 2025',
    title: 'Farm to Table: How We Source Our Seasonal Ingredients',
    excerpt: 'A look at the local farmers, foragers, and producers behind every dish on our tasting menu.',
    image: '/images/graandline/blog-1.png',
    slug: 'farm-to-table-seasonal-ingredients',
  },
  {
    date: 'Nov 1, 2025',
    title: 'The Art of the Tasting Menu: A Chef\'s Perspective',
    excerpt: 'Our executive chef shares the philosophy behind designing a nine-course progression that tells a coherent story.',
    image: '/images/graandline/blog-2.png',
    slug: 'art-of-the-tasting-menu',
  },
  {
    date: 'Nov 1, 2025',
    title: 'Wine Pairing Demystified: How Our Sommelier Chooses Every Glass',
    excerpt: 'From Burgundy to natural wines, discover how each pairing is chosen to elevate — never overshadow — the dish.',
    image: '/images/graandline/blog-3.png',
    slug: 'wine-pairing-demystified',
  },
];

export const testimonial: Testimonial = {
  quote: 'The Chef\'s Counter experience was unlike anything I\'ve had before. Watching each course arrive with the chef\'s own explanation — the technique, the sourcing, the intention — made the meal feel like theatre. We left speechless.',
  title: 'An Evening to Remember',
  author: 'Ethan & Clara Nguyen',
  location: 'Vancouver, BC',
  avatar: '/images/graandline/testimonial-avatar.png',
};

export const stats = [
  { value: '98%', label: 'Guest Satisfaction', description: 'Reflecting our commitment to culinary excellence.' },
  { value: '12+', label: 'Years of Fine Dining', description: 'A decade of celebrated tasting menus and private dining.' },
];

export const footerLinks = {
  quickLinks: [
    { label: 'About Us', to: '/about' },
    { label: 'Menus', to: '/features' },
    { label: 'Journal', to: '/about' },
    { label: 'Reservations', to: '/order' },
  ],
  explore: [
    { label: 'Private Dining', to: '/features' },
    { label: 'Privacy Policy', to: '#' },
    { label: 'Changelog', to: '#' },
    { label: 'License', to: '#' },
  ],
  contact: {
    address: '1 Grand Boulevard, Vancouver, BC V6B 1A1',
    phone: '+1 (604) 555-0177',
    email: 'reservations@graandline.com',
  },
};

export const galleryImages = [
  { title: 'The Main Dining Room', image: '/images/graandline/gallery-1.png' },
  { title: 'The Garden Terrace', image: '/images/graandline/gallery-2.png' },
  { title: "The Chef's Lounge", image: '/images/graandline/gallery-3.png' },
];
