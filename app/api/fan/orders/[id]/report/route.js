import { NextResponse } from 'next/server';
import { currentFan } from '@/lib/session';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// A fan reports a problem with an order (not delivered, not what was asked, inappropriate).
export async function POST(request, { params }) {
  const fan = await currentFan();
  if (!fan) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const reason = String(body.reason || '').trim().slice(0, 1000);
  if (!reason) return NextResponse.json({ error: 'missing_reason' }, { status: 400 });
  const { data: order } = await db().from('orders').select('id, fan_uuid, creator_id').eq('id', params.id).maybeSingle();
  if (!order || order.fan_uuid !== fan.fanUuid || order.creator_id !== fan.creator.id)
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const { error } = await db()
    .from('order_reports')
    .insert({ order_id: order.id, reporter_role: 'fan', reporter_uuid: fan.fanUuid, reason });
  if (error) {
    console.error(error);
    return NextResponse.json({ error: 'db_failed' }, { status: 500 });
  }
  console.warn('ORDER REPORT from fan', order.id);
  return NextResponse.json({ ok: true });
}
