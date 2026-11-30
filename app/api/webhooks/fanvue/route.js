import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// X-Fanvue-Signature: "t=<unix seconds>,v0=<hex hmac>[,<hex hmac during rotation>]"
// HMAC-SHA256 over "<t>.<raw body>" with the app's signing secret (Developer Area → Events → View signing secret).
function verify(rawBody, header, secret) {
  if (!header || !secret) return false;
  let timestamp = null;
  const macs = [];
  for (const part of header.split(',')) {
    const [k, v] = part.includes('=') ? part.split('=') : [null, part];
    if (k === 't') timestamp = v;
    else if (k === 'v0' || k === null) macs.push(v);
  }
  if (!timestamp || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  return macs.some((mac) => {
    const a = Buffer.from(String(mac).trim(), 'hex');
    const b = Buffer.from(expected, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });
}

async function handleActionPayment(event) {
  const o = event.data || {};
  const orderId = o.client_reference_id;
  if (!orderId) return 'no_client_reference';

  const { data: order } = await db().from('orders').select('id, status, fan_uuid, creator_id').eq('id', orderId).maybeSingle();
  if (!order) return 'order_not_found';
  if (order.fan_uuid !== o.buyer?.uuid) console.warn('webhook buyer differs from order fan', orderId);

  if (event.type === 'app.experience.action.payment.succeeded') {
    if (!['awaiting_payment', 'expired'].includes(order.status)) return 'already_' + order.status;
    const { data: creator } = await db().from('creators').select('delivery_days').eq('id', order.creator_id).single();
    const now = Date.now();
    await db()
      .from('orders')
      .update({
        status: 'paid',
        purchase_ref: o.purchase_reference,
        hold_expires_at: null,
        paid_at: new Date(now).toISOString(),
        due_at: new Date(now + (creator?.delivery_days ?? 5) * 86400000).toISOString(),
      })
      .eq('id', orderId);
    return 'paid';
  }
  if (event.type === 'app.experience.action.refund.created') {
    await db().from('orders').update({ status: 'refunded' }).eq('id', orderId);
    return 'refunded';
  }
  return 'ignored';
}

export async function POST(request) {
  const raw = await request.text();
  const secret = (process.env.FANVUE_WEBHOOK_SECRET || '').trim();
  if (!verify(raw, request.headers.get('x-fanvue-signature'), secret)) {
    return NextResponse.json({ error: 'invalid_signature' }, { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  // Idempotency: each event id is processed once.
  const { error: dupError } = await db()
    .from('webhook_events')
    .insert({ id: String(event.id), type: String(event.type), payload: event });
  if (dupError) {
    if (dupError.code === '23505') return NextResponse.json({ ok: true, duplicate: true });
    console.error(dupError);
    return NextResponse.json({ error: 'db_failed' }, { status: 500 });
  }

  let outcome = 'ignored';
  try {
    if (String(event.type).startsWith('app.experience.action.')) outcome = await handleActionPayment(event);
  } catch (e) {
    console.error('webhook handling failed', e);
    await db().from('webhook_events').delete().eq('id', String(event.id)); // let Fanvue retry
    return NextResponse.json({ error: 'handler_failed' }, { status: 500 });
  }
  await db().from('webhook_events').update({ processed_at: new Date().toISOString() }).eq('id', String(event.id));
  return NextResponse.json({ ok: true, outcome });
}
