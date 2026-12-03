import MENU_ITEMS from '../data/menu';

// Deduplicate dishes that appear in both lunch/tiffin and dinner specials (keep first occurrence)
const getUniqueMenu = () => {
  const seen = new Set();
  return MENU_ITEMS.filter((item) => {
    const key = item.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const UNIQUE_MENU = getUniqueMenu();

const extractBudget = (text) => {
  const lower = text.toLowerCase();
  // Match patterns like "400rs", "rs 400", "₹400", "under 400", "only 400", "400 rupees", "400"
  const currencyMatch = lower.match(/(?:rs\.?|₹|inr)\s*(\d{1,5})|(\d{1,5})\s*(?:rs\.?|rupees?|inr|₹)/i);
  if (currencyMatch) {
    return parseInt(currencyMatch[1] || currencyMatch[2], 10);
  }
  const keywordMatch = lower.match(/(?:under|below|within|budget|only|for|upto|up to|max|around)\s*(\d{1,5})/i);
  if (keywordMatch) {
    return parseInt(keywordMatch[1], 10);
  }
  const standaloneNumber = lower.match(/\b(\d{2,4})\b/);
  if (standaloneNumber) {
    return parseInt(standaloneNumber[1], 10);
  }
  return null;
};

const detectCategoryFilter = (lower) => {
  if (/(tiffin|breakfast|dosa|idli|idly|vada|poori|upma|pesarattu|uttapam|bonda|punugulu)/i.test(lower)) {
    return 'tiffin';
  }
  if (/(lunch|meals|thali)/i.test(lower)) {
    return 'lunch';
  }
  if (/(dinner|naan|parotta|noodles|fried rice)/i.test(lower)) {
    return 'dinner';
  }
  if (/(dessert|sweet|ice cream|kulfi|gulab|rasmalai|kesari)/i.test(lower)) {
    return 'desserts';
  }
  if (/(drink|beverage|tea|coffee|milk|lassi|coke|sprite|pepsi|juice)/i.test(lower)) {
    return 'beverages';
  }
  return null;
};

const detectVegPreference = (lower) => {
  if (/(non[-\s]?veg|chicken|mutton|fish|egg)/i.test(lower)) return 'nonveg';
  if (/(pure veg|\bveg\b|vegetarian)/i.test(lower)) return 'veg';
  return null;
};

const buildSmartCombo = (items, dietPool, budget) => {
  if (!budget || budget < 70) return null;

  // Pick a balanced combo within budget: 1 main/tiffin + optional bread/snack + dessert/drink
  const mains = items
    .filter((i) => i.price <= budget && (i.category === 'lunch' || i.category === 'dinner' || i.category === 'tiffin'))
    .sort((a, b) => b.rating - a.rating || b.price - a.price);

  if (mains.length === 0) return null;

  const combo = [];
  let remaining = budget;

  // Pick best main dish using up to ~75% of budget when budget >= 150
  const targetMainMax = budget >= 180 ? Math.floor(budget * 0.75) : budget;
  const mainPick = mains.find((m) => m.price <= targetMainMax) || mains[0];
  combo.push(mainPick);
  remaining -= mainPick.price;

  // Try adding a dessert or beverage within remaining budget
  const extras = dietPool
    .filter((i) => i.id !== mainPick.id && i.price <= remaining && (i.category === 'desserts' || i.category === 'beverages'))
    .sort((a, b) => b.rating - a.rating);

  if (extras.length > 0) {
    combo.push(extras[0]);
    remaining -= extras[0].price;
  }

  // If still budget left, add a tiffin or side dish
  const sides = dietPool
    .filter((i) => !combo.some((c) => c.id === i.id) && i.price <= remaining && i.price >= 20)
    .sort((a, b) => b.rating - a.rating);

  if (sides.length > 0) {
    combo.push(sides[0]);
    remaining -= sides[0].price;
  }

  if (combo.length < 2) return null;

  const totalCost = budget - remaining;
  return {
    items: combo,
    totalCost,
    saved: remaining,
  };
};

const EDUCATION_OR_STUDY_REGEX = /\b(education|educational|study|studying|homework|assignment|exam|exams|test|syllabus|subject|math|maths|mathematics|algebra|calculus|geometry|trigonometry|physics|chemistry|biology|science|history|geography|economics|english|grammar|essay|paragraph|thesis|school|college|university|degree|python|java|javascript|html|css|react|coding|code|programming|algorithm|database|sql|notes|definition|formula|theorem|photosynthesis|newton|solve|equation|teacher|student|learn|tutorial|quiz|mcq|interview|gk|general knowledge)\b/i;
const MATH_EXPRESSION_REGEX = /\d+\s*[+\-*/=^]\s*\d+/;

const isEducationQuery = (lower) => {
  // Never treat food/restaurant queries as educational even if they mention "code" (e.g. coupon code)
  if (/(biryani|dosa|idli|tiffin|lunch|dinner|food|dish|menu|meal|snack|drink|dessert|veg|spicy|rs|₹|rupee|coupon|festdec|table|order)/i.test(lower)) {
    return false;
  }
  return EDUCATION_OR_STUDY_REGEX.test(lower) || MATH_EXPRESSION_REGEX.test(lower);
};

/**
 * Generates a structured chatbot reply from the customer's question using the live MENU_ITEMS catalog.
 * Returns { text: string, items: Array, combo?: { items, totalCost, saved }, suggestions?: string[] }
 */
export const getChatbotReply = (rawInput, vegOnlyMode = false) => {
  const input = (rawInput || '').trim();
  const lower = input.toLowerCase();

  if (!input) {
    return {
      text: "Ask me anything about our menu! For example: \"Which food is most delicious?\" or \"I have ₹400, what can I get?\"",
      items: [],
    };
  }

  // Education / study / non-food academic questions
  if (isEducationQuery(lower)) {
    return {
      text: "😊 I'm only here to help with food items and dining in this restaurant, not education or study topics!\n\nPlease ask me about our delicious dishes, tiffins, meals, or your budget 😊🍽️",
      items: [],
      suggestions: ['Most delicious food?', 'Best tiffin items', 'I have ₹400, what can I get?'],
    };
  }

  // Greeting
  if (/^(hi|hello|hey|hii|namaste|good morning|good evening|good afternoon)\b/i.test(lower)) {
    return {
      text: "Hello! 👋 Welcome to Friends Restaurant. Tell me your craving or budget (e.g., \"I have ₹400\") and I'll pick the tastiest dishes for you!",
      items: [],
      suggestions: ['Most delicious food?', 'Best tiffin items', 'I have ₹400, what can I get?', 'Veg under ₹200'],
    };
  }

  const budget = extractBudget(lower);
  const categoryFilter = detectCategoryFilter(lower);
  const vegPref = detectVegPreference(lower);

  let dietPool = [...UNIQUE_MENU];

  if (vegOnlyMode || vegPref === 'veg') {
    dietPool = dietPool.filter((item) => item.isVeg);
  } else if (vegPref === 'nonveg') {
    dietPool = dietPool.filter((item) => !item.isVeg);
  }

  let pool = [...dietPool];

  if (categoryFilter) {
    const catPool = pool.filter((item) => item.category === categoryFilter);
    if (catPool.length > 0) pool = catPool;
  }

  // Check specific dish name keywords (biryani, dosa, idli, mandi, paneer, chicken, mutton, etc.)
  const specificKeywords = ['biryani', 'dosa', 'idli', 'mandi', 'paneer', 'chicken', 'mutton', 'fish', 'fried rice', 'noodles', 'curd rice', 'meals', 'gulab jamun', 'rasmalai', 'kulfi', 'ice cream', 'coffee', 'tea'];
  const matchedKeyword = specificKeywords.find((kw) => lower.includes(kw));
  if (matchedKeyword && !categoryFilter) {
    const kwMatches = pool.filter((item) => item.name.toLowerCase().includes(matchedKeyword));
    if (kwMatches.length > 0) {
      pool = kwMatches;
    }
  }

  // 1. BUDGET QUERY ("i have only 400rs", "under 200", etc.)
  if (budget !== null) {
    const affordable = pool
      .filter((item) => item.price <= budget)
      .sort((a, b) => b.rating - a.rating || b.price - a.price);

    if (affordable.length === 0) {
      const cheapest = [...UNIQUE_MENU].sort((a, b) => a.price - b.price).slice(0, 3);
      return {
        text: `Our dishes start from ₹10! With ₹${budget}, here are our most affordable options right above your budget:`,
        items: cheapest,
        suggestions: ['Items under ₹50', 'Best tiffin under ₹100'],
      };
    }

    const topPicks = affordable.slice(0, 4);
    const combo = buildSmartCombo(affordable, dietPool, budget);
    const scopeLabel = categoryFilter ? ` ${categoryFilter}` : vegPref === 'veg' ? ' veg' : '';

    let text = `With **₹${budget}**, you have ${affordable.length} great${scopeLabel} choices! Here are the top-rated items you can order right now:`;
    if (combo) {
      const comboNames = combo.items.map((c) => `${c.name} (₹${c.price})`).join(' + ');
      text += `\n\n✨ **Best Value Meal Combo (₹${combo.totalCost}):** ${comboNames}`;
      if (combo.saved > 0) {
        text += ` — with ₹${combo.saved} left!`;
      }
    }

    return {
      text,
      items: topPicks,
      suggestions: ['Most delicious food?', 'Best tiffin items', 'Spicy dishes'],
    };
  }

  // 2. SPICY CRAVING
  if (/(spicy|hot|mirchi|karam|andhra|masala)/i.test(lower)) {
    const spicyPool = pool
      .filter((item) =>
        /(biryani|curry|fry|karam|mirchi|gutti|fish|mutton|chicken|masala|gongura)/i.test(
          `${item.name} ${item.description}`
        )
      )
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);

    return {
      text: "🌶️ Looking for bold flavor? Here are our top spicy favorites (tip: for curries & biryanis you can pick **Medium** or **Spicy** right in your Cart!):",
      items: spicyPool,
      suggestions: ['I have ₹300', 'Most delicious food?', 'Best dessert to cool down'],
    };
  }

  // 3. QUICK / FAST PREP
  if (/(quick|fast|instant|urgent|10 min|ready)/i.test(lower)) {
    const quickItems = pool
      .filter((item) => {
        const mins = parseInt(item.time, 10);
        return !Number.isNaN(mins) && mins <= 10;
      })
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);

    return {
      text: "⚡ Need something fast? These delicious items are ready in **10 minutes or less**:",
      items: quickItems,
      suggestions: ['Best tiffin items', 'I have ₹200'],
    };
  }

  // 4. MOST DELICIOUS / TASTY / BEST / POPULAR / CATEGORY PICKS
  if (
    /(delicious|tasty|best|popular|famous|special|top|recommend|must|yummy|good|eat|suggest|tiffin|lunch|dinner|dessert|drink|beverage)/i.test(lower) ||
    matchedKeyword
  ) {
    const topRated = pool
      .sort((a, b) => b.rating - a.rating || a.price - b.price)
      .slice(0, 4);

    let intro = "🌟 Here are our **most delicious & top-rated** dishes loved by guests:";
    if (categoryFilter === 'tiffin') {
      intro = "🥞 Our **most popular Tiffin favorites** (fresh, crispy & hot):";
    } else if (categoryFilter === 'lunch') {
      intro = "🍛 Top **most delicious Lunch picks**:";
    } else if (categoryFilter === 'dinner') {
      intro = "🍽️ Best **Dinner crowd favorites**:";
    } else if (categoryFilter === 'desserts') {
      intro = "🍨 Sweetest **top-rated Desserts**:";
    } else if (categoryFilter === 'beverages') {
      intro = "🥤 Most refreshing **Beverages**:";
    } else if (matchedKeyword) {
      intro = `✨ Here are our best **${matchedKeyword}** picks:`;
    }

    return {
      text: intro,
      items: topRated,
      suggestions: ['I have ₹400, what can I get?', 'Best tiffin items', 'Spicy dishes'],
    };
  }

  // 5. TABLE BOOKING / ABOUT / HELP
  if (/(book|table|reserve|hours|open|time|rating|review)/i.test(lower)) {
    return {
      text: "🪑 We're open **7:00 AM – 11:00 PM** daily! You can reserve a table anytime from **Book Table** on the Home screen, or check guest reviews & rate us in **Profile → About & Ratings**.",
      items: [],
      suggestions: ['Most delicious food?', 'I have ₹400'],
    };
  }

  // DEFAULT FALLBACK
  const topFallback = pool.sort((a, b) => b.rating - a.rating).slice(0, 3);
  return {
    text: "😊 Please ask me anything related to food items in this restaurant! Here are a few customer favorites right now—or try *\"I have ₹400\"* or *\"Best tiffin\"*:",
    items: topFallback,
    suggestions: ['Most delicious food?', 'Best tiffin items', 'I have ₹400, what can I get?'],
  };
};
