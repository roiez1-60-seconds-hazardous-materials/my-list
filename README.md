# 🛒 הרשימה שלי — רשימת קניות חכמה עם בוט וואטסאפ

אפליקציית רשימת קניות בעברית עם אינטגרציה לוואטסאפ דרך Green API.

## ✨ פיצ'רים

- 📝 הוספת פריטים בודדים או רשימה מרובה
- 🏷️ 9 קטגוריות אוטומטיות (ירקות, חלב, בשר, לחם, שתייה, מכולת, ניקיון, קפואים, תינוקות)
- 📋 4 תבניות מוכנות (שבת, שבועי, מסיבה, תינוק)
- ✅ סימון פריטים כנקנו עם אנימציה
- 💬 בוט וואטסאפ — שלח הודעה והפריט נוסף לרשימה!
- 📤 שיתוף רשימה לוואטסאפ
- 🎉 קונפטי כשמסיימים את כל הרשימה
- 📱 RTL מלא בעברית

## 🚀 הגדרה

### 1. Supabase

צור פרויקט ב-[supabase.com](https://supabase.com) והרץ את ה-SQL הבא:

```sql
CREATE TABLE items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  list_id TEXT DEFAULT 'default',
  name TEXT NOT NULL,
  quantity NUMERIC DEFAULT 1,
  unit TEXT DEFAULT '',
  category TEXT DEFAULT 'אחר',
  emoji TEXT DEFAULT '📦',
  bought BOOLEAN DEFAULT false,
  added_by TEXT DEFAULT 'web',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- אינדקס לשליפה מהירה
CREATE INDEX idx_items_list ON items(list_id);

-- RLS (אופציונלי)
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all" ON items FOR ALL USING (true);
```

### 2. Green API (בוט וואטסאפ)

1. הירשם ב-[green-api.com](https://green-api.com)
2. צור Instance חדש
3. סרוק QR עם הוואטסאפ שלך
4. העתק Instance ID ו-API Token
5. הגדר Webhook URL: `https://YOUR-APP.vercel.app/api/webhook`

### 3. Vercel

הגדר Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
GREENAPI_INSTANCE_ID=1234567890
GREENAPI_TOKEN=abc123...
```

### 4. דיפלוי

```bash
git push origin main
```

Vercel יבנה אוטומטית.

## 📱 שימוש בבוט

שלח הודעה בוואטסאפ למספר שחיברת:

| פקודה | דוגמה |
|---|---|
| הוספת פריטים | `חלב 2 ליטר` |
| רשימה מרובה | `חלב\nביצים\nלחם` |
| הצגת רשימה | `רשימה` |
| סימון כנקנה | `קניתי חלב` |
| מחיקת פריט | `מחק חלב` |
| ניקוי רשימה | `נקה רשימה` |
| עזרה | `עזרה` |

## 🛠️ טכנולוגיות

- Next.js 14
- Supabase (PostgreSQL)
- Green API (WhatsApp)
- CSS Animations
- Rubik + Secular One fonts
