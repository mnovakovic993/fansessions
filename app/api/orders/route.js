import { NextResponse } from 'next/server';
import { currentCreator } from '@/lib/session';
import { ordersForCreator } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export async function GET() {
  const creator = await currentCreator();
  if (!creator) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });
  return NextResponse.json(await ordersForCreator(creator.id));
}
