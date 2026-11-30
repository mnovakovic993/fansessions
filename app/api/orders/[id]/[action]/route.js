import { NextResponse } from 'next/server';
import { currentCreator } from '@/lib/session';
import { db } from '@/lib/supabase';
import { KINDS } from '@/lib/offers';
import { creatorOrder, publicOrder } from '@/lib/orders';
import { startUpload, completeUpload, tryDeliver } from '@/lib/delivery';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const fail = (error, status = 400, extra = {}) => NextResponse.json({ error, ...extra }, { status });

// Creator actions on one paid order: upload → complete → deliver, or decline, or mark as sent by hand.
export async function POST(request, { params }) {
  const creator = await currentCreator();
  if (!creator) return fail('not_signed_in', 401);
  const order = await creatorOrder(creator.id, params.id);
  if (!order) return fail('not_found', 404);
  const body = await request.json().catch(() => ({}));
  const open = order.status === 'paid';

  try {
    switch (params.action) {
      case 'upload': {
        if (!open) return fail('not_open', 409);
        const sizeBytes = Number(body.sizeBytes);
        const kind = KINDS[order.kind];
        if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) return fail('invalid_size');
        if (sizeBytes > kind.maxBytes) return fail('too_large', 400, { maxBytes: kind.maxBytes });
        const type = String(body.contentType || '');
        if (type && !type.startsWith(kind.accept.replace('/*', '/'))) return fail('wrong_type', 400, { expected: kind.accept });
        return NextResponse.json(await startUpload(creator, order, { filename: body.filename, sizeBytes }));
      }
      case 'complete': {
        if (!open || !order.upload_id) return fail('not_uploading', 409);
        const parts = Array.isArray(body.parts) ? body.parts : [];
        if (!parts.length || parts.some((p) => !Number.isInteger(p.partNumber) || typeof p.etag !== 'string'))
          return fail('invalid_parts');
        await completeUpload(creator, order, parts);
        return NextResponse.json({ ok: true });
      }
      case 'deliver': {
        if (order.status === 'delivered') return NextResponse.json({ state: 'delivered' });
        if (!open || !order.media_uuid) return fail('not_uploaded', 409);
        const note = String(body.note || '').slice(0, 1000);
        return NextResponse.json(await tryDeliver(creator, order, note));
      }
      case 'mark-sent': {
        if (!open) return fail('not_open', 409);
        await db()
          .from('orders')
          .update({ status: 'delivered', delivered_manually: true, delivered_at: new Date().toISOString(), delivery_error: null })
          .eq('id', order.id);
        break;
      }
      case 'decline': {
        if (!open) return fail('not_open', 409);
        const reason = String(body.reason || '').trim().slice(0, 500);
        if (!reason) return fail('missing_reason');
        await db().from('orders').update({ status: 'declined', decline_reason: reason }).eq('id', order.id);
        if (body.report) {
          await db()
            .from('order_reports')
            .insert({ order_id: order.id, reporter_role: 'creator', reporter_uuid: creator.fanvue_user_uuid, reason });
          console.warn('ORDER REPORT from creator', order.id);
        }
        break;
      }
      default:
        return fail('unknown_action', 404);
    }
  } catch (e) {
    console.error(`order ${params.action} failed`, e.status, e.data || e.message);
    const reconnect = e.status === 401 || e.status === 403;
    return fail(reconnect ? 'reconnect_required' : 'fanvue_failed', 502, { status: e.status || null, detail: e.data?.message || null });
  }
  return NextResponse.json(publicOrder(await creatorOrder(creator.id, order.id)));
}
