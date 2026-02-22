// Hebrew grocery item parser for WhatsApp bot
// Handles messages like:
// "חלב 2 ליטר" → { name: "חלב", quantity: 2, unit: "ליטר" }
// "ביצים\nלחם\nגבינה" → 3 items
// "תוסיף חלב" → { name: "חלב", quantity: 1 }

const CATEGORY_KEYWORDS = {
  'ירקות ופירות': ['עגבניה', 'עגבניות', 'מלפפון', 'מלפפונים', 'בצל', 'שום', 'גזר', 'תפוח', 'תפוחים', 'בננה', 'בננות', 'תפוז', 'לימון', 'אבוקדו', 'פלפל', 'חסה', 'כרוב', 'ברוקולי', 'תירס', 'תפוח אדמה', 'בטטה', 'קישוא', 'חציל', 'פטרוזיליה', 'כוסברה', 'שמיר', 'נענע', 'אננס', 'מנגו', 'ענבים', 'תות', 'אפרסק', 'שזיף', 'אבטיח', 'מלון'],
  'מוצרי חלב': ['חלב', 'גבינה', 'יוגורט', 'שמנת', 'קוטג', 'שוקו', 'חמאה', 'לבן', 'קפיר', 'גבינה צהובה', 'גבינה לבנה', 'מוצרלה', 'פרמזן', 'ריקוטה', 'שמנת מתוקה', 'שמנת חמוצה'],
  'בשר ודגים': ['עוף', 'חזה עוף', 'שניצל', 'בקר', 'כבש', 'טחון', 'נקניק', 'נקניקיות', 'סטייק', 'דג', 'סלמון', 'טונה', 'אמנון', 'דניס', 'שרימפס', 'קבב', 'המבורגר', 'פרגית', 'כנפיים', 'שוקיים'],
  'לחם ומאפים': ['לחם', 'פיתה', 'פיתות', 'חלה', 'בגט', 'לחמניה', 'לחמניות', 'טורטיה', 'קרואסון', 'עוגיות', 'עוגה', 'מאפין'],
  'שתייה': ['מים', 'מיץ', 'קולה', 'בירה', 'יין', 'סודה', 'ספרייט', 'פנטה', 'אנרגיה', 'תה', 'קפה', 'קפה נמס', 'קפסולות'],
  'מכולת': ['אורז', 'פסטה', 'שקדים', 'אגוזים', 'קמח', 'סוכר', 'מלח', 'פלפל שחור', 'שמן', 'שמן זית', 'חומוס', 'טחינה', 'רסק', 'קטשופ', 'מיונז', 'חרדל', 'סויה', 'ביצים', 'ביצה', 'שימורים', 'תירס שימורים', 'זיתים', 'חמוצים', 'במבה', 'ביסלי', 'חטיף', 'שוקולד', 'נוטלה', 'דבש', 'ריבה', 'חמאת בוטנים', 'גרנולה', 'קורנפלקס', 'שיבולת שועל'],
  'ניקיון': ['סבון', 'שמפו', 'מרכך', 'נייר טואלט', 'מגבונים', 'אקונומיקה', 'פיירקס', 'סנו', 'נוזל כלים', 'אבקת כביסה', 'מרכך כביסה', 'שקיות אשפה', 'ספוג', 'נייר סופג'],
  'קפואים': ['פיצה', 'שניצל קפוא', 'ירקות קפואים', 'גלידה', 'בורקס', 'קרטיב'],
  'תינוקות': ['חיתולים', 'מגבונים לתינוק', 'פורמולה', 'מטרנה', 'סימילאק', 'מחית']
};

const UNIT_MAP = {
  'ליטר': 'ליטר', 'ל': 'ליטר', 'לי': 'ליטר',
  'קילו': 'ק"ג', 'ק"ג': 'ק"ג', 'קג': 'ק"ג', 'kg': 'ק"ג',
  'גרם': 'גרם', 'גר': 'גרם', 'g': 'גרם',
  'מ"ל': 'מ"ל', 'מל': 'מ"ל', 'ml': 'מ"ל',
  'יחידות': 'יח\'', 'יחידה': 'יח\'', 'יח': 'יח\'',
  'חבילה': 'חבילה', 'חבילות': 'חבילות', 'חב': 'חבילה',
  'קרטון': 'קרטון', 'שקית': 'שקית', 'שקיות': 'שקיות',
  'בקבוק': 'בקבוק', 'בקבוקים': 'בקבוקים',
  'קופסה': 'קופסה', 'קופסאות': 'קופסאות', 'פחית': 'פחית', 'פחיות': 'פחיות'
};

const EMOJI_MAP = {
  'ירקות ופירות': '🥬',
  'מוצרי חלב': '🥛',
  'בשר ודגים': '🥩',
  'לחם ומאפים': '🍞',
  'שתייה': '🥤',
  'מכולת': '🛒',
  'ניקיון': '🧹',
  'קפואים': '🧊',
  'תינוקות': '👶',
  'אחר': '📦'
};

// Detect category for an item
function detectCategory(name) {
  const lower = name.trim();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw) || kw.includes(lower)) {
        return category;
      }
    }
  }
  return 'אחר';
}

// Parse a single line into an item
function parseLine(line) {
  line = line.trim();
  if (!line) return null;

  // Remove common prefixes
  line = line.replace(/^(תוסיף|תוסיפי|תכניס|תכניסי|הוסף|הוסיפי|צריך|צריכה|לקנות|קנה|קני)\s+/i, '');

  // Try pattern: "name quantity unit" — e.g. "חלב 2 ליטר"
  const match1 = line.match(/^(.+?)\s+(\d+\.?\d*)\s*(.*)$/);
  if (match1) {
    const name = match1[1].trim();
    const quantity = parseFloat(match1[2]);
    const rawUnit = match1[3].trim().toLowerCase();
    const unit = UNIT_MAP[rawUnit] || rawUnit || '';
    const category = detectCategory(name);
    return { name, quantity, unit, category, emoji: EMOJI_MAP[category] };
  }

  // Try pattern: "quantity name" — e.g. "2 חלב"
  const match2 = line.match(/^(\d+\.?\d*)\s+(.+)$/);
  if (match2) {
    const quantity = parseFloat(match2[1]);
    let rest = match2[2].trim();
    // Check if rest starts with a unit
    const unitMatch = rest.match(/^(\S+)\s+(.+)$/);
    if (unitMatch && UNIT_MAP[unitMatch[1].toLowerCase()]) {
      const unit = UNIT_MAP[unitMatch[1].toLowerCase()];
      const name = unitMatch[2].trim();
      const category = detectCategory(name);
      return { name, quantity, unit, category, emoji: EMOJI_MAP[category] };
    }
    const category = detectCategory(rest);
    return { name: rest, quantity, unit: '', category, emoji: EMOJI_MAP[category] };
  }

  // Just a name
  const category = detectCategory(line);
  return { name: line, quantity: 1, unit: '', category, emoji: EMOJI_MAP[category] };
}

// Parse full message into items array
export function parseMessage(text) {
  if (!text || typeof text !== 'string') return [];

  // Split by newlines, commas, or "ו" connector
  const lines = text
    .split(/[\n,]+/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  const items = [];
  for (const line of lines) {
    const parsed = parseLine(line);
    if (parsed) {
      items.push(parsed);
    }
  }
  return items;
}

// Format items for WhatsApp response
export function formatResponse(items) {
  if (items.length === 0) return '❌ לא הצלחתי לזהות פריטים. נסה שוב כמו:\nחלב 2 ליטר\nביצים\nלחם';

  let msg = `✅ נוספו ${items.length} פריטים לרשימה:\n\n`;
  for (const item of items) {
    const qty = item.quantity > 1 || item.unit ? ` (${item.quantity}${item.unit ? ' ' + item.unit : ''})` : '';
    msg += `${item.emoji} ${item.name}${qty}\n`;
  }
  return msg;
}

// Format full list for WhatsApp
export function formatList(items) {
  if (items.length === 0) return '📋 הרשימה ריקה!';

  // Group by category
  const groups = {};
  for (const item of items) {
    const cat = item.category || 'אחר';
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(item);
  }

  let msg = '📋 *רשימת קניות — הרשימה שלי* 🛒\n\n';
  for (const [cat, catItems] of Object.entries(groups)) {
    const emoji = EMOJI_MAP[cat] || '📦';
    msg += `*${emoji} ${cat}*\n`;
    for (const item of catItems) {
      const check = item.bought ? '✅' : '⬜';
      const qty = item.quantity > 1 || item.unit ? ` — ${item.quantity}${item.unit ? ' ' + item.unit : ''}` : '';
      msg += `${check} ${item.name}${qty}\n`;
    }
    msg += '\n';
  }

  const bought = items.filter(i => i.bought).length;
  msg += `━━━━━━━━━━━━━━━\n`;
  msg += `📊 ${bought}/${items.length} נקנו`;
  return msg;
}

export { EMOJI_MAP, CATEGORY_KEYWORDS, detectCategory };
