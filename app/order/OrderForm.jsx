'use client';

import { useEffect, useRef, useState } from 'react';
import { KINDS, money } from '@/lib/offers';

const FANVUE_ORIGIN = /^https:\/\/([a-z0-9-]+\.)*fanvue\.com$/;

export default function OrderForm({ offers, creatorName, deliveryDays, guidelines }) {
  const [kind, setKind] = useState(offers[0].kind);
  const [recipientName, setRecipientName] = useState('');
  const [occasion, setOccasion] = useState('');
  const [details, setDetails] = useState('');
  const [step, setStep] = useState('form'); // form | paying | confirming | done
  const [error, setError] = useState(null);
  const pending = useRef(null);
  const offer = offers.find((o) => o.kind === kind);

  // Fanvue's answer to the purchase request is only UI feedback; the payment webhook marks the order paid.
  useEffect(() => {
    function onMessage(event) {
      if (!FANVUE_ORIGIN.test(event.origin)) return;
      const msg = event.data || {};
      if (msg.type !== 'fanvue:experience:purchase-result') return;
      if (!pending.current || msg.clientReferenceId !== pending.current) return;
      if (msg.status === 'succeeded') setStep('confirming');
      else {
        setStep('form');
        setError(msg.status === 'cancelled' ? 'Payment cancelled. Your request was not sent.' : 'Payment failed. Please try again.');
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (step !== 'confirming' || !pending.current) return;
    let tries = 0;
    const id = setInterval(async () => {
      tries += 1;
      const r = await fetch(`/api/fan/orders/${pending.current}`).then((x) => x.json()).catch(() => null);
      if (r?.status === 'paid' || r?.status === 'delivered') {
        clearInterval(id);
        setStep('done');
      } else if (tries > 40) {
        clearInterval(id);
        setStep('done');
      }
    }, 3000);
    return () => clearInterval(id);
  }, [step]);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/fan/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, recipientName, occasion, details }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.error === 'validation') setError(data.details.join(' '));
      else if (data.error === 'not_contactable')
        setError(`${creatorName} can’t send you messages yet, and that is where your order arrives. Follow or subscribe to ${creatorName} first, then try again.`);
      else if (data.error === 'not_accepting') setError(`${creatorName} has just paused requests.`);
      else setError('Could not send your request. Please try again.');
      return;
    }
    pending.current = data.orderId;
    setStep('paying');
    window.parent.postMessage(
      { type: 'fanvue:experience:purchase-request', externalActionId: data.externalActionId, clientReferenceId: data.orderId },
      '*'
    );
  }

  if (step === 'done') {
    return (
      <section className="card stack">
        <h2 className="success">Request sent</h2>
        <p style={{ margin: 0 }}>
          {creatorName} will make your {KINDS[kind].short} and send it to your Fanvue messages within {deliveryDays} day
          {deliveryDays === 1 ? '' : 's'}.
        </p>
        <div>
          <button className="btn secondary" type="button" onClick={() => window.location.reload()}>
            See my requests
          </button>
        </div>
      </section>
    );
  }

  const locked = step !== 'form';
  return (
    <form className="stack" onSubmit={submit}>
      <section className="card stack">
        <h2>1. What would you like?</h2>
        {offers.map((o) => (
          <button
            key={o.kind}
            type="button"
            className={`btn secondary choice ${kind === o.kind ? 'selected' : ''}`}
            onClick={() => setKind(o.kind)}
            disabled={locked}
          >
            <span className="row spread" style={{ width: '100%' }}>
              <strong>{KINDS[o.kind].label}</strong>
              <span>{money(o.priceCents)}</span>
            </span>
            <span className="muted small">{KINDS[o.kind].description}</span>
          </button>
        ))}
      </section>

      <section className="card stack">
        <h2>2. Tell {creatorName} what to make</h2>
        {guidelines && <div className="muted" style={{ whiteSpace: 'pre-wrap' }}>{guidelines}</div>}
        <label htmlFor="recipient">Who is it for?</label>
        <input id="recipient" maxLength={60} placeholder="Your name, or a friend’s" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} disabled={locked} />
        <label htmlFor="occasion">Occasion (optional)</label>
        <input id="occasion" maxLength={80} placeholder="Birthday, good luck, just because…" value={occasion} onChange={(e) => setOccasion(e.target.value)} disabled={locked} />
        <label htmlFor="details">What should it say or show?</label>
        <textarea id="details" rows={5} maxLength={800} value={details} onChange={(e) => setDetails(e.target.value)} disabled={locked} />
        <div className="muted small">{details.length}/800 · No links or contact details: everything is delivered on Fanvue.</div>
      </section>

      <section className="card stack">
        <h2>3. Pay and send</h2>
        <div className="muted">
          You pay on Fanvue. {creatorName} sends your {KINDS[kind].short} to your Fanvue messages within {deliveryDays} day
          {deliveryDays === 1 ? '' : 's'}. If {creatorName} declines it or doesn’t deliver on time, Made For You support asks Fanvue support to refund you. You don’t need to do anything.
        </div>
        <div className="row">
          <button className="btn" type="submit" disabled={locked}>
            {step === 'paying' ? 'Waiting for payment…' : step === 'confirming' ? 'Confirming…' : `Pay ${money(offer.priceCents)}`}
          </button>
        </div>
      </section>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
