import { coupons, menuItems, menuCategories, menuFilters, menuItemFilters, users, orders, orderItems, refunds, operatingHours, restaurantSettings, optionGroups, optionItems } from '~~/server/database/schema';

export interface Image {
  url: string;
  caption: string;
}

export type MenuItemOptionChoice = {
  name: string           // "Carrot Sticks"
  price?: number         // extra cost in dollars (undefined = free)
  default?: boolean      // pre-selected
}

export type MenuItemOptionGroup = {
  name: string           // "Ingredients", "Salad Dressing"
  choices: MenuItemOptionChoice[]
  selectionRule?: {
    type: 'atleast' | 'atmost' | 'exactly'
    count: number
  }
}

export type SelectedCartOption = {
  groupName: string
  choices: { name: string; price: number }[]
}

export type MenuItem = typeof menuItems.$inferSelect;
export type CartItem = {
  menuItem: MenuItem
  quantity: number
  specialInstructions?: string
  selectedOptions?: SelectedCartOption[]
}
export type UserRow = typeof users.$inferSelect;

export type Coupon = typeof coupons.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Refund = typeof refunds.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type MenuCategory = typeof menuCategories.$inferSelect;
export type MenuFilter = typeof menuFilters.$inferSelect;
export type MenuItemFilter = typeof menuItemFilters.$inferSelect;
export type OperatingHours = typeof operatingHours.$inferSelect;
export type RestaurantSettings = typeof restaurantSettings.$inferSelect;
export type OptionGroup = typeof optionGroups.$inferSelect;
export type OptionItem = typeof optionItems.$inferSelect;

// Extended order type with related data
export interface OrderWithItems extends Order {
  items: OrderItem[]
}

// Menu item with attached filters for public menu API
export interface MenuItemWithFilters extends MenuItem {
  filters: MenuFilter[];
}

// Menu category with nested items for public menu API
export interface MenuCategoryWithItems extends MenuCategory {
  items: MenuItemWithFilters[]
}

export type DiscountType = 'percentage' | 'flat';

export interface CreateCouponData {
  code: string
  discountType: DiscountType
  percentageDiscount?: number
  maxDiscountAmount?: number
  flatDiscountAmount?: number
  minimumAmount?: number
  usageLimit?: number
  validUntil?: string
  isActive: boolean
}

export interface UpdateCouponData {
  validUntil?: string
  isActive: boolean
}

export interface CancelOrderResponse {
  success: boolean;
  refundProcessed: boolean;
  refundAmount: number;
}

export interface PickupSlot {
  time: string; // HH:MM format
  available: boolean;
}

/*Errors*/

export class ItemUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, ItemUnavailableError.prototype);
  }
}
