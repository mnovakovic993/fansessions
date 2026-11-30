import { NextResponse } from 'next/server';
import { currentCreator } from '@/lib/session';
import { db } from '@/lib/supabase';
import { loadSettings } from '@/lib/settings';
import { KINDS } from '@/lib/offers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const creator = await currentCreator();
  if (!creator) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });
  return NextResponse.json(await loadSettings(creator.id));
}

export async function PUT(request) {
  const creator = await currentCreator();
  if (!creator) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'invalid_json' }, { status: 400 });

  const errors = [];
  const offers = Array.isArray(body.offers) ? body.offers.filter((o) => KINDS[o.kind]) : [];
  for (const o of offers) {
    if (!Number.isInteger(o.priceCents) || o.priceCents < 300 || o.priceCents > 50000)
      errors.push(`${KINDS[o.kind].label}: price must be between $3 and $500`);
  }
  const deliveryDays = Number(body.deliveryDays);
  if (!Number.isInteger(deliveryDays) || deliveryDays < 1 || deliveryDays > 14) errors.push('Delivery time must be 1–14 days');
  const guidelines = String(body.guidelines || '').trim();
  if (guidelines.length > 600) errors.push('Keep your guidelines under 600 characters');
  if (errors.length) return NextResponse.json({ error: 'validation', details: errors }, { status: 400 });

  const client = db();
  const { error: e1 } = await client
    .from('creators')
    .update({ accepting: !!body.accepting, delivery_days: deliveryDays, guidelines: guidelines || null, updated_at: new Date().toISOString() })
    .eq('id', creator.id);
  const { error: e2 } = offers.length
    ? await client.from('offers').upsert(
        offers.map((o) => ({ creator_id: creator.id, kind: o.kind, price_cents: o.priceCents, active: !!o.active })),
        { onConflict: 'creator_id,kind' }
      )
    : { error: null };
  if (e1 || e2) {
    console.error(e1 || e2);
    return NextResponse.json({ error: 'db_failed' }, { status: 500 });
  }
  return NextResponse.json(await loadSettings(creator.id));
}
