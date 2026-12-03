import { db } from './supabase';

export const ORDER_FIELDS =
  'id, kind, price_cents, recipient_name, occasion, details, status, paid_at, due_at, delivery_state, delivery_error, delivered_at, delivered_manually, decline_reason, refund_requested_at, purchase_ref, created_at, fan_uuid, media_uuid, upload_id';

export async function creatorOrder(creatorId, orderId) {
  const { data } = await db().from('orders').select(ORDER_FIELDS).eq('id', orderId).eq('creator_id', creatorId).maybeSingle();
  return data || null;
}

// What the creator's dashboard shows: open orders (oldest due first) and the last 30 finished ones.
export async function ordersForCreator(creatorId) {
  const [{ data: open }, { data: done }] = await Promise.all([
    db().from('orders').select(ORDER_FIELDS).eq('creator_id', creatorId).eq('status', 'paid').order('due_at'),
    db()
      .from('orders')
      .select(ORDER_FIELDS)
      .eq('creator_id', creatorId)
      .in('status', ['delivered', 'declined', 'refunded'])
      .order('created_at', { ascending: false })
      .limit(30),
  ]);
  return { open: (open || []).map(publicOrder), done: (done || []).map(publicOrder) };
}

export function publicOrder(o) {
  return {
    id: o.id,
    kind: o.kind,
    priceCents: o.price_cents,
    recipientName: o.recipient_name,
    occasion: o.occasion,
    details: o.details,
    status: o.status,
    paidAt: o.paid_at,
    dueAt: o.due_at,
    deliveryState: o.delivery_state,
    deliveryError: o.delivery_error,
    deliveredAt: o.delivered_at,
    deliveredManually: o.delivered_manually,
    declineReason: o.decline_reason,
    refundRequestedAt: o.refund_requested_at,
    createdAt: o.created_at,
  };
}

// The fan's view leaves out internal fields.
export function fanOrder(o) {
  const p = publicOrder(o);
  delete p.deliveryError;
  delete p.deliveryState;
  return p;
}

// Orders whose fan is owed a refund: declined, or paid and more than a day past the promised date.
export async function ordersNeedingRefund() {
  const dayAgo = new Date(Date.now() - 86400000).toISOString();
  const fields = ORDER_FIELDS + ', creators(handle, display_name)';
  const [{ data: declined }, { data: late }] = await Promise.all([
    db().from('orders').select(fields).eq('status', 'declined').order('created_at', { ascending: false }).limit(100),
    db().from('orders').select(fields).eq('status', 'paid').lt('due_at', dayAgo).order('due_at').limit(100),
  ]);
  return [...(late || []), ...(declined || [])].map((o) => ({
    ...publicOrder(o),
    creator: o.creators?.handle || o.creators?.display_name || '',
    fanUuid: o.fan_uuid,
    purchaseRef: o.purchase_ref,
  }));
}
