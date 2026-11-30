import { db } from './supabase';

export const HOLD_MINUTES = 30;

// An order nobody paid for is closed once its hold runs out. A late payment still marks it paid (see the webhook).
export async function expireUnpaid({ creatorId } = {}) {
  let q = db()
    .from('orders')
    .update({ status: 'expired' })
    .eq('status', 'awaiting_payment')
    .lt('hold_expires_at', new Date().toISOString());
  if (creatorId) q = q.eq('creator_id', creatorId);
  const { data, error } = await q.select('id');
  if (error) console.error('expire unpaid orders failed', error);
  return { expired: data?.length || 0 };
}
