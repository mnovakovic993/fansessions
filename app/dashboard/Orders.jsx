'use client';

import { useState } from 'react';
import { KINDS, money } from '@/lib/offers';

const fmt = (iso) => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const DONE_LABEL = {
  delivered: ['Sent', 'good'],
  declined: ['Declined', 'warn'],
  refunded: ['Refunded', ''],
};

async function post(path, body) {
  const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'failed'), { data });
  return data;
}

function errorText(e) {
  const code = e.data?.error || e.message;
  if (code === 'reconnect_required') return 'Fanvue needs new permissions. Sign out, connect with Fanvue again, then retry.';
  if (code === 'too_large') return `This file is too large (max ${Math.round(e.data.maxBytes / 1048576)} MB).`;
  if (code === 'wrong_type') return 'This file is not the right type for this order.';
  if (e.data?.detail) return `Fanvue said: ${e.data.detail}`;
  return 'Something went wrong. Please try again.';
}

function OpenOrder({ order, onChange }) {
  const kind = KINDS[order.kind];
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [progress, setProgress] = useState(null); // text shown while working
  const [error, setError] = useState(order.deliveryError || null);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const [report, setReport] = useState(false);
  const overdue = order.dueAt && new Date(order.dueAt) < new Date();
  const busy = !!progress;
  const base = `/api/orders/${order.id}`;

  async function deliverLoop() {
    setProgress('Fanvue is checking and processing the file…');
    for (let i = 0; i < 100; i++) {
      const r = await post(`${base}/deliver`, { note });
      if (r.state === 'delivered') return;
      if (r.state === 'failed') throw Object.assign(new Error('delivery_failed'), { data: { detail: r.message } });
      await new Promise((res) => setTimeout(res, 3000));
    }
    throw Object.assign(new Error('timeout'), { data: { detail: 'Processing is taking long. Press “Send” again in a few minutes.' } });
  }

  async function send() {
    setError(null);
    try {
      if (file) {
        setProgress('Preparing upload…');
        const session = await post(`${base}/upload`, { filename: file.name, sizeBytes: file.size, contentType: file.type });
        const etags = [];
        for (const part of session.parts) {
          const start = (part.partNumber - 1) * session.partSize;
          const blob = file.slice(start, Math.min(start + session.partSize, file.size));
          setProgress(`Uploading to your Fanvue vault… ${Math.round((start / file.size) * 100)}%`);
          const put = await fetch(part.url, { method: 'PUT', body: blob });
          const etag = put.headers.get('etag');
          if (!put.ok || !etag) throw Object.assign(new Error('upload_failed'), { data: { detail: `Upload of part ${part.partNumber} failed (${put.status}).` } });
          etags.push({ partNumber: part.partNumber, etag });
        }
        setProgress('Finishing upload…');
        await post(`${base}/complete`, { parts: etags });
      }
      await deliverLoop();
      setProgress(null);
      onChange();
    } catch (e) {
      setProgress(null);
      setError(errorText(e));
    }
  }

  async function decline() {
    setError(null);
    try {
      await post(`${base}/decline`, { reason, report });
      onChange();
    } catch (e) {
      setError(errorText(e));
    }
  }

  async function markSent() {
    try {
      await post(`${base}/mark-sent`);
      onChange();
    } catch (e) {
      setError(errorText(e));
    }
  }

  const uploaded = order.deliveryState === 'processing' || order.deliveryState === 'failed';

  return (
    <div className="card stack">
      <div className="row spread">
        <strong>
          {kind.label} for {order.recipientName}
        </strong>
        <span className={`badge ${overdue ? 'warn' : ''}`}>
          {overdue ? 'Overdue · ' : 'Due '}
          {fmt(order.dueAt)}
        </span>
      </div>
      <div className="muted small">
        {money(order.priceCents)} · paid {fmt(order.paidAt)}
        {order.occasion ? ` · ${order.occasion}` : ''}
      </div>
      <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{order.details}</p>

      {!declining && (
        <>
          <label htmlFor={`file-${order.id}`}>Your {kind.short}</label>
          <input id={`file-${order.id}`} type="file" accept={kind.accept} disabled={busy} onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <label htmlFor={`note-${order.id}`}>Message with it (optional)</label>
          <textarea
            id={`note-${order.id}`}
            rows={2}
            maxLength={1000}
            disabled={busy}
            placeholder={`Here's your personal ${kind.short}, made for ${order.recipientName}. Thank you for your request!`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="row">
            <button className="btn" type="button" onClick={send} disabled={busy || (!file && !uploaded)}>
              {progress ? 'Working…' : file || !uploaded ? 'Upload and send' : 'Send again'}
            </button>
            <button className="btn secondary" type="button" onClick={() => setDeclining(true)} disabled={busy}>
              Decline
            </button>
          </div>
          <div className="muted small">
            The file goes into your own Fanvue vault and is sent to the fan in your Fanvue messages. Fanvue checks it like any
            other upload.
          </div>
        </>
      )}

      {declining && (
        <div className="stack">
          <label htmlFor={`reason-${order.id}`}>Why are you declining? The fan sees this.</label>
          <input id={`reason-${order.id}`} value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
          <label className="row" style={{ color: 'var(--text)' }}>
            <input type="checkbox" checked={report} onChange={(e) => setReport(e.target.checked)} />
            Also report this request as inappropriate
          </label>
          <div className="muted small">
            Declining does not refund the fan by itself. Refund the purchase on Fanvue, or contact support if you cannot.
          </div>
          <div className="row">
            <button className="btn" type="button" onClick={decline} disabled={!reason.trim()}>
              Decline request
            </button>
            <button className="btn secondary" type="button" onClick={() => setDeclining(false)}>
              Back
            </button>
          </div>
        </div>
      )}

      {progress && <div className="muted">{progress}</div>}
      {error && (
        <div className="stack" style={{ gap: 8 }}>
          <div className="error">{error}</div>
          {order.deliveryState === 'failed' && (
            <div>
              <button className="btn secondary" type="button" onClick={markSent}>
                I sent it from Fanvue chat
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Orders({ initial }) {
  const [orders, setOrders] = useState(initial);

  async function reload() {
    const r = await fetch('/api/orders').then((x) => x.json()).catch(() => null);
    if (r?.open) setOrders(r);
  }

  return (
    <div className="stack">
      <section className="stack">
        <h2 className="lp-h2" style={{ fontSize: 20 }}>To do</h2>
        {orders.open.length === 0 ? (
          <div className="card muted">No open requests. Paid requests appear here.</div>
        ) : (
          orders.open.map((o) => <OpenOrder key={o.id} order={o} onChange={reload} />)
        )}
      </section>
      {orders.done.length > 0 && (
        <section className="card stack">
          <h2>Finished</h2>
          {orders.done.map((o) => {
            const [label, tone] = DONE_LABEL[o.status] || [o.status, ''];
            return (
              <div key={o.id} className="row spread">
                <div>
                  {KINDS[o.kind].label} for {o.recipientName}
                  <span className="muted"> · {money(o.priceCents)} · {fmt(o.createdAt)}</span>
                </div>
                <span className={`badge ${tone}`}>{label}</span>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
