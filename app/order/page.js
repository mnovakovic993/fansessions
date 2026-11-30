import { currentFan } from '@/lib/session';
import { db } from '@/lib/supabase';
import { KINDS } from '@/lib/offers';
import { ORDER_FIELDS, fanOrder } from '@/lib/orders';
import OrderForm from './OrderForm';
import MyOrders from './MyOrders';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Request a personal message · Made For You' };

export default async function OrderPage() {
  const fan = await currentFan();
  if (!fan) {
    return (
      <main className="wrap stack">
        <h1>Session expired</h1>
        <p className="muted">Close this window and open the request page from the creator’s profile again.</p>
      </main>
    );
  }
  const creator = fan.creator;
  const [{ data: offers }, { data: mine }] = await Promise.all([
    db()
      .from('offers')
      .select('kind, price_cents')
      .eq('creator_id', creator.id)
      .eq('active', true)
      .not('external_action_id', 'is', null),
    db()
      .from('orders')
      .select(ORDER_FIELDS)
      .eq('creator_id', creator.id)
      .eq('fan_uuid', fan.fanUuid)
      .in('status', ['paid', 'delivered', 'declined', 'refunded'])
      .order('created_at', { ascending: false })
      .limit(20),
  ]);
  const name = creator.display_name || creator.handle || 'this creator';
  const available = (offers || []).filter((o) => KINDS[o.kind]).map((o) => ({ kind: o.kind, priceCents: o.price_cents }));

  return (
    <main className="wrap stack">
      <div>
        <div className="muted">Made just for you</div>
        <h1>Request a personal message from {name}</h1>
      </div>
      <MyOrders initial={(mine || []).map(fanOrder)} creatorName={name} />
      {!creator.accepting || available.length === 0 ? (
        <p className="muted">{name} is not taking requests right now. Check back later.</p>
      ) : (
        <OrderForm offers={available} creatorName={name} deliveryDays={creator.delivery_days ?? 5} guidelines={creator.guidelines} />
      )}
    </main>
  );
}
