'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';

// ===== DATA =====
const CATEGORIES = [
  { id: 'all', name: 'הכל', emoji: '🛒' },
  { id: 'ירקות ופירות', name: 'ירקות ופירות', emoji: '🥬' },
  { id: 'מוצרי חלב', name: 'מוצרי חלב', emoji: '🥛' },
  { id: 'בשר ודגים', name: 'בשר ודגים', emoji: '🥩' },
  { id: 'לחם ומאפים', name: 'לחם ומאפים', emoji: '🍞' },
  { id: 'שתייה', name: 'שתייה', emoji: '🥤' },
  { id: 'מכולת', name: 'מכולת', emoji: '🛒' },
  { id: 'ניקיון', name: 'ניקיון', emoji: '🧹' },
  { id: 'קפואים', name: 'קפואים', emoji: '🧊' },
  { id: 'תינוקות', name: 'תינוקות', emoji: '👶' },
];

const CATEGORY_KEYWORDS = {
  'ירקות ופירות': ['עגבניה', 'עגבניות', 'מלפפון', 'מלפפונים', 'בצל', 'שום', 'גזר', 'תפוח', 'בננה', 'בננות', 'תפוז', 'לימון', 'אבוקדו', 'פלפל', 'חסה', 'ברוקולי', 'תירס', 'תפוח אדמה', 'בטטה', 'קישוא', 'חציל', 'פטרוזיליה', 'כוסברה', 'נענע', 'מנגו', 'ענבים', 'תות', 'אבטיח'],
  'מוצרי חלב': ['חלב', 'גבינה', 'יוגורט', 'שמנת', 'קוטג', 'שוקו', 'חמאה', 'לבן', 'קפיר', 'גבינה צהובה', 'גבינה לבנה', 'מוצרלה', 'פרמזן'],
  'בשר ודגים': ['עוף', 'חזה עוף', 'שניצל', 'בקר', 'טחון', 'נקניק', 'נקניקיות', 'סטייק', 'דג', 'סלמון', 'טונה', 'שרימפס', 'המבורגר', 'כנפיים'],
  'לחם ומאפים': ['לחם', 'פיתה', 'פיתות', 'חלה', 'בגט', 'לחמניה', 'טורטיה', 'קרואסון', 'עוגיות', 'עוגה'],
  'שתייה': ['מים', 'מיץ', 'קולה', 'בירה', 'יין', 'סודה', 'תה', 'קפה', 'קפסולות'],
  'מכולת': ['אורז', 'פסטה', 'קמח', 'סוכר', 'מלח', 'שמן', 'שמן זית', 'חומוס', 'טחינה', 'רסק', 'קטשופ', 'מיונז', 'ביצים', 'זיתים', 'במבה', 'ביסלי', 'שוקולד', 'נוטלה', 'דבש', 'גרנולה', 'קורנפלקס'],
  'ניקיון': ['סבון', 'שמפו', 'מרכך', 'נייר טואלט', 'מגבונים', 'אקונומיקה', 'נוזל כלים', 'אבקת כביסה', 'שקיות אשפה', 'ספוג', 'נייר סופג'],
  'קפואים': ['פיצה', 'ירקות קפואים', 'גלידה', 'בורקס'],
  'תינוקות': ['חיתולים', 'מגבונים לתינוק', 'פורמולה', 'מטרנה', 'סימילאק', 'מחית'],
};

const TEMPLATES = [
  { name: 'שבת', emoji: '🕯️', items: ['חלה 2', 'יין', 'עוף', 'אורז', 'ירקות לסלט', 'חומוס', 'טחינה', 'פלפל', 'עגבניות', 'מלפפונים'] },
  { name: 'בסיסי שבועי', emoji: '📋', items: ['חלב 2 ליטר', 'לחם', 'ביצים', 'גבינה צהובה', 'עגבניות', 'מלפפונים', 'פירות', 'שמן זית', 'אורז', 'פסטה'] },
  { name: 'מסיבה', emoji: '🎉', items: ['צ\'יפס', 'במבה', 'ביסלי', 'קולה', 'סודה', 'פיצה קפואה', 'שוקולד', 'גלידה', 'חטיפים', 'כוסות חד פעמיות'] },
  { name: 'תינוק', emoji: '👶', items: ['חיתולים', 'מגבונים לתינוק', 'פורמולה', 'מחית ירקות', 'מחית פירות', 'ביסקוויטים לתינוק'] },
];

const EMOJI_MAP = {
  'ירקות ופירות': '🥬', 'מוצרי חלב': '🥛', 'בשר ודגים': '🥩',
  'לחם ומאפים': '🍞', 'שתייה': '🥤', 'מכולת': '🛒',
  'ניקיון': '🧹', 'קפואים': '🧊', 'תינוקות': '👶', 'אחר': '📦',
};

function detectCategory(name) {
  const lower = name.trim();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw) || kw.includes(lower)) return cat;
    }
  }
  return 'אחר';
}

function parseItemText(text) {
  text = text.trim();
  const match = text.match(/^(.+?)\s+(\d+\.?\d*)\s*(.*)$/);
  if (match) {
    return { name: match[1].trim(), quantity: parseFloat(match[2]), unit: match[3].trim() };
  }
  const match2 = text.match(/^(\d+\.?\d*)\s+(.+)$/);
  if (match2) {
    return { name: match2[2].trim(), quantity: parseFloat(match2[1]), unit: '' };
  }
  return { name: text, quantity: 1, unit: '' };
}

// ===== MAIN COMPONENT =====
export default function KanyoliApp() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [toast, setToast] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [activeTab, setActiveTab] = useState('list');
  const [loading, setLoading] = useState(true);

  // Form state
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');
  const [newItemUnit, setNewItemUnit] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('אחר');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Load items
  useEffect(() => {
    loadItems();
    // Poll for updates every 10 seconds (for WhatsApp bot sync)
    const interval = setInterval(loadItems, 10000);
    return () => clearInterval(interval);
  }, []);

  async function loadItems() {
    try {
      const res = await fetch('/api/items');
      const data = await res.json();
      if (data.items) {
        setItems(data.items);
      }
    } catch (err) {
      // Fallback to localStorage
      const saved = localStorage.getItem('my-list-items');
      if (saved) setItems(JSON.parse(saved));
    } finally {
      setLoading(false);
    }
  }

  // Save to localStorage as fallback
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('my-list-items', JSON.stringify(items));
    }
  }, [items, loading]);

  function showToastMsg(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  // Check if all items bought → confetti
  useEffect(() => {
    if (items.length > 0 && items.every(i => i.bought)) {
      setConfetti(true);
      setTimeout(() => setConfetti(false), 3000);
    }
  }, [items]);

  // Add items
  async function addItems(newItems) {
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: newItems }),
      });
      const data = await res.json();
      if (data.items) {
        setItems(prev => [...prev, ...data.items]);
      }
    } catch {
      // Fallback: add locally
      const localItems = newItems.map((item, i) => ({
        id: Date.now() + i,
        ...item,
        bought: false,
        created_at: new Date().toISOString(),
      }));
      setItems(prev => [...prev, ...localItems]);
    }
    showToastMsg(`✅ נוספו ${newItems.length} פריטים`);
  }

  // Toggle bought
  async function toggleBought(item) {
    const newBought = !item.bought;
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, bought: newBought } : i));
    try {
      await fetch('/api/items', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, bought: newBought }),
      });
    } catch {}
  }

  // Delete item
  async function deleteItem(id) {
    setItems(prev => prev.filter(i => i.id !== id));
    try {
      await fetch(`/api/items?id=${id}`, { method: 'DELETE' });
    } catch {}
  }

  // Clear all
  async function clearAll() {
    if (!confirm('למחוק את כל הרשימה?')) return;
    setItems([]);
    try {
      await fetch('/api/items?clearAll=true', { method: 'DELETE' });
    } catch {}
    showToastMsg('🧹 הרשימה נוקתה');
  }

  // Handle form submit
  function handleAddSubmit(e) {
    e.preventDefault();

    if (bulkMode) {
      const lines = bulkText.split('\n').filter(l => l.trim());
      const newItems = lines.map(line => {
        const parsed = parseItemText(line);
        const category = detectCategory(parsed.name);
        return { ...parsed, category, emoji: EMOJI_MAP[category] };
      });
      if (newItems.length > 0) {
        addItems(newItems);
        setBulkText('');
        setShowAddModal(false);
      }
      return;
    }

    if (!newItemName.trim()) return;
    const category = newItemCategory !== 'אחר' ? newItemCategory : detectCategory(newItemName);
    addItems([{
      name: newItemName.trim(),
      quantity: parseFloat(newItemQty) || 1,
      unit: newItemUnit,
      category,
      emoji: EMOJI_MAP[category],
    }]);
    setNewItemName('');
    setNewItemQty('1');
    setNewItemUnit('');
    setNewItemCategory('אחר');
    setShowAddModal(false);
  }

  // Load template
  function loadTemplate(template) {
    const newItems = template.items.map(text => {
      const parsed = parseItemText(text);
      const category = detectCategory(parsed.name);
      return { ...parsed, category, emoji: EMOJI_MAP[category] };
    });
    addItems(newItems);
    setShowTemplates(false);
    showToastMsg(`📋 נטענה תבנית "${template.name}"`);
  }

  // Share to WhatsApp
  function shareToWhatsApp() {
    const groups = {};
    for (const item of items.filter(i => !i.bought)) {
      const cat = item.category || 'אחר';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }

    let msg = '🛒 *רשימת קניות — הרשימה שלי*\n\n';
    for (const [cat, catItems] of Object.entries(groups)) {
      const emoji = EMOJI_MAP[cat] || '📦';
      msg += `*${emoji} ${cat}*\n`;
      for (const item of catItems) {
        const qty = item.quantity > 1 || item.unit ? ` — ${item.quantity}${item.unit ? ' ' + item.unit : ''}` : '';
        msg += `⬜ ${item.name}${qty}\n`;
      }
      msg += '\n';
    }

    const remaining = items.filter(i => !i.bought).length;
    msg += `📊 ${remaining} פריטים לקנייה`;

    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
    setShowShare(false);
  }

  // Filtered items
  const filteredItems = useMemo(() => {
    let result = items;
    if (activeCategory !== 'all') {
      result = result.filter(i => i.category === activeCategory);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(i => i.name.toLowerCase().includes(q));
    }
    return result.sort((a, b) => (a.bought ? 1 : 0) - (b.bought ? 1 : 0));
  }, [items, activeCategory, search]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts = { all: items.length };
    for (const item of items) {
      const cat = item.category || 'אחר';
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [items]);

  const boughtCount = items.filter(i => i.bought).length;
  const progress = items.length > 0 ? (boughtCount / items.length) * 100 : 0;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100dvh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
          <div style={{ fontFamily: 'Secular One', fontSize: 20, color: '#7c3aed' }}>הרשימה שלי</div>
          <div style={{ color: '#9ca3af', fontSize: 14, marginTop: 4 }}>טוען...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      {/* Confetti */}
      {confetti && (
        <div className="confetti-container">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="confetti-piece"
              style={{
                left: `${Math.random() * 100}%`,
                background: ['#7c3aed', '#f472b6', '#34d399', '#fbbf24', '#60a5fa'][Math.floor(Math.random() * 5)],
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Header */}
      <header className="header">
        <div className="header-top">
          <div className="logo">🛒 הרשימה שלי</div>
          <div className="header-actions">
            <button className="header-btn" onClick={() => setShowTemplates(true)} title="תבניות">📋</button>
            <button className="header-btn" onClick={clearAll} title="נקה הכל">🗑️</button>
          </div>
        </div>
        <div className="progress-wrap">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-text">
          <span>{boughtCount} מתוך {items.length} נקנו</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </header>

      {/* Search */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            type="text"
            placeholder="חיפוש פריט..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="categories">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            className={`cat-chip ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <span>{cat.emoji}</span>
            <span>{cat.name}</span>
            {categoryCounts[cat.id] > 0 && (
              <span className="cat-count">{categoryCounts[cat.id]}</span>
            )}
          </button>
        ))}
      </div>

      {/* Items */}
      <div className="items-section">
        {filteredItems.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🛒</div>
            <div className="empty-title">הרשימה ריקה!</div>
            <div className="empty-subtitle">
              לחץ על ➕ להוספת פריטים<br />
              או שלח הודעה בוואטסאפ לבוט
            </div>
          </div>
        ) : (
          filteredItems.map(item => {
            const catClass = item.category
              ? `cat-${item.category.split(' ')[0]}`
              : '';
            return (
              <div
                key={item.id}
                className={`item-card ${item.bought ? 'bought' : ''} ${catClass}`}
                onClick={() => toggleBought(item)}
              >
                <div className="item-checkbox">
                  {item.bought ? '✓' : ''}
                </div>
                <div className="item-emoji">{item.emoji || '📦'}</div>
                <div className="item-info">
                  <div className="item-name">{item.name}</div>
                  {item.added_by && item.added_by !== 'web' && (
                    <div className="item-meta">נוסף ע״י {item.added_by}</div>
                  )}
                </div>
                {(item.quantity > 1 || item.unit) && (
                  <div className="item-qty">
                    {item.quantity}{item.unit ? ' ' + item.unit : ''}
                  </div>
                )}
                <button
                  className="item-delete"
                  onClick={e => { e.stopPropagation(); deleteItem(item.id); }}
                >
                  ✕
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* FABs */}
      <div className="fab-container">
        <button className="fab fab-add" onClick={() => setShowAddModal(true)}>＋</button>
        <button className="fab fab-whatsapp" onClick={shareToWhatsApp}>💬</button>
      </div>

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        <button className={`nav-item ${activeTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTab('list')}>
          <span className="nav-icon">📝</span>
          <span className="nav-label">רשימה</span>
        </button>
        <button className={`nav-item ${activeTab === 'templates' ? 'active' : ''}`} onClick={() => { setActiveTab('templates'); setShowTemplates(true); }}>
          <span className="nav-icon">📋</span>
          <span className="nav-label">תבניות</span>
        </button>
        <button className={`nav-item ${activeTab === 'share' ? 'active' : ''}`} onClick={shareToWhatsApp}>
          <span className="nav-icon">📤</span>
          <span className="nav-label">שיתוף</span>
        </button>
        <button className={`nav-item ${activeTab === 'bot' ? 'active' : ''}`} onClick={() => { setActiveTab('bot'); setShowShare(true); }}>
          <span className="nav-icon">🤖</span>
          <span className="nav-label">בוט</span>
        </button>
      </nav>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-title">➕ הוספת פריטים</div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button
                className={`cat-chip ${!bulkMode ? 'active' : ''}`}
                onClick={() => setBulkMode(false)}
              >פריט בודד</button>
              <button
                className={`cat-chip ${bulkMode ? 'active' : ''}`}
                onClick={() => setBulkMode(true)}
              >רשימה מרובה</button>
            </div>

            <form onSubmit={handleAddSubmit}>
              {bulkMode ? (
                <div className="form-group">
                  <label className="form-label">רשום פריטים (כל שורה = פריט)</label>
                  <textarea
                    className="form-input"
                    rows={6}
                    placeholder={'חלב 2 ליטר\nביצים\nלחם 3\nגבינה צהובה'}
                    value={bulkText}
                    onChange={e => setBulkText(e.target.value)}
                    autoFocus
                    style={{ resize: 'vertical' }}
                  />
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label className="form-label">שם הפריט</label>
                    <input
                      className="form-input"
                      placeholder="למשל: חלב"
                      value={newItemName}
                      onChange={e => {
                        setNewItemName(e.target.value);
                        setNewItemCategory(detectCategory(e.target.value));
                      }}
                      autoFocus
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">כמות</label>
                      <input
                        className="form-input"
                        type="number"
                        min="0.5"
                        step="0.5"
                        value={newItemQty}
                        onChange={e => setNewItemQty(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">יחידה</label>
                      <select
                        className="form-input"
                        value={newItemUnit}
                        onChange={e => setNewItemUnit(e.target.value)}
                      >
                        <option value="">—</option>
                        <option value="ליטר">ליטר</option>
                        <option value='ק"ג'>ק״ג</option>
                        <option value="גרם">גרם</option>
                        <option value="חבילה">חבילה</option>
                        <option value="שקית">שקית</option>
                        <option value="בקבוק">בקבוק</option>
                        <option value="קופסה">קופסה</option>
                        <option value="פחית">פחית</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">קטגוריה: {EMOJI_MAP[newItemCategory] || '📦'} {newItemCategory}</label>
                  </div>
                </>
              )}
              <button type="submit" className="btn btn-primary">
                {bulkMode ? '➕ הוסף הכל' : '➕ הוסף לרשימה'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                ביטול
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {showTemplates && (
        <div className="modal-overlay" onClick={() => setShowTemplates(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-title">📋 תבניות מוכנות</div>
            <div className="templates-grid">
              {TEMPLATES.map(t => (
                <div key={t.name} className="template-card" onClick={() => loadTemplate(t)}>
                  <div className="template-icon">{t.emoji}</div>
                  <div className="template-name">{t.name}</div>
                  <div className="template-count">{t.items.length} פריטים</div>
                </div>
              ))}
            </div>
            <button className="btn btn-secondary" onClick={() => setShowTemplates(false)}>סגור</button>
          </div>
        </div>
      )}

      {/* Bot Info Modal */}
      {showShare && (
        <div className="modal-overlay" onClick={() => setShowShare(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-title">🤖 בוט וואטסאפ</div>
            <div style={{ lineHeight: 1.8, fontSize: 14, color: '#374151' }}>
              <p style={{ marginBottom: 12 }}>
              שלח הודעה למספר הוואטסאפ של הבוט כדי להוסיף פריטים לרשימה!
              </p>
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: 14, marginBottom: 16 }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>📝 הוספת פריטים:</div>
                <div style={{ fontFamily: 'monospace', fontSize: 13 }}>
                  חלב 2 ליטר<br />
                  ביצים<br />
                  לחם 3
                </div>
              </div>
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, padding: 14, marginBottom: 16 }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>⚡ פקודות:</div>
                <div style={{ fontSize: 13 }}>
                  <b>רשימה</b> — הצג את הרשימה<br />
                  <b>קניתי חלב</b> — סמן כנקנה<br />
                  <b>מחק חלב</b> — הסר מהרשימה<br />
                  <b>נקה רשימה</b> — מחק הכל<br />
                  <b>עזרה</b> — הצג עזרה
                </div>
              </div>
              <p style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center' }}>
                הפריטים מסתנכרנים בזמן אמת בין האפליקציה לוואטסאפ
              </p>
            </div>
            <button className="btn btn-secondary" onClick={() => setShowShare(false)}>סגור</button>
          </div>
        </div>
      )}
    </div>
  );
}
