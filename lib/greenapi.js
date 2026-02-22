// Green API WhatsApp integration
// Docs: https://green-api.com/en/docs/

const GREENAPI_URL = process.env.GREENAPI_INSTANCE_URL; // e.g. https://api.green-api.com
const GREENAPI_INSTANCE = process.env.GREENAPI_INSTANCE_ID;
const GREENAPI_TOKEN = process.env.GREENAPI_TOKEN;

function getBaseUrl() {
  if (!GREENAPI_INSTANCE || !GREENAPI_TOKEN) {
    throw new Error('Green API credentials not configured');
  }
  const base = GREENAPI_URL || 'https://api.green-api.com';
  return `${base}/waInstance${GREENAPI_INSTANCE}`;
}

// Send a text message
export async function sendMessage(chatId, text) {
  const url = `${getBaseUrl()}/sendMessage/${GREENAPI_TOKEN}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatId, message: text }),
  });
  if (!res.ok) {
    const err = await res.text();
    console.error('Green API sendMessage error:', err);
    throw new Error(`Failed to send message: ${res.status}`);
  }
  return res.json();
}

// Parse incoming webhook notification
export function parseWebhook(body) {
  // Green API sends different types
  const type = body.typeWebhook;

  if (type === 'incomingMessageReceived') {
    const msg = body.messageData;
    const sender = body.senderData?.chatId || body.senderData?.sender;
    const senderName = body.senderData?.senderName || '';

    if (msg.typeMessage === 'textMessage') {
      return {
        type: 'text',
        text: msg.textMessageData?.textMessage || '',
        sender,
        senderName,
        timestamp: body.timestamp,
      };
    }

    if (msg.typeMessage === 'extendedTextMessage') {
      return {
        type: 'text',
        text: msg.extendedTextMessageData?.text || '',
        sender,
        senderName,
        timestamp: body.timestamp,
      };
    }
  }

  return null;
}

// Bot command handler
export function detectCommand(text) {
  const lower = text.trim().toLowerCase();

  if (lower === 'רשימה' || lower === 'הצג רשימה' || lower === 'מה ברשימה' || lower === 'list') {
    return 'show_list';
  }
  if (lower === 'נקה' || lower === 'נקה רשימה' || lower === 'מחק הכל' || lower === 'clear') {
    return 'clear_list';
  }
  if (lower.startsWith('מחק ') || lower.startsWith('הסר ') || lower.startsWith('הורד ')) {
    return 'remove_item';
  }
  if (lower.startsWith('קניתי ') || lower.startsWith('נקנה ') || lower.startsWith('סמן ')) {
    return 'mark_bought';
  }
  if (lower === 'עזרה' || lower === 'help' || lower === '?') {
    return 'help';
  }

  // Default: add items
  return 'add_items';
}

export function getHelpMessage() {
  return `🛒 *הרשימה שלי — בוט רשימת קניות*

📝 *הוספת פריטים:*
פשוט כתוב את הפריטים:
חלב 2 ליטר
ביצים
לחם 3

📋 *הצגת רשימה:*
כתוב "רשימה"

✅ *סימון כנקנה:*
"קניתי חלב"

🗑️ *מחיקת פריט:*
"מחק חלב"

🧹 *ניקוי רשימה:*
"נקה רשימה"

❓ *עזרה:*
"עזרה"`;
}
