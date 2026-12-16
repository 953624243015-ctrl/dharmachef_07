/**
 * Food customization data model.
 *
 * A CustomizationSpec describes all the choices available for a given food
 * category.  A CustomizationChoice records what the customer actually selected.
 * Both live alongside cart items and are snapshotted onto orders.
 */

// ─── Options available per food category ─────────────────────────────────────

export interface CustomizationOption {
  id: string        // e.g. "sugar_low"
  label: string     // e.g. "Low Sugar"
  priceAdd: number  // extra charge in ₹ (0 for no charge)
}

export interface CustomizationGroup {
  id: string        // e.g. "sugar"
  label: string     // e.g. "Sugar Level"
  type: 'single' | 'multi'   // single = radio, multi = checkbox
  required?: boolean
  options: CustomizationOption[]
}

/** All groups available for a food category (or specific food). */
export type CustomizationSpec = CustomizationGroup[]

// ─── What the customer chose ─────────────────────────────────────────────────

/** One choice within a group. */
export interface ChosenOption {
  groupId: string
  groupLabel: string
  optionId: string
  optionLabel: string
  priceAdd: number
}

/**
 * Complete set of choices for one cart line or order item.
 * addOnTotal = sum of all priceAdd values.
 */
export interface CustomizationChoice {
  chosen: ChosenOption[]
  addOnTotal: number         // e.g. 20 (for extra cheese + extra patty)
  specialInstructions: string
}

// ─── Cart item stored in db.carts ────────────────────────────────────────────

export interface StoredCartItem {
  foodId: string
  qty: number
  customization?: CustomizationChoice | null
}

// ─── Utility ─────────────────────────────────────────────────────────────────

export function emptyChoice(): CustomizationChoice {
  return { chosen: [], addOnTotal: 0, specialInstructions: '' }
}

export function formatChoice(c: CustomizationChoice | null | undefined): string {
  if (!c || c.chosen.length === 0) {
    return c?.specialInstructions ? `Note: ${c.specialInstructions}` : ''
  }
  const parts = c.chosen.map(o => o.priceAdd > 0 ? `${o.optionLabel} (+₹${o.priceAdd})` : o.optionLabel)
  if (c.specialInstructions) parts.push(`Note: ${c.specialInstructions}`)
  return parts.join(' · ')
}
