import { NextResponse } from 'next/server';
import { appUrl } from '@/lib/url';
import { currentCreator } from '@/lib/session';
import { db } from '@/lib/supabase';
import { accessTokenFor, apiRequest } from '@/lib/fanvue';
import { KINDS, actionId } from '@/lib/offers';

export const dynamic = 'force-dynamic';

const EXPERIENCE_ID = 'personal-requests';

const ARTICLE = { video: 'a personal video', voice: 'a voice message', photo: 'a personal photo' };
function listKinds(offers) {
  const names = offers.map((o) => ARTICLE[o.kind]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}` : names[0];
}

function appUuid() {
  const id = (process.env.FANVUE_APP_UUID || '').trim();
  if (!id) throw new Error('FANVUE_APP_UUID must be set');
  return id;
}

function summary(exp) {
  if (!exp) return null;
  return {
    uuid: exp.uuid,
    url: exp.url || null,
    reviewStatus: exp.reviewStatus || null,
    reviewRejection: exp.reviewRejection || null,
    publishedAt: exp.publishedAt || null,
    suspendedAt: exp.suspendedAt || null,
  };
}

// Current state of the creator's request experience on Fanvue.
export async function GET() {
  const creator = await currentCreator();
  if (!creator) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });
  if (!creator.experience_uuid) return NextResponse.json({ experience: null });
  try {
    const token = await accessTokenFor(creator);
    const list = await apiRequest('GET', `/experiences?appUuid=${appUuid()}`, token);
    const items = list?.data ?? list?.experiences ?? (Array.isArray(list) ? list : []);
    const exp = items.find((e) => e.uuid === creator.experience_uuid) || null;
    return NextResponse.json({ experience: summary(exp) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'fanvue_failed', status: e.status || null }, { status: 502 });
  }
}

// Publishes (or updates) the request experience on the creator's profile, with one priced action per offer.
export async function POST() {
  const creator = await currentCreator();
  if (!creator) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 });

  const { data: offers } = await db().from('offers').select('id, kind, price_cents, active').eq('creator_id', creator.id);
  const active = (offers || []).filter((o) => o.active && KINDS[o.kind]);
  if (!active.length) return NextResponse.json({ error: 'no_active_offers' }, { status: 400 });

  const days = creator.delivery_days ?? 5;
  const body = {
    appUuid: appUuid(),
    externalExperienceId: EXPERIENCE_ID,
    title: 'Request a personal message',
    description: `Order ${listKinds(active)} made just for you. Tell me who it is for and what to say, pay on Fanvue, and get it in your Fanvue messages within ${days} day${days === 1 ? '' : 's'}.`,
    accessMode: 'FREE',
    deliveryMode: 'EMBEDDED',
    imageUrl: `${appUrl()}/cover.jpg`,
    actions: active.map((o) => ({
      externalActionId: actionId(o.kind),
      title: KINDS[o.kind].label,
      description: `${KINDS[o.kind].description} Delivered in your Fanvue messages within ${days} day${days === 1 ? '' : 's'}.`,
      priceCents: o.price_cents,
    })),
  };

  let result;
  try {
    const token = await accessTokenFor(creator);
    result = await apiRequest('POST', '/experiences', token, body);
  } catch (e) {
    console.error(e);
    const needsReconnect = e.status === 401 || e.status === 403;
    return NextResponse.json(
      { error: needsReconnect ? 'reconnect_required' : 'fanvue_failed', status: e.status || null, detail: e.data || null },
      { status: 502 }
    );
  }

  const exp = result?.experience ?? result;
  // Take down an older experience of this app (the first version sold video calls).
  if (creator.experience_uuid && creator.experience_uuid !== exp.uuid) {
    try {
      const token = await accessTokenFor(creator);
      await apiRequest('POST', `/experiences/${creator.experience_uuid}/unpublish`, token, { appUuid: appUuid() });
    } catch (e) {
      console.warn('could not unpublish the old experience', e.status, e.data);
    }
  }
  await db().from('creators').update({ experience_uuid: exp.uuid, updated_at: new Date().toISOString() }).eq('id', creator.id);
  for (const o of offers || []) {
    await db().from('offers').update({ external_action_id: o.active ? actionId(o.kind) : null }).eq('id', o.id);
  }
  return NextResponse.json({ experience: summary(exp) });
}
