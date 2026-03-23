import type { SelectedCartOption, MenuItemOptionGroup } from '~~/types'

/** Sum of all option surcharges for a cart item's selected options */
export function getOptionsSurcharge(selectedOptions?: SelectedCartOption[]): number {
  if (!selectedOptions || selectedOptions.length === 0) return 0
  return selectedOptions.reduce((total, group) => {
    return total + group.choices.reduce((sum, choice) => sum + (choice.price || 0), 0)
  }, 0)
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

/**
 * Validate that selectedOptions match the menu item's stored options JSON.
 * Checks that choice names exist and prices match.
 * Returns the validated surcharge amount.
 */
export function validateSelectedOptions(
  storedOptionsJson: string | null,
  selectedOptions?: SelectedCartOption[]
): number {
  if (!selectedOptions || selectedOptions.length === 0) return 0

  const storedGroups = parseOptions(storedOptionsJson)
  if (storedGroups.length === 0 && selectedOptions.length > 0) {
    throw new Error('Item does not have customization options')
  }

  let surcharge = 0

  for (const selected of selectedOptions) {
    const storedGroup = storedGroups.find(g => g.name === selected.groupName)
    if (!storedGroup) {
      throw new Error(`Unknown option group: ${selected.groupName}`)
    }

    for (const selectedChoice of selected.choices) {
      const storedChoice = storedGroup.choices.find(c => c.name === selectedChoice.name)
      if (!storedChoice) {
        throw new Error(`Unknown choice "${selectedChoice.name}" in group "${selected.groupName}"`)
      }

      const expectedPrice = storedChoice.price || 0
      if (Math.abs(expectedPrice - (selectedChoice.price || 0)) > 0.01) {
        throw new Error(
          `Price mismatch for "${selectedChoice.name}": expected $${expectedPrice}, got $${selectedChoice.price}`
        )
      }

      surcharge += expectedPrice
    }
  }

  return surcharge
}
