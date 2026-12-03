// The app's public address. PUBLIC_APP_URL (own domain) wins over the older APP_URL.
export function appUrl() {
  return (process.env.PUBLIC_APP_URL || process.env.APP_URL || '').trim().replace(/\/$/, '');
}
