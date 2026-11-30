import { redirect } from 'next/navigation';
import { currentCreator } from '@/lib/session';
import { loadSettings } from '@/lib/settings';
import { ordersForCreator } from '@/lib/orders';
import { expireUnpaid } from '@/lib/lifecycle';
import Settings from './Settings';
import Publish from './Publish';
import Orders from './Orders';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const creator = await currentCreator();
  if (!creator) redirect('/');
  await expireUnpaid({ creatorId: creator.id }).catch((e) => console.error('expire failed', e));
  const [settings, orders] = await Promise.all([loadSettings(creator.id), ordersForCreator(creator.id)]);

  return (
    <main className="wrap stack">
      <div className="row spread">
        <div>
          <div className="muted">Made For You</div>
          <h1>Requests</h1>
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="btn secondary" type="submit">Sign out</button>
        </form>
      </div>
      <p className="muted">
        Signed in as {creator.display_name || creator.handle || 'your Fanvue account'}
        {creator.handle ? ` (@${creator.handle})` : ''}.
      </p>
      <Orders initial={orders} />
      <Settings initial={settings} />
      <Publish hasExperience={!!creator.experience_uuid} />
      <div className="footer">
        <a href="/support">Help &amp; Support</a>
        <a href="/terms">Terms of Service</a>
        <a href="/privacy">Privacy Policy</a>
      </div>
    </main>
  );
}
