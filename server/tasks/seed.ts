import { defineTask } from 'nitropack/dist/runtime/task'
import { menuItems, menuCategories, menuFilters, menuItemFilters, operatingHours, restaurantSettings, orderItems, orders, refunds, optionItems, optionGroups, pendingCarts } from '../database/schema'
import { useDB } from '../database'

const seedCategories = [
  { name: 'Appetizers', description: 'Starters and small bites', sortOrder: 0 },
  { name: 'Mains', description: 'Entrees and main courses', sortOrder: 1 },
  { name: 'Desserts', description: 'Sweet treats and desserts', sortOrder: 2 },
  { name: 'Drinks', description: 'Beverages and refreshments', sortOrder: 3 }
]

const seedMenuItems = [
  { name: 'Spring Rolls', description: 'Crispy vegetable spring rolls with sweet chili sauce', price: 8.99, image: '/placeholder-food.jpg', categoryName: 'Appetizers', sortOrder: 0, options: JSON.stringify([
    { name: 'Dipping Sauce', choices: [{ name: 'Sweet Chili', default: true }, { name: 'Peanut Sauce' }, { name: 'Soy Ginger' }], selectionRule: { type: 'exactly', count: 1 } }
  ]) },
  { name: 'Bruschetta', description: 'Toasted bread with fresh tomatoes, basil, and olive oil', price: 9.49, image: 'https://images.unsplash.com/photo-1633478062482-790e3b5dd810?w=800&h=600&fit=crop&q=80', categoryName: 'Appetizers', sortOrder: 1, availableDays: '0,6' },
  { name: 'Grilled Salmon', description: 'Atlantic salmon with lemon butter sauce and seasonal vegetables', price: 24.99, image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&h=600&fit=crop&q=80', categoryName: 'Mains', sortOrder: 0, options: JSON.stringify([
    { name: 'Side Dish', choices: [{ name: 'Steamed Rice' }, { name: 'Mashed Potatoes' }, { name: 'Caesar Salad', price: 2.00 }, { name: 'Garden Salad', price: 1.50 }], selectionRule: { type: 'exactly', count: 1 } },
    { name: 'Sauce', choices: [{ name: 'Lemon Butter', default: true }, { name: 'Garlic Herb' }, { name: 'Teriyaki Glaze', price: 1.00 }] }
  ]) },
  { name: 'Chicken Parmesan', description: 'Breaded chicken breast with marinara and melted mozzarella', price: 18.99, image: 'https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=800&h=600&fit=crop&q=80', categoryName: 'Mains', sortOrder: 1 },
  { name: 'Margherita Pizza', description: 'Classic pizza with fresh mozzarella, basil, and tomato sauce', price: 16.99, image: 'https://images.unsplash.com/photo-1664309641932-0e03e0771b97?w=800&h=600&fit=crop&q=80', categoryName: 'Mains', sortOrder: 2, options: JSON.stringify([
    { name: 'Extra Toppings', choices: [{ name: 'Mushrooms', price: 1.50 }, { name: 'Olives', price: 1.00 }, { name: 'Peppers', price: 1.00 }, { name: 'Extra Cheese', price: 2.00 }], selectionRule: { type: 'atmost', count: 3 } }
  ]) },
  { name: 'Pasta Carbonara', description: 'Spaghetti with pancetta, egg, parmesan, and black pepper', price: 17.49, image: 'https://images.unsplash.com/photo-1755594461640-b800c6bafdfa?w=800&h=600&fit=crop&q=80', categoryName: 'Mains', sortOrder: 3, availableStartTime: '17:00', availableEndTime: '22:00' },
  { name: 'Tiramisu', description: 'Classic Italian coffee-flavored layered dessert', price: 10.99, image: 'https://images.unsplash.com/photo-1612182062633-9ff3b3598e96?w=800&h=600&fit=crop&q=80', categoryName: 'Desserts', sortOrder: 0 },
  { name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with a molten center', price: 11.99, image: 'https://images.unsplash.com/photo-1516054575922-f0b8eeadec1a?w=800&h=600&fit=crop&q=80', categoryName: 'Desserts', sortOrder: 1 },
  { name: 'Fresh Lemonade', description: 'House-made lemonade with fresh lemons and mint', price: 4.99, image: 'https://images.unsplash.com/photo-1507281549113-040fcfef650e?w=800&h=600&fit=crop&q=80', categoryName: 'Drinks', sortOrder: 0 }
]

const seedFilters = [
  { name: 'Vegan', sortOrder: 0 },
  { name: 'Vegetarian', sortOrder: 1 },
]

const seedItemFilters: Record<string, string[]> = {
  'Spring Rolls': ['Vegan', 'Vegetarian'],
  'Bruschetta': ['Vegetarian'],
  'Margherita Pizza': ['Vegetarian'],
  'Fresh Lemonade': ['Vegan', 'Vegetarian'],
}

const seedOperatingHours = [
  { dayOfWeek: 0, openTime: '11:00', closeTime: '21:00', isClosed: false }, // Sunday
  { dayOfWeek: 1, openTime: '00:00', closeTime: '00:00', isClosed: true }, // Monday - closed
  { dayOfWeek: 2, openTime: '11:00', closeTime: '22:00', isClosed: false }, // Tuesday
  { dayOfWeek: 3, openTime: '11:00', closeTime: '22:00', isClosed: false }, // Wednesday
  { dayOfWeek: 4, openTime: '11:00', closeTime: '22:00', isClosed: false }, // Thursday
  { dayOfWeek: 5, openTime: '11:00', closeTime: '23:00', isClosed: false }, // Friday
  { dayOfWeek: 6, openTime: '11:00', closeTime: '23:00', isClosed: false } // Saturday
]

export default defineTask({
  meta: {
    name: 'db:seed',
    description: 'Seed the database with initial restaurant data'
  },
  async run() {
    console.log('Running DB seed task...')
    const db = useDB()

    // Clear existing data (respecting FK dependency order)
    await db.delete(pendingCarts)
    await db.delete(refunds)
    await db.delete(orderItems)
    await db.delete(orders)
    await db.delete(optionItems)
    await db.delete(optionGroups)
    await db.delete(menuItemFilters)
    await db.delete(menuFilters)
    await db.delete(menuItems)
    await db.delete(menuCategories)
    await db.delete(operatingHours)
    await db.delete(restaurantSettings)

    // Insert categories
    const insertedCategories = await db.insert(menuCategories).values(seedCategories).returning()
    const categoryMap = new Map(insertedCategories.map(c => [c.name, c.id]))

    // Insert menu items with category references
    const menuItemsData = seedMenuItems.map(({ categoryName, ...item }) => ({
      ...item,
      categoryId: categoryMap.get(categoryName) || null
    }))
    const insertedItems = await db.insert(menuItems).values(menuItemsData).returning()
    const itemMap = new Map(insertedItems.map(i => [i.name, i.id]))

    // Insert filters
    const insertedFilters = await db.insert(menuFilters).values(seedFilters).returning()
    const filterMap = new Map(insertedFilters.map(f => [f.name, f.id]))

    // Insert item-filter associations
    const itemFilterValues: { menuItemId: number; filterId: number }[] = []
    for (const [itemName, filterNames] of Object.entries(seedItemFilters)) {
      const itemId = itemMap.get(itemName)
      if (!itemId) continue
      for (const filterName of filterNames) {
        const filterId = filterMap.get(filterName)
        if (filterId) itemFilterValues.push({ menuItemId: itemId, filterId })
      }
    }
    if (itemFilterValues.length > 0) {
      await db.insert(menuItemFilters).values(itemFilterValues)
    }

    // Insert operating hours
    await db.insert(operatingHours).values(seedOperatingHours)

    // Insert restaurant settings (single row with id=1)
    await db.insert(restaurantSettings).values({
      id: 1,
      restaurantName: 'My Restaurant',
      timezone: 'America/New_York',
      orderCutoffMinutes: 40,
      minOrderLeadMinutes: 20,
      pickupSlotInterval: 15,
      pickupSlotWindowHours: 2.5
    })

    console.log('Seed data inserted successfully')
    return { result: 'success', message: 'Database seeded successfully' }
  }
})
