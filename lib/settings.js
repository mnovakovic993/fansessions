import { db } from './supabase';
import { KINDS, KIND_KEYS } from './offers';

export async function loadSettings(creatorId) {
  const [{ data: creator }, { data: offers }] = await Promise.all([
    db().from('creators').select('accepting, delivery_days, guidelines').eq('id', creatorId).single(),
    db().from('offers').select('kind, price_cents, active').eq('creator_id', creatorId),
  ]);
  const byKind = Object.fromEntries((offers || []).map((o) => [o.kind, o]));
  return {
    accepting: creator?.accepting ?? false,
    deliveryDays: creator?.delivery_days ?? 5,
    guidelines: creator?.guidelines ?? '',
    offers: KIND_KEYS.map((kind) => ({
      kind,
      priceCents: byKind[kind]?.price_cents ?? KINDS[kind].defaultPriceCents,
      active: byKind[kind] ? byKind[kind].active : kind !== 'photo',
    })),
  };
}
