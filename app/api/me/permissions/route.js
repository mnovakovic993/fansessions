import { NextResponse } from 'next/server';
import { currentCreator } from '@/lib/session';
import { accessTokenFor, SCOPES } from '@/lib/fanvue';

export const dynamic = 'force-dynamic';

// Which of the app's permissions the signed-in creator has granted (read from their token; the token itself is never returned).
export async function GET() {
  const creator = await currentCreator();
  if (!creator) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });
  const token = await accessTokenFor(creator);
  let granted = null;
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
    const raw = payload.scp ?? payload.scope ?? payload.scopes ?? null;
    granted = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(' ') : null;
  } catch {
    granted = null;
  }
  const missing = granted ? SCOPES.filter((s) => !['openid', 'offline_access', 'offline'].includes(s) && !granted.includes(s)) : null;
  return NextResponse.json({ granted, missing });
}
