import { redirect } from 'next/navigation';
import { currentAdmin } from '@/lib/admin';
import { ordersNeedingRefund } from '@/lib/orders';
import { expireUnpaid } from '@/lib/lifecycle';
import Refunds from './Refunds';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Refunds · Made For You support' };

export default async function Admin() {
  if (!(await currentAdmin())) redirect('/');
  await expireUnpaid().catch(() => {});
  const orders = await ordersNeedingRefund();
  return (
    <main className="wrap stack">
      <div>
        <div className="muted">Made For You support</div>
        <h1>Refunds to request</h1>
      </div>
      <p className="muted">
        Declined orders, and paid orders more than a day past their due date. Ask Fanvue support to refund each one (give the
        purchase reference or order ID, the fan and the amount), then mark it here. When Fanvue refunds it, the order moves to
        “Refunded” by itself.
      </p>
      <Refunds initial={orders} />
    </main>
  );
}
