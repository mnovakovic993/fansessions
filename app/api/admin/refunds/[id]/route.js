import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/admin';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// Support marks that the fan's refund has been requested from Fanvue support.
export async function POST(_request, { params }) {
  if (!(await currentAdmin())) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const { error } = await db().from('orders').update({ refund_requested_at: new Date().toISOString() }).eq('id', params.id);
  if (error) return NextResponse.json({ error: 'db_failed' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
