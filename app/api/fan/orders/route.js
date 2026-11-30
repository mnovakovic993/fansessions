import { NextResponse } from 'next/server';
import { currentFan } from '@/lib/session';
import { db } from '@/lib/supabase';
import { validateRequest } from '@/lib/offers';
import { fanContactability } from '@/lib/delivery';
import { HOLD_MINUTES } from '@/lib/lifecycle';
import { ORDER_FIELDS, fanOrder } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export async function GET() {
  const fan = await currentFan();
  if (!fan) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });
  const { data } = await db()
    .from('orders')
    .select(ORDER_FIELDS)
    .eq('creator_id', fan.creator.id)
    .eq('fan_uuid', fan.fanUuid)
    .in('status', ['paid', 'delivered', 'declined', 'refunded'])
    .order('created_at', { ascending: false })
    .limit(20);
  return NextResponse.json({ orders: (data || []).map(fanOrder) });
}

// Saves the fan's request before payment. Fanvue's purchase dialog then charges for it,
// and the payment webhook marks it paid.
export async function POST(request) {
  const fan = await currentFan();
  if (!fan) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });
  if (!fan.creator.accepting) return NextResponse.json({ error: 'not_accepting' }, { status: 409 });

  const body = await request.json().catch(() => ({}));
  const { errors, clean } = validateRequest(body);
  if (errors.length) return NextResponse.json({ error: 'validation', details: errors }, { status: 400 });

  const { data: offer } = await db()
    .from('offers')
    .select('id, kind, price_cents, external_action_id')
    .eq('creator_id', fan.creator.id)
    .eq('kind', clean.kind)
    .eq('active', true)
    .not('external_action_id', 'is', null)
    .maybeSingle();
  if (!offer) return NextResponse.json({ error: 'unknown_offer' }, { status: 404 });

  // Delivery goes through Fanvue messages, so a fan who cannot receive them must not pay.
  if ((await fanContactability(fan.creator, fan.fanUuid)) === 'not_contactable')
    return NextResponse.json({ error: 'not_contactable' }, { status: 409 });

  // A fan retrying after a cancelled payment replaces their earlier unpaid request.
  await db()
    .from('orders')
    .update({ status: 'expired' })
    .eq('creator_id', fan.creator.id)
    .eq('fan_uuid', fan.fanUuid)
    .eq('status', 'awaiting_payment');

  const { data, error } = await db()
    .from('orders')
    .insert({
      creator_id: fan.creator.id,
      fan_uuid: fan.fanUuid,
      offer_id: offer.id,
      kind: offer.kind,
      price_cents: offer.price_cents,
      recipient_name: clean.recipientName,
      occasion: clean.occasion,
      details: clean.details,
      status: 'awaiting_payment',
      hold_expires_at: new Date(Date.now() + HOLD_MINUTES * 60000).toISOString(),
    })
    .select('id')
    .single();
  if (error) {
    console.error(error);
    return NextResponse.json({ error: 'db_failed' }, { status: 500 });
  }
  return NextResponse.json({ orderId: data.id, externalActionId: offer.external_action_id });
}
