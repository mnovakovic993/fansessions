export const SUPPORT_EMAIL = 'milos.novakovic.web@gmail.com';
export const OPERATOR = 'Milos Novakovic';
export const UPDATED = '30 November 2026';
export const APP_NAME = 'Made For You';
export const APP_STORE_URL = 'https://www.fanvue.com/apps';

export function LegalPage({ title, children }) {
  return (
    <main className="wrap stack" style={{ maxWidth: 760 }}>
      <div>
        <div className="muted">
          <a href="/">Made For You</a>
        </div>
        <h1>{title}</h1>
        <div className="muted">Last updated: {UPDATED}</div>
      </div>
      <div className="legal">{children}</div>
    </main>
  );
}
