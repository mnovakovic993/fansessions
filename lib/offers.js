// What fans can order. Each kind is one priced action on the creator's Fanvue experience.
export const KINDS = {
  video: {
    label: 'Personal video',
    short: 'video',
    description: 'A short video made just for you or someone you name.',
    mediaType: 'video',
    accept: 'video/*',
    maxBytes: 1024 * 1024 * 1024,
    defaultPriceCents: 2500,
  },
  voice: {
    label: 'Voice message',
    short: 'voice message',
    description: 'A personal voice note, sent straight to your Fanvue messages.',
    mediaType: 'audio',
    accept: 'audio/*',
    maxBytes: 100 * 1024 * 1024,
    defaultPriceCents: 1200,
  },
  photo: {
    label: 'Personal photo',
    short: 'photo',
    description: 'A photo with your name or message, made for you.',
    mediaType: 'image',
    accept: 'image/*',
    maxBytes: 50 * 1024 * 1024,
    defaultPriceCents: 1000,
  },
};
export const KIND_KEYS = Object.keys(KINDS);
export const actionId = (kind) => `custom_${kind}`;
export const money = (cents) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

// Fans write free text. Links, emails, phone numbers and other platforms' names are refused,
// so requests cannot be used to move fans or creators off Fanvue.
const OFF_PLATFORM = [
  /https?:\/\//i,
  /\bwww\./i,
  /\b[a-z0-9-]+\.(com|net|org|io|me|co|app|link|ly|gg|tv)\b/i,
  /[^\s@]+@[^\s@]+\.[a-z]{2,}/i,
  /(\+?\d[\d\s().-]{7,}\d)/,
  /\b(only\s*fans|onlyfans|fansly|patreon|telegram|whats\s*app|snap\s*chat|snapchat|instagram|insta|tiktok|kik|discord|cash\s*app|venmo|paypal)\b/i,
];

export function validateRequest({ kind, recipientName, occasion, details }) {
  const errors = [];
  if (!KINDS[kind]) errors.push('Choose what you would like.');
  const name = String(recipientName || '').trim();
  const occ = String(occasion || '').trim();
  const text = String(details || '').trim();
  if (name.length < 1 || name.length > 60) errors.push('Who is it for? Use 1–60 characters.');
  if (occ.length > 80) errors.push('Keep the occasion under 80 characters.');
  if (text.length < 10 || text.length > 800) errors.push('Describe your request in 10–800 characters.');
  if (OFF_PLATFORM.some((re) => re.test(`${name} ${occ} ${text}`)))
    errors.push('Please leave out links, contact details and other apps. Everything is delivered on Fanvue.');
  return { errors, clean: { kind, recipientName: name, occasion: occ || null, details: text } };
}
