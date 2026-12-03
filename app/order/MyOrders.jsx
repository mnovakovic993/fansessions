'use client';

import { useState } from 'react';
import { KINDS, money } from '@/lib/offers';

const STATUS = {
  paid: ['In progress', ''],
  delivered: ['Delivered to your messages', 'good'],
  declined: ['Declined', 'warn'],
  refunded: ['Refunded', ''],
};

function Order({ o, creatorName }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [sent, setSent] = useState(null);
  const [label, tone] = STATUS[o.status] || [o.status, ''];

  async function report() {
    const res = await fetch(`/api/fan/orders/${o.id}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    setSent(res.ok ? 'ok' : 'failed');
  }

  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row spread">
        <div>
          {KINDS[o.kind].label} for {o.recipientName}
          <span className="muted"> · {money(o.priceCents)}</span>
        </div>
        <span className={`badge ${tone}`}>{label}</span>
      </div>
      {o.status === 'paid' && o.dueAt && (
        <div className="muted small">Arrives in your Fanvue messages by {new Date(o.dueAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}.</div>
      )}
      {o.status === 'declined' && o.declineReason && (
        <div className="muted small">
          {creatorName}: {o.declineReason}
        </div>
      )}
      {o.status === 'declined' && (
        <div className="muted small">
          {o.refundRequestedAt
            ? 'Your refund has been requested from Fanvue support.'
            : 'Made For You support will ask Fanvue support to refund you, usually within 2 business days.'}
        </div>
      )}
      {!open && sent !== 'ok' && (
        <div>
          <button type="button" className="btn secondary" style={{ minHeight: 32, fontSize: 13 }} onClick={() => setOpen(true)}>
            Report a problem
          </button>
        </div>
      )}
      {open && sent !== 'ok' && (
        <div className="stack" style={{ gap: 8 }}>
          <textarea rows={2} maxLength={1000} placeholder="What went wrong?" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="row">
            <button type="button" className="btn" onClick={report} disabled={!reason.trim()}>Send report</button>
            <button type="button" className="btn secondary" onClick={() => setOpen(false)}>Cancel</button>
          </div>
          {sent === 'failed' && <div className="error">Could not send. Please try again.</div>}
        </div>
      )}
      {sent === 'ok' && <div className="success small">Thanks, we received your report.</div>}
    </div>
  );
}

export default function MyOrders({ initial, creatorName }) {
  if (!initial.length) return null;
  return (
    <section className="card stack">
      <h2>Your requests</h2>
      {initial.map((o) => (
        <Order key={o.id} o={o} creatorName={creatorName} />
      ))}
    </section>
  );
}
