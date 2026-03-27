import type { SelectedCartOption, MenuItemOptionGroup, CartItem } from '~~/types'

/** Sum of all option surcharges for a cart item's selected options */
export function getOptionsSurcharge(selectedOptions?: SelectedCartOption[]): number {
  if (!selectedOptions || selectedOptions.length === 0) return 0
  return selectedOptions.reduce((total, group) => {
    return total + group.choices.reduce((sum, choice) => sum + (choice.price || 0), 0)
  }, 0)
}

/** Unique key for a cart item based on menuItemId + sorted selectedOptions + specialInstructions */
export function cartItemKey(item: CartItem): string {
  const instructions = item.specialInstructions || ''
  if (!item.selectedOptions || item.selectedOptions.length === 0) {
    return instructions ? `${item.menuItem.id}::instructions:${instructions}` : `${item.menuItem.id}`
  }
  // Sort groups and choices for consistent keys
  const normalized = item.selectedOptions
    .map(g => ({
      groupName: g.groupName,
      choices: [...g.choices].sort((a, b) => a.name.localeCompare(b.name))
    }))
    .sort((a, b) => a.groupName.localeCompare(b.groupName))
  const base = `${item.menuItem.id}::${JSON.stringify(normalized)}`
  return instructions ? `${base}::instructions:${instructions}` : base
}

/** Parse options JSON string into typed array */
export function parseOptions(json?: string | null): MenuItemOptionGroup[] {
  if (!json) return []
  try {
    return JSON.parse(json) as MenuItemOptionGroup[]
  }
  catch {
    return []
  }
}
