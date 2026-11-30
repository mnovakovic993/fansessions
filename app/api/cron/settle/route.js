import { NextResponse } from 'next/server';
import { expireUnpaid } from '@/lib/lifecycle';

export const dynamic = 'force-dynamic';

// Called once a day by Vercel Cron (vercel.json). With CRON_SECRET set, Vercel sends it as a Bearer token.
export async function GET(request) {
  const secret = (process.env.CRON_SECRET || '').trim();
  const auth = request.headers.get('authorization') || '';
  const fromVercelCron = (request.headers.get('user-agent') || '').startsWith('vercel-cron/');
  if (secret ? auth !== `Bearer ${secret}` : !fromVercelCron) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ ok: true, ...(await expireUnpaid()) });
}
