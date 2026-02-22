import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { parseMessage, formatResponse, formatList } from '@/lib/parser';
import { sendMessage, parseWebhook, detectCommand, getHelpMessage } from '@/lib/greenapi';

export async function POST(request) {
  try {
    const body = await request.json();
    console.log('Webhook received:', JSON.stringify(body).slice(0, 500));

    // Parse the incoming message
    const msg = parseWebhook(body);
    if (!msg || msg.type !== 'text') {
      return NextResponse.json({ ok: true });
    }

    const { text, sender, senderName } = msg;
    console.log(`Message from ${senderName} (${sender}): ${text}`);

    // Detect command
    const command = detectCommand(text);

    switch (command) {
      case 'help': {
        await sendMessage(sender, getHelpMessage());
        break;
      }

      case 'show_list': {
        if (!supabase) {
          await sendMessage(sender, '❌ מסד הנתונים לא מוגדר');
          break;
        }
        const { data: items } = await supabase
          .from('items')
          .select('*')
          .eq('list_id', 'default')
          .order('created_at', { ascending: true });

        await sendMessage(sender, formatList(items || []));
        break;
      }

      case 'clear_list': {
        if (!supabase) {
          await sendMessage(sender, '❌ מסד הנתונים לא מוגדר');
          break;
        }
        await supabase
          .from('items')
          .delete()
          .eq('list_id', 'default');

        await sendMessage(sender, '🧹 הרשימה נוקתה!');
        break;
      }

      case 'remove_item': {
        if (!supabase) {
          await sendMessage(sender, '❌ מסד הנתונים לא מוגדר');
          break;
        }
        const itemName = text.replace(/^(מחק|הסר|הורד)\s+/i, '').trim();
        const { data: deleted } = await supabase
          .from('items')
          .delete()
          .eq('list_id', 'default')
          .ilike('name', `%${itemName}%`)
          .select();

        if (deleted && deleted.length > 0) {
          await sendMessage(sender, `🗑️ "${deleted[0].name}" הוסר מהרשימה`);
        } else {
          await sendMessage(sender, `❌ לא מצאתי "${itemName}" ברשימה`);
        }
        break;
      }

      case 'mark_bought': {
        if (!supabase) {
          await sendMessage(sender, '❌ מסד הנתונים לא מוגדר');
          break;
        }
        const boughtName = text.replace(/^(קניתי|נקנה|סמן)\s+/i, '').trim();
        const { data: updated } = await supabase
          .from('items')
          .update({ bought: true })
          .eq('list_id', 'default')
          .ilike('name', `%${boughtName}%`)
          .select();

        if (updated && updated.length > 0) {
          await sendMessage(sender, `✅ "${updated[0].name}" סומן כנקנה!`);
        } else {
          await sendMessage(sender, `❌ לא מצאתי "${boughtName}" ברשימה`);
        }
        break;
      }

      case 'add_items':
      default: {
        // Parse items from message
        const items = parseMessage(text);
        if (items.length === 0) {
          await sendMessage(sender, '❌ לא הצלחתי לזהות פריטים. נסה שוב, למשל:\nחלב 2 ליטר\nביצים\nלחם');
          break;
        }

        if (supabase) {
          // Insert items to database
          const rows = items.map(item => ({
            list_id: 'default',
            name: item.name,
            quantity: item.quantity,
            unit: item.unit || '',
            category: item.category,
            emoji: item.emoji,
            bought: false,
            added_by: senderName || sender,
          }));

          const { error } = await supabase.from('items').insert(rows);
          if (error) {
            console.error('Supabase insert error:', error);
            await sendMessage(sender, '❌ שגיאה בשמירה: ' + error.message);
            break;
          }
        }

        await sendMessage(sender, formatResponse(items));
        break;
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Green API also sends GET for verification
export async function GET() {
  return NextResponse.json({ status: 'My-List WhatsApp Bot is running 🛒' });
}
