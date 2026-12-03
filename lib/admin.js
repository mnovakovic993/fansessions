import { currentCreator } from './session';

// Made For You support staff: the Fanvue accounts listed in ADMIN_FANVUE_UUIDS (comma-separated).
// Falls back to the operator's own account.
const FALLBACK = ['467f7b5e-ee95-47b1-ba16-179d4abc22f7'];

export async function currentAdmin() {
  const creator = await currentCreator();
  if (!creator) return null;
  const list = (process.env.ADMIN_FANVUE_UUIDS || '').split(',').map((s) => s.trim()).filter(Boolean);
  return (list.length ? list : FALLBACK).includes(creator.fanvue_user_uuid) ? creator : null;
}
