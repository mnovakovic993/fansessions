import { NextResponse } from 'next/server';
import { appUrl } from '@/lib/url';
import { SESSION_COOKIE, setCookie } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST() {
  const res = NextResponse.redirect(new URL('/', appUrl()).toString(), 303);
  setCookie(res, SESSION_COOKIE, '', 0);
  return res;
}
