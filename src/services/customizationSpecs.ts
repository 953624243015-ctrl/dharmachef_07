/**
 * Customization specs for each food category.
 *
 * Keyed by food.category OR food.id for per-item overrides.
 * priceAdd is in Indian Rupees (₹).  Zero means no extra charge.
 */
import type { CustomizationSpec } from '../types/customization'

const teaCoffee: CustomizationSpec = [
  {
    id: 'sugar',
    label: 'Sugar Level',
    type: 'single',
    required: true,
    options: [
      { id: 'no_sugar',     label: 'No Sugar',     priceAdd: 0 },
      { id: 'low_sugar',    label: 'Low Sugar',    priceAdd: 0 },
      { id: 'medium_sugar', label: 'Medium Sugar', priceAdd: 0 },
      { id: 'high_sugar',   label: 'High Sugar',   priceAdd: 0 },
    ],
  },
  {
    id: 'strength',
    label: 'Strength',
    type: 'single',
    required: true,
    options: [
      { id: 'light',  label: 'Light',  priceAdd: 0 },
      { id: 'normal', label: 'Normal', priceAdd: 0 },
      { id: 'strong', label: 'Strong', priceAdd: 0 },
    ],
  },
  {
    id: 'milk',
    label: 'Milk Level',
    type: 'single',
    required: true,
    options: [
      { id: 'less_milk',   label: 'Less Milk',   priceAdd: 0 },
      { id: 'normal_milk', label: 'Normal Milk', priceAdd: 0 },
      { id: 'extra_milk',  label: 'Extra Milk',  priceAdd: 10 },
    ],
  },
]

const pizza: CustomizationSpec = [
  {
    id: 'crust',
    label: 'Crust',
    type: 'single',
    required: true,
    options: [
      { id: 'thin',         label: 'Thin Crust',    priceAdd: 0  },
      { id: 'regular',      label: 'Regular Crust', priceAdd: 0  },
      { id: 'cheese_burst', label: 'Cheese Burst',  priceAdd: 40 },
    ],
  },
  {
    id: 'toppings',
    label: 'Extra Toppings (multi-select)',
    type: 'multi',
    required: false,
    options: [
      { id: 'cheese',    label: 'Extra Cheese', priceAdd: 20 },
      { id: 'mushroom',  label: 'Mushroom',     priceAdd: 20 },
      { id: 'onion',     label: 'Onion',        priceAdd: 10 },
      { id: 'capsicum',  label: 'Capsicum',     priceAdd: 10 },
      { id: 'olives',    label: 'Olives',       priceAdd: 20 },
      { id: 'jalapenos', label: 'Jalapeños',    priceAdd: 20 },
      { id: 'paneer',    label: 'Paneer',       priceAdd: 30 },
    ],
  },
]

const burger: CustomizationSpec = [
  {
    id: 'addons',
    label: 'Add-ons',
    type: 'multi',
    required: false,
    options: [
      { id: 'extra_cheese', label: 'Extra Cheese', priceAdd: 20 },
      { id: 'extra_patty',  label: 'Extra Patty',  priceAdd: 30 },
      { id: 'lettuce',      label: 'Extra Lettuce',priceAdd: 0  },
      { id: 'extra_sauce',  label: 'Extra Sauce',  priceAdd: 0  },
    ],
  },
  {
    id: 'remove',
    label: 'Remove Ingredients',
    type: 'multi',
    required: false,
    options: [
      { id: 'no_onion',  label: 'No Onion',  priceAdd: 0 },
      { id: 'no_sauce',  label: 'No Sauce',  priceAdd: 0 },
      { id: 'no_pickle', label: 'No Pickle', priceAdd: 0 },
    ],
  },
]

const biriyani: CustomizationSpec = [
  {
    id: 'spice',
    label: 'Spice Level',
    type: 'single',
    required: true,
    options: [
      { id: 'mild',   label: 'Mild',   priceAdd: 0 },
      { id: 'medium', label: 'Medium', priceAdd: 0 },
      { id: 'hot',    label: 'Hot 🌶', priceAdd: 0 },
    ],
  },
  {
    id: 'biriyani_extras',
    label: 'Extras',
    type: 'multi',
    required: false,
    options: [
      { id: 'extra_masala', label: 'Extra Masala', priceAdd: 20 },
      { id: 'less_oil',     label: 'Less Oil',     priceAdd: 0  },
      { id: 'extra_raita',  label: 'Extra Raita',  priceAdd: 15 },
    ],
  },
]

/** Map food.category → CustomizationSpec */
const SPEC_BY_CATEGORY: Record<string, CustomizationSpec> = {
  beverages: teaCoffee,
  'fast-food': burger,
  biriyani,
}

/** Map food.id prefix → CustomizationSpec (overrides category spec) */
const SPEC_BY_FOOD_PREFIX: Array<[string, CustomizationSpec]> = [
  ['f-filtercoffee', teaCoffee],
  ['f-lassi', []],           // no customization for lassi
  ['f-lemon-soda', []],
  ['f-burger', burger],
  ['f-momos', []],
  ['f-biryani', biriyani],
  ['f-chettinad', biriyani], // chicken chettinad → spice level
]

export function getCustomizationSpec(food: { id: string; category: string }): CustomizationSpec {
  for (const [prefix, spec] of SPEC_BY_FOOD_PREFIX) {
    if (food.id.startsWith(prefix)) return spec
  }
  return SPEC_BY_CATEGORY[food.category] ?? []
}

export { teaCoffee, pizza, burger, biriyani }
