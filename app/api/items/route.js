import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET all items
export async function GET() {
  if (!supabase) {
    return NextResponse.json({ items: [], error: 'DB not configured' });
  }
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('list_id', 'default')
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ items: [], error: error.message }, { status: 500 });
  }
  return NextResponse.json({ items: data || [] });
}

// POST — add items
export async function POST(request) {
  if (!supabase) {
    return NextResponse.json({ error: 'DB not configured' }, { status: 500 });
  }
  const body = await request.json();
  const { items } = body;

  if (!items || !Array.isArray(items)) {
    return NextResponse.json({ error: 'items array required' }, { status: 400 });
  }

  const rows = items.map(item => ({
    list_id: 'default',
    name: item.name,
    quantity: item.quantity || 1,
    unit: item.unit || '',
    category: item.category || 'אחר',
    emoji: item.emoji || '📦',
    bought: false,
    added_by: item.added_by || 'web',
  }));

  const { data, error } = await supabase.from('items').insert(rows).select();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ items: data });
}

// PATCH — update item (toggle bought, change quantity)
export async function PATCH(request) {
  if (!supabase) {
    return NextResponse.json({ error: 'DB not configured' }, { status: 500 });
  }
  const body = await request.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('items')
    .update(updates)
    .eq('id', id)
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ item: data?.[0] });
}

// DELETE — remove item or clear all
export async function DELETE(request) {
  if (!supabase) {
    return NextResponse.json({ error: 'DB not configured' }, { status: 500 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const clearAll = searchParams.get('clearAll');

  if (clearAll === 'true') {
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('list_id', 'default');
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, message: 'All items cleared' });
  }

  if (!id) {
    return NextResponse.json({ error: 'id or clearAll required' }, { status: 400 });
  }

  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
