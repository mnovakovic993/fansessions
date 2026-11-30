'use client';

import { useState } from 'react';
import { KINDS } from '@/lib/offers';

export default function Settings({ initial }) {
  const [accepting, setAccepting] = useState(initial.accepting);
  const [deliveryDays, setDeliveryDays] = useState(initial.deliveryDays);
  const [guidelines, setGuidelines] = useState(initial.guidelines);
  const [offers, setOffers] = useState(initial.offers);
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  const update = (i, patch) => setOffers((os) => os.map((o, j) => (j === i ? { ...o, ...patch } : o)));

  async function save() {
    setSaving(true);
    setStatus(null);
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accepting,
        deliveryDays: Number(deliveryDays),
        guidelines,
        offers: offers.map((o) => ({ ...o, priceCents: Math.round(Number(o.priceCents)) })),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (res.ok) setStatus({ ok: true, text: 'Saved. Publish again so Fanvue shows the new prices.' });
    else setStatus({ ok: false, text: (data.details || [data.error || 'Could not save']).join(' · ') });
  }

  return (
    <div className="stack">
      <h2 className="lp-h2" style={{ fontSize: 20 }}>Settings</h2>
      <section className="card row spread">
        <div>
          <h2>Accept requests</h2>
          <div className="muted">{accepting ? 'Fans can order from you.' : 'Paused: fans see that you are not taking requests.'}</div>
        </div>
        <input type="checkbox" aria-label="Accept requests" checked={accepting} onChange={(e) => setAccepting(e.target.checked)} />
      </section>

      <section className="card stack">
        <h2>What fans can order</h2>
        {offers.map((o, i) => (
          <div className="row spread" key={o.kind}>
            <label className="row" style={{ color: 'var(--text)', fontSize: 15 }}>
              <input type="checkbox" checked={o.active} onChange={(e) => update(i, { active: e.target.checked })} />
              {KINDS[o.kind].label}
            </label>
            <div className="row">
              <label htmlFor={`price-${o.kind}`}>Price (USD)</label>
              <input
                id={`price-${o.kind}`}
                type="number"
                min="3"
                max="500"
                step="1"
                style={{ width: 100 }}
                value={o.priceCents / 100}
                onChange={(e) => update(i, { priceCents: Math.round(Number(e.target.value) * 100) })}
              />
            </div>
          </div>
        ))}
        <div className="muted">Fanvue allows prices from $3 to $500.</div>
      </section>

      <section className="card stack">
        <h2>Delivery and guidelines</h2>
        <div className="row">
          <label htmlFor="days">I deliver within</label>
          <input
            id="days"
            type="number"
            min="1"
            max="14"
            style={{ width: 80 }}
            value={deliveryDays}
            onChange={(e) => setDeliveryDays(e.target.value)}
          />
          <span className="muted">days</span>
        </div>
        <label htmlFor="guidelines">What fans should know before ordering (optional)</label>
        <textarea
          id="guidelines"
          rows={3}
          maxLength={600}
          placeholder="For example: birthday and pep-talk messages welcome. I decline anything explicit or about other people without their consent."
          value={guidelines}
          onChange={(e) => setGuidelines(e.target.value)}
        />
      </section>

      <div className="row">
        <button className="btn" type="button" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save settings'}
        </button>
        {status && <span className={status.ok ? 'success' : 'error'}>{status.text}</span>}
      </div>
    </div>
  );
}
