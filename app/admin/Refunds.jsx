'use client';

import { useState } from 'react';
import { KINDS, money } from '@/lib/offers';

const fmt = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–');

export default function Refunds({ initial }) {
  const [orders, setOrders] = useState(initial);

  async function mark(id) {
    const res = await fetch(`/api/admin/refunds/${id}`, { method: 'POST' });
    if (res.ok) setOrders((os) => os.map((o) => (o.id === id ? { ...o, refundRequestedAt: new Date().toISOString() } : o)));
  }

  if (!orders.length) return <div className="card muted">Nothing to refund.</div>;
  return (
    <div className="stack">
      {orders.map((o) => (
        <div key={o.id} className="card stack" style={{ gap: 6 }}>
          <div className="row spread">
            <strong>
              {KINDS[o.kind].label} · {money(o.priceCents)} · @{o.creator}
            </strong>
            <span className={`badge ${o.refundRequestedAt ? 'good' : 'warn'}`}>
              {o.refundRequestedAt ? `Requested ${fmt(o.refundRequestedAt)}` : o.status === 'declined' ? 'Declined' : 'Late'}
            </span>
          </div>
          <div className="muted small">
            Purchase {o.purchaseRef || '–'} · order {o.id} · fan {o.fanUuid} · paid {fmt(o.paidAt)} · due {fmt(o.dueAt)}
            {o.declineReason ? ` · reason: ${o.declineReason}` : ''}
          </div>
          {!o.refundRequestedAt && (
            <div>
              <button className="btn secondary" type="button" onClick={() => mark(o.id)}>
                Mark refund requested
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
