const SPICE_ELIGIBLE_CATEGORIES = new Set(['lunch', 'dinner']);

const EXCLUDED_KEYWORDS = [
  'dosa',
  'idli',
  'idly',
  'uttapam',
  'pesarattu',
  'upma',
  'poori',
  'chapathi',
  'naan',
  'parotta',
  'vada',
  'bonda',
  'punugulu',
  'bajji',
  'omelette',
  'chutney',
  'pickle',
  'curd',
  'white rice',
  'jeera rice',
  'curd rice',
  'lemon rice',
  'pulihora',
  'sambar',
  'rasam',
  'soup',
  'meals',
  'tea',
  'milk',
  'coffee',
  'ice cream',
  'kulfi',
  'gulab jamun',
  'rasmalai',
  'kesari',
  'salad',
  'lassi',
  'coke',
  'sprite',
  'pepsi',
  'water',
  'bun',
  'cocktail',
];

const SPICE_KEYWORDS = [
  'biryani',
  'mandi',
  'curry',
  'fry',
  'kurma',
  'masala',
  'pappu',
  'dal',
  'vankaya',
  'fried rice',
  'noodles',
];

/**
 * Returns true if the menu item should offer Medium / Spicy customization in the cart
 * (e.g. biryanis, curries, fries, mandis, fried rice, noodles — excluding tiffin items like dosa/idli, beverages, and desserts).
 */
export const isSpiceCustomizable = (item) => {
  if (!item || !item.name) return false;
  const category = (item.category || '').toLowerCase();
  if (category === 'beverages' || category === 'desserts' || category === 'tiffin') {
    return false;
  }

  const name = item.name.toLowerCase();
  if (EXCLUDED_KEYWORDS.some((kw) => name.includes(kw))) {
    return false;
  }

  if (SPICE_ELIGIBLE_CATEGORIES.has(category)) {
    return SPICE_KEYWORDS.some((kw) => name.includes(kw));
  }

  return SPICE_KEYWORDS.some((kw) => name.includes(kw));
};

export const SPICE_LEVELS = [
  { id: 'Medium', label: 'Medium', icon: '🌶️' },
  { id: 'Spicy', label: 'Spicy', icon: '🔥' },
];
