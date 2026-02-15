export interface NavLink {
  label: string
  to: string
}

export interface HeroData {
  scriptTitle: string
  mainTitle: string
  subtitle: string
  ctaText: string
  ctaLink: string
  secondaryCtaText: string
  secondaryCtaLink: string
}

export interface GalleryImage {
  src: string
  alt: string
  label: string
}

export interface Feature {
  id: string
  title: string
  description: string
}

export interface WhyChooseItem {
  icon: string
  title: string
  description: string
}

export interface Activity {
  title: string
  image: string
  link: string
}

export interface HowToJoinStep {
  icon: string
  title: string
  description: string
}

export interface Testimonial {
  id: number
  quote: string
  name: string
  role: string
}

export interface FooterSection {
  title: string
  links: { label: string, href: string }[]
}

export const navLinks: NavLink[] = [
  { label: 'Menu', to: '/order' },
  { label: 'Our Story', to: '/about' },
  { label: 'Learn More', to: '/features' }
]

export const shopLink = {
  url: '/order',
  text: 'Order Now'
}

export const heroData: HeroData = {
  scriptTitle: 'Ember & Grain',
  mainTitle: 'Cooked with fire. Grown with care.',
  subtitle: 'We source local, cook seasonal, and plate every dish like it\'s the last meal before a long journey. Come hungry.',
  ctaText: 'View Menu',
  ctaLink: '/order',
  secondaryCtaText: 'Our Story',
  secondaryCtaLink: '/about'
}

export const galleryImages: GalleryImage[] = [
  { src: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80', alt: 'Seasonal grain bowl with roasted vegetables', label: 'Daily Bowls' },
  { src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', alt: 'Wood-fired plate with seasonal sides', label: 'House Plates' },
  { src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80', alt: 'Freshly prepared ingredients on a board', label: 'Wood-Fired' },
  { src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80', alt: 'Warm restaurant atmosphere', label: 'Our Space' }
]

export const whoWeAreText = 'From the first flame to the final bite, everything we do starts with one obsession: ingredients so fresh they barely need cooking, and heat that transforms the honest into something worth talking about.'

export const whyChooseItems: WhyChooseItem[] = [
  {
    icon: 'users',
    title: 'A Table for Everyone',
    description: 'Whether you\'re grabbing a quick lunch solo, sharing a slow dinner with someone special, or bringing the whole family — there\'s always a place for you here, and the food will always be worth it.'
  },
  {
    icon: 'heart',
    title: 'Sourced Close, Cooked Honest',
    description: 'Every ingredient on our menu has a story. We work with local farmers and producers who care as much about the food as we do — so you taste the difference in every single bite.'
  },
  {
    icon: 'trophy',
    title: 'Flavour Worth Talking About',
    description: 'We don\'t chase trends. We chase the dish you\'ll still be thinking about on the drive home — the kind of meal that turns into a story you tell at dinner tables that aren\'t ours.'
  },
  {
    icon: 'zap',
    title: 'Fast Without Cutting Corners',
    description: 'Great food shouldn\'t mean a long wait. We\'ve dialled in our kitchen so that speed and quality are never at odds. You eat better, faster — and that\'s a promise we keep every service.'
  }
]

export const activities: Activity[] = [
  { title: 'Small Plates & Starters', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80', link: '/order' },
  { title: 'Wood-Fired Mains', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', link: '/order' },
  { title: 'Grain Bowls & Salads', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', link: '/order' },
  { title: 'Sweet Finishes', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80', link: '/order' }
]

export const howToJoinSteps: HowToJoinStep[] = [
  { icon: 'map-pin', title: 'Find us — or order ahead', description: 'Walk in for a table or place your order online for pickup. Either way, we\'re ready when you are and the food will be worth the trip.' },
  { icon: 'user-plus', title: 'Create your account', description: 'Sign up to save your favourites, track your orders, and get early access to seasonal specials. No spam — just good food news when there\'s something worth knowing.' },
  { icon: 'sliders', title: 'Browse and customise', description: 'Build your order your way. Browse the menu, customise your dishes, and add anything that catches your eye. Everything is made fresh — so no two orders are exactly alike.' },
  { icon: 'calendar', title: 'Order in advance', description: 'Place an order upto 2 hours in advance.' },
  { icon: 'users', title: 'Share it — or keep it all to yourself', description: 'Some of our best meals are eaten alone in the car on the way home. No judgement. But if you do bring people, they\'ll thank you for it.' }
]

export const testimonials: Testimonial[] = [
  { id: 1, quote: 'You can feel how much they care about every plate — the ingredients, the seasoning, the presentation. It\'s just cooked different here.', name: 'Marcus L.', role: 'Regular customer' },
  { id: 2, quote: 'I\'ve tried every grain bowl on the menu and I genuinely can\'t pick a favourite. That\'s either a compliment or a problem. Possibly both.', name: 'Priya S.', role: 'Weekly regular' },
  { id: 3, quote: 'I used to grab fast food on my lunch break. Now I plan my whole day around coming here. That\'s what honest cooking does to you.', name: 'Daniel R.', role: 'Customer' },
  { id: 4, quote: 'My kids cleaned their plates without a single complaint. At a restaurant. I nearly cried.', name: 'Sophie W.', role: 'Customer' },
  { id: 5, quote: 'The wood-fired salmon is the best thing I\'ve eaten in this city. I\'ve sent embarrassing numbers of people here and none have been disappointed.', name: 'James T.', role: 'Customer' },
  { id: 6, quote: 'Fast service, real ingredients, zero compromise on flavour. I\'ve eaten here twelve times this month and I\'m not even slightly sorry.', name: 'Anika M.', role: 'Frequent regular' }
]

export const footerSections: FooterSection[] = [
  {
    title: 'Main Pages',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Menu', href: '/order' },
      { label: 'Our Story', href: '/about' },
      { label: 'Learn More', href: '/features' }
    ]
  },
  {
    title: 'Social Media',
    links: [
      { label: 'Instagram', href: '#' },
      { label: 'X / Twitter', href: '#' },
      { label: 'Facebook', href: '#' }
    ]
  }
]

export const ctaBanner = {
  scriptTitle: 'Come Hungry.',
  mainTitle: 'Good food does not need a special occasion.',
  ctaText: 'Order Now',
  ctaLink: '/order'
}

// ----------------------------------------------------------------
// Features / Menu Page Data
// ----------------------------------------------------------------

export interface ServiceDetail {
  title: string
  description: string
  features: string[]
  image: string
}

export interface ApproachItem {
  number: string
  title: string
  description: string
}

export interface FAQItem {
  question: string
  answer: string
}

export const servicesHero = {
  label: 'OUR MENU',
  mainTitle: 'More Than a Meal. The Full Experience.',
  subtitle: 'From quick grain bowls to slow wood-fired mains, we cook everything with the same intention: ingredients you can taste, flavour you will remember.',
  ctaText: 'Explore Below',
  ctaLink: '#story'
}

export const servicesStory = {
  label: 'OUR KITCHEN',
  heading: 'We\'re the kitchen that sets the standard for what honest food should actually taste like.',
  description: 'Every detail — from the suppliers we choose to the heat we cook on — comes back to one promise: your food will be made with care, and you will taste it in every bite.',
  coachName: 'Joseph Han',
  coachRole: 'Head Chef & Co-Founder',
  image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80'
}

export const serviceDetails: ServiceDetail[] = [
  {
    title: 'Small Plates & Starters',
    description: 'Perfect for sharing or just eating before you eat more. Our small plates are seasonal, punchy, and good enough that you\'ll want a second round before the mains arrive.',
    features: ['Seasonal Soup of the Day', 'Charred Bread & Whipped Butter', 'Smoked Grain Fritters', 'Roasted Vegetable Plate'],
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80'
  },
  {
    title: 'Wood-Fired Mains',
    description: 'Our flagship dishes. Every main is built around the fire — the char, the smoke, the caramelised edges that only happen when you cook with real heat. Sourced locally, cooked honestly.',
    features: ['Free-Range Chicken', 'Grass-Fed Beef Flat Iron', 'Line-Caught Fish of the Day', 'Wood-Fired Whole Cauliflower'],
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80'
  },
  {
    title: 'Grain Bowls & Salads',
    description: 'For when you want something that fills you up without weighing you down. Built on ancient grains, loaded with seasonal produce, finished with house-made dressings.',
    features: ['Ancient Grain Base', 'Roasted Seasonal Vegetables', 'House-Made Dressings', 'Optional Add-On Proteins'],
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80'
  },
  {
    title: 'Desserts & Sweet Plates',
    description: 'Made in-house every morning. A short list of things we do exceptionally well, rotating with the seasons. If it\'s on the menu, it earned its place.',
    features: ['Brown Butter Financier', 'Seasonal Fruit Tart', 'Dark Chocolate & Ember Salt', 'House-Made Ice Cream'],
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80'
  }
]

export const approachItems: ApproachItem[] = [
  { number: '01', title: 'Ingredient First, Always', description: 'Every menu conversation starts with one question: what is at its best right now? The cooking follows from there — never the other way around. The ingredient leads, we follow.' },
  { number: '02', title: 'Fire as a Flavour', description: 'Wood fire is not a technique for us — it is an ingredient. The smoke, the char, the caramelised edges that only happen with real heat. These are not accidents. They are the point.' },
  { number: '03', title: 'Simple Done Exceptionally', description: 'Our strongest dishes are often the simplest ones. We would rather serve roasted chicken with perfect skin and a great sauce than something complicated done averagely. Simplicity is the hardest thing to get right.' },
  { number: '04', title: 'Waste Nothing', description: 'Carrot tops become sauces. Bread heels become crumbs. Trim goes into stock. Cooking honestly means using everything and respecting the ingredients, the farmers, and the effort that got them here.' },
  { number: '05', title: 'Feedback Is How We Grow', description: 'We read every review, taste every service, and eat here on our days off. If something is not right, we want to know — and we will fix it before you come back.' }
]

export const faqItems: FAQItem[] = [
  { question: 'Do you cater for dietary requirements?', answer: 'Yes — always. We cater for vegetarian, vegan, gluten-free, and most common allergies. Just leave a note in your order or ask in-store and we will take care of it. No fuss.' },
  { question: 'How do I place an order for pickup?', answer: 'Use our online ordering page, add what you want, choose a pickup time, and pay at checkout. You will get a confirmation and your food will be hot and ready when you arrive.' },
  { question: 'Are your ingredients really local?', answer: 'Yes, and we will tell you exactly where they come from. We work with 18 local farms and producers — their names are on our sourcing page because we are proud of every relationship.' },
  { question: 'How fresh is the food?', answer: 'Everything is prepped fresh each morning. Nothing is held over from the previous day. If we run out, we run out — we would rather be sold out than serve something past its best.' },
  { question: 'Can I customise my order?', answer: 'Within reason, yes. Swap proteins, adjust sauces, hold the onions — all fine. Just note it in your order or tell us at the counter and we will sort it.' },
  { question: 'Do you offer catering for events?', answer: 'We take group orders for pickup. For larger events or private catering, reach out to us via the contact form and we will put something together for your occasion.' },
  { question: 'What is your pickup window?', answer: 'Most orders are ready within 15–20 minutes of your chosen pickup slot. We will notify you when it is ready so you are not standing around waiting.' },
  { question: 'Do you change the menu seasonally?', answer: 'Every season brings new dishes based on what is fresh and available. We keep the crowd favourites and rotate in new things — so there is always a reason to come back.' }
]

// ----------------------------------------------------------------
// About Page Data
// ----------------------------------------------------------------

export interface StatItem {
  value: string
  label: string
  description: string
}

export interface CultureItem {
  icon: string
  title: string
  description: string
}

export interface TeamMember {
  name: string
  role: string
  image: string
}

export interface PromiseItem {
  icon: string
  title: string
  description: string
}

export const aboutHero = {
  label: 'ABOUT US',
  mainTitle: 'Where Every Dish Tells a Story',
  ctaText: 'Read Our Story',
  ctaLink: '#about',
  image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1400&q=80'
}

export const aboutStoryText = 'Since 2018, we have been doing one thing and refusing to apologise for it: making food that is honest, seasonal, and cooked with fire. What started as two chefs and a borrowed kitchen has grown into a neighbourhood table that feeds hundreds of people every week — and every plate still gets the same attention as the first.'

export const aboutStats: StatItem[] = [
  { value: '6+', label: 'Years of Cooking', description: 'Over six years feeding this neighbourhood — every season, every menu change, every experiment that earned a spot on the board.' },
  { value: '40K+', label: 'Dishes Served', description: 'Over 40,000 plates out the pass — and we are still chasing the perfect one. Each service is a chance to do it a little better.' },
  { value: '97%', label: 'Happy Guests', description: '97% of our guests say they would come back and bring someone new. Word of mouth is the only marketing we have ever needed.' },
  { value: '18', label: 'Local Suppliers', description: 'Eighteen farms, producers, and artisans whose names we know and whose quality we trust. Shorter supply chain, better food.' }
]

export const cultureItems: CultureItem[] = [
  { icon: 'heart', title: 'Food Is Personal', description: 'Every dish we put on the menu is one we would cook for our own families. If it does not pass that test, it does not go out the pass.' },
  { icon: 'shield', title: 'No Shortcuts, Ever', description: 'We use real stock, real butter, real time. Cutting corners shows up in the food eventually — so we never start. The difference is in the things you cannot see.' },
  { icon: 'users', title: 'The Team Makes the Kitchen', description: 'Behind every great plate is a team that shows up, communicates, and has each other\'s backs. We hire for character as much as we hire for skill.' },
  { icon: 'smile', title: 'Joy Is the Point', description: 'Cooking is serious work done for a joyful reason: making people happy. We never forget that the goal is a smile at the table, not a star on the wall.' },
  { icon: 'trending-up', title: 'Always Getting Better', description: 'We change the menu with the seasons — not because we have to, but because it keeps us sharper, more creative, and more connected to what is actually growing around us.' }
]

export const promiseItems: PromiseItem[] = [
  { icon: 'home', title: 'Fresh Every Single Day', description: 'Nothing sits. We prep fresh each morning, and anything that does not sell by close does not make it to tomorrow. Non-negotiable, every service.' },
  { icon: 'trending-up', title: 'Quality That Compounds', description: 'The more you eat here, the more you notice. The crispy edge, the acid balance, the just-right seasoning — the details do not shout, but they add up to something you keep coming back for.' },
  { icon: 'star', title: 'Food That Feels Like Home', description: 'We want every meal to feel like something your best cook made just for you. Warm, generous, considered — the kind of food that makes you slow down and actually taste what is in front of you.' },
  { icon: 'award', title: 'Service That Respects Your Time', description: 'Fast does not mean rushed. We move with purpose so your food arrives hot, your wait is short, and your experience feels effortless from order to pickup.' },
  { icon: 'refresh-cw', title: 'A Menu That Keeps Moving', description: 'We rotate dishes with the seasons because the best ingredients change, and chasing them keeps our cooking alive. Come back in three months — there will be something new worth trying.' }
]

export const teamMembers: TeamMember[] = [
  { name: 'Joseph Han', role: 'Head Chef & Co-Founder', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80' },
  { name: 'Sara Delacroix', role: 'Co-Founder & Pastry Chef', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80' },
  { name: 'Marcus Webb', role: 'Executive Sous Chef', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80' },
  { name: 'Priya Arora', role: 'Senior Cook', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80' },
  { name: 'Daniel Novak', role: 'Senior Cook', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80' },
  { name: 'Sophie Chen', role: 'Front of House', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80' },
  { name: 'James Okafor', role: 'Kitchen Lead', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80' },
  { name: 'Anika Roth', role: 'Line Cook', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80' }
]
