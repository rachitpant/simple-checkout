import { defineTask } from 'nitropack/dist/runtime/task'
import { products } from '../database/schema'
import { useDB } from '../database'

const seedProductsData = [
  {
    name: "White Whole Milk",
    price: 1.75,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650013810-ZDDF4QCE80MEZH7I9F8X/12oz-white.png",
    size: "12oz",
    available_quantity: 5
  },
  {
    name: "White Whole Milk",
    price: 4.25,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650005110-LT91OHE5603HSGU26WLZ/half-gallon-white.png",
    size: "1/2 Gallon",
    available_quantity: Math.floor(Math.random() * 100) + 1
  },
  {
    name: "Chocolate Whole Milk",
    price: 2.00,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1599349090181-RTAVLTY8PMBVN95X8GKG/12oz-chocolate.png",
    size: "12oz",
    available_quantity: 0
  },
  {
    name: "Chocolate Whole Milk",
    price: 5.00,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1604181715595-RI6XYI8CHGWTUQ2VV6GF/half-gallon-chocolate.png",
    size: "1/2 Gallon",
    available_quantity: 0
  },
  {
    name: "Box of 12 - Chocolate Whole Milk",
    price: 21.00,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1599349090181-RTAVLTY8PMBVN95X8GKG/12oz-chocolate.png",
    size: "12oz",
    available_quantity: 9
  },
  {
    name: "Box of 12 - White Whole Milk",
    price: 19.00,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598113803907-UX3QUMBD6JGO6ZP4O2OB/12oz-whitemilk-box.png",
    size: "12oz",
    available_quantity: 0
  }
];

export default defineTask({
  meta: {
    name: 'db:seed',
    description: 'Seed the database with initial product data'
  },
  async run() {
    console.log('Running DB seed task...')

    // Clear existing data
    await useDB().delete(products);
    // Insert seed data
    await useDB().insert(products).values(seedProductsData);

    console.log('Seed data inserted successfully');
    return { result: 'success', message: 'Database seeded successfully' }

  }
})