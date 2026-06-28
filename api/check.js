// api/check.js — Vercel Serverless Function
// This runs on the server, keeping your API key safe.

const NON_JAIN_TERMS = [
  'meat','beef','pork','chicken','lamb','mutton','turkey','duck','veal','venison','bison','goat','lard','bacon','ham',
  'fish','salmon','tuna','cod','tilapia','shrimp','prawn','crab','lobster','scallop','clam','oyster','mussel','squid','anchovy','sardine','herring','mackerel','seafood','fish sauce','oyster sauce','shrimp paste',
  'egg','eggs','egg white','egg yolk','mayonnaise','albumin','lecithin',
  'potato','potatoes','carrot','carrots','onion','onions','spring onion','spring onions','green onion','garlic','garlic powder','garlic extract','sweet potato','cassava','tapioca','leek','leeks','chive','chives','shallot','shallots','beetroot','beet','parsnip','turnip','taro','radish','horseradish','eggplant','aubergine',
  'mushroom','mushrooms','shiitake','mushroom extract','mushroom powder',
  'honey','spinach','bean sprout','beansprout','bean sprouts','beansprouts','gelatin','gelatine','fig','figs','poppy seed','poppy seeds',
]

const JAIN_SAFE = ['ginger', 'ginger powder', 'ginger extract', 'ginger root']

const CATEGORY_MAP = {
  meat:'meat',beef:'meat',pork:'meat',chicken:'meat',lamb:'meat',mutton:'meat',turkey:'meat',duck:'meat',veal:'meat',venison:'meat',bison:'meat',goat:'meat',lard:'meat',bacon:'meat',ham:'meat',
  fish:'fish',salmon:'fish',tuna:'fish',cod:'fish',tilapia:'fish',shrimp:'seafood',prawn:'seafood',crab:'seafood',lobster:'seafood',scallop:'seafood',clam:'seafood',oyster:'seafood',mussel:'seafood',squid:'seafood',anchovy:'fish',sardine:'fish',herring:'fish',mackerel:'fish',seafood:'seafood','fish sauce':'fish','oyster sauce':'seafood','shrimp paste':'seafood',
  egg:'egg',eggs:'egg','egg white':'egg','egg yolk':'egg',mayonnaise:'egg',albumin:'egg',lecithin:'egg',
  potato:'root veg',potatoes:'root veg',carrot:'root veg',carrots:'root veg',onion:'root veg',onions:'root veg','spring onion':'root veg','spring onions':'root veg','green onion':'root veg',garlic:'root veg','garlic powder':'root veg','garlic extract':'root veg','sweet potato':'root veg','sweet potatoes':'root veg',cassava:'root veg',tapioca:'root veg',leek:'root veg',leeks:'root veg',chive:'root veg',chives:'root veg',shallot:'root veg',shallots:'root veg',beetroot:'root veg',beet:'root veg',parsnip:'root veg',parsnips:'root veg',turnip:'root veg',turnips:'root veg',taro:'root veg',radish:'root veg',horseradish:'root veg',eggplant:'root veg',aubergine:'root veg',
  mushroom:'mushroom',mushrooms:'mushroom',shiitake:'mushroom','mushroom extract':'mushroom','mushroom powder':'mushroom',
  honey:'honey',spinach:'spinach','bean sprout':'beansprout',beansprout:'beansprout','bean sprouts':'beansprout',beansprouts:'beansprout',gelatin:'gelatin',gelatine:'gelatin',fig:'fig',figs:'fig','poppy seed':'poppy seeds','poppy seeds':'poppy seeds',
}

// Vague terms that need a warning
const UNCERTAIN_TERMS = ['natural flavour', 'natural flavor', 'natural flavours', 'natural flavoring', 'vegetable extract', 'plant extract', 'dehydrated vegetable', 'mixed vegetables', 'vegetable powder', 'spices', 'seasoning']

function analyzeIngredients(ingredientsList) {
  const violations = []
  const uncertain = []
  const seen = new Set()

  for (const ing of ingredientsList) {
    const lower = ing.toLowerCase().trim()

    // Skip safe exceptions like ginger
    if (JAIN_SAFE.some(safe => lower.includes(safe))) continue

    // Check non-Jain
    let flagged = false
    for (const term of NON_JAIN_TERMS) {
      if (lower.includes(term) && !seen.has(lower)) {
        seen.add(lower)
        const category = CATEGORY_MAP[term] || term
        violations.push({ ingredient: ing, category })
        flagged = true
        break
      }
    }

    // Check uncertain
    if (!flagged && UNCERTAIN_TERMS.some(t => lower.includes(t))) {
      uncertain.push(ing)
    }
  }

  return { violations, uncertain }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { product } = req.body
  if (!product || typeof product !== 'string' || product.length > 200) {
    return res.status(400).json({ error: 'Invalid product name' })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' })
  }

  const prompt = `Search the web for the ingredient list of this food product: "${product}"

Find the official or most reliable source (brand website, supermarket listing, food database).

Reply with ONLY a valid JSON object — no markdown, no explanation:
{
  "product": "Full product name as found",
  "found": true,
  "ingredients": ["ingredient 1", "ingredient 2"],
  "source_note": "e.g. Source: brand website, US formulation"
}

If you cannot find this product, return:
{"found": false, "product": "", "ingredients": [], "source_note": ""}

List ingredients exactly as they appear on the label, as individual items.`

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'web-search-2025-03-05',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1500,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!anthropicRes.ok) {
      const err = await anthropicRes.text()
      console.error('Anthropic error:', err)
      return res.status(502).json({ error: 'Failed to fetch from AI' })
    }

    const data = await anthropicRes.json()
    const text = (data.content || [])
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('')
      .trim()

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return res.status(502).json({ error: 'Could not parse AI response' })
    }

    const parsed = JSON.parse(jsonMatch[0])

    if (!parsed.found || !parsed.ingredients?.length) {
      return res.status(200).json({ found: false, product: '', ingredients: [], violations: [], uncertain: [], sourceNote: '' })
    }

    const { violations, uncertain } = analyzeIngredients(parsed.ingredients)

    return res.status(200).json({
      found: true,
      product: parsed.product,
      ingredients: parsed.ingredients,
      violations,
      uncertain,
      sourceNote: parsed.source_note || '',
    })
  } catch (err) {
    console.error('Handler error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
