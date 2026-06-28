// All non-Jain ingredients and their category labels
export const NON_JAIN_MAP = {
  // Meat
  meat: 'meat', beef: 'meat', pork: 'meat', chicken: 'meat', lamb: 'meat',
  mutton: 'meat', turkey: 'meat', duck: 'meat', veal: 'meat', venison: 'meat',
  bison: 'meat', goat: 'meat', lard: 'meat', bacon: 'meat', ham: 'meat',
  pepperoni: 'meat', salami: 'meat', prosciutto: 'meat',

  // Fish & Seafood
  fish: 'fish', salmon: 'fish', tuna: 'fish', cod: 'fish', tilapia: 'fish',
  shrimp: 'seafood', prawn: 'seafood', crab: 'seafood', lobster: 'seafood',
  scallop: 'seafood', clam: 'seafood', oyster: 'seafood', mussel: 'seafood',
  squid: 'seafood', anchovy: 'fish', sardine: 'fish', herring: 'fish',
  mackerel: 'fish', seafood: 'seafood', 'fish sauce': 'fish',
  'oyster sauce': 'seafood', 'shrimp paste': 'seafood',

  // Eggs
  egg: 'egg', eggs: 'egg', 'egg white': 'egg', 'egg yolk': 'egg',
  mayonnaise: 'egg', albumin: 'egg', lecithin: 'egg',

  // Root vegetables
  potato: 'root veg', potatoes: 'root veg',
  carrot: 'root veg', carrots: 'root veg',
  onion: 'root veg', onions: 'root veg',
  'spring onion': 'root veg', 'spring onions': 'root veg', 'green onion': 'root veg',
  garlic: 'root veg', 'garlic powder': 'root veg', 'garlic extract': 'root veg',
  'sweet potato': 'root veg', 'sweet potatoes': 'root veg',
  cassava: 'root veg', tapioca: 'root veg',
  leek: 'root veg', leeks: 'root veg',
  chive: 'root veg', chives: 'root veg',
  shallot: 'root veg', shallots: 'root veg',
  beetroot: 'root veg', beet: 'root veg',
  parsnip: 'root veg', parsnips: 'root veg',
  turnip: 'root veg', turnips: 'root veg',
  taro: 'root veg',
  radish: 'root veg', horseradish: 'root veg',
  eggplant: 'root veg', aubergine: 'root veg',

  // Mushrooms
  mushroom: 'mushroom', mushrooms: 'mushroom',
  'shiitake': 'mushroom', 'oyster mushroom': 'mushroom',
  'mushroom extract': 'mushroom', 'mushroom powder': 'mushroom',

  // Other non-Jain
  honey: 'honey',
  spinach: 'spinach',
  'bean sprout': 'beansprout', beansprout: 'beansprout',
  'bean sprouts': 'beansprout', beansprouts: 'beansprout',
  gelatin: 'gelatin', gelatine: 'gelatin',
  fig: 'fig', figs: 'fig',
  'poppy seed': 'poppy seeds', 'poppy seeds': 'poppy seeds',
}

// Ginger is explicitly Jain-friendly — check for this before flagging
export const JAIN_SAFE_EXCEPTIONS = ['ginger', 'ginger powder', 'ginger extract']

export function analyzeIngredients(ingredientsList) {
  const violations = []
  const seen = new Set()

  for (const ing of ingredientsList) {
    const lower = ing.toLowerCase().trim()

    // Skip if it's ginger (safe exception)
    if (JAIN_SAFE_EXCEPTIONS.some(safe => lower.includes(safe))) continue

    // Check against all non-Jain terms
    for (const [term, category] of Object.entries(NON_JAIN_MAP)) {
      if (lower.includes(term) && !seen.has(lower)) {
        seen.add(lower)
        violations.push({ ingredient: ing, category })
        break
      }
    }
  }

  return violations
}

export const CATEGORY_LABELS = {
  meat: '🚫 Meat',
  fish: '🚫 Fish',
  seafood: '🚫 Seafood',
  egg: '🚫 Egg',
  'root veg': '🌱 Root vegetable',
  mushroom: '🍄 Mushroom',
  honey: '🍯 Honey',
  spinach: '🥬 Spinach',
  beansprout: '🌱 Beansprout',
  gelatin: '🚫 Gelatin',
  fig: '🚫 Fig',
  'poppy seeds': '🚫 Poppy seeds',
}
