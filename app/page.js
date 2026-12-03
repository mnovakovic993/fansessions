import { redirect } from 'next/navigation';
import { currentCreator } from '@/lib/session';
import { APP_STORE_URL } from './legal';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Made For You · Sell personal videos and voice messages on Fanvue',
  description:
    'Fans order a personal video, voice message or photo from your Fanvue profile and pay up front. You make it when it suits you; it is delivered in Fanvue messages.',
  openGraph: {
    title: 'Made For You · Personal requests for Fanvue creators',
    description: 'Fans order and pay on your Fanvue profile. You make it, and it arrives in their Fanvue messages.',
    images: ['/preview-1.jpg'],
  },
};

const ERRORS = {
  access_denied: 'You declined the connection on Fanvue.',
  state_mismatch: 'The sign-in link expired. Please try again.',
  token_exchange_failed: 'Fanvue did not accept the sign-in. Check the app settings and try again.',
  profile_failed: 'Signed in, but your Fanvue profile could not be loaded.',
  db_failed: 'Signed in, but your account could not be saved. Please try again.',
};

const STEPS = [
  ['Choose what you offer', 'Personal videos, voice messages, photos, or any mix. Set a price for each and how many days you need to deliver.', '/preview-2.jpg'],
  ['Fans order and pay on Fanvue', 'A “Request a personal message” option appears on your profile. Fans say who it is for and what to say, then pay in Fanvue’s checkout.', '/preview-3.jpg'],
  ['Make it, send it', 'Record it when it suits you and upload it in the app. It goes into your Fanvue vault and straight to the fan’s Fanvue messages.', '/preview-4.jpg'],
];

const FEATURES = [
  ['Your prices', 'Anything from $3 to $500, set separately for videos, voice messages and photos.'],
  ['Paid up front', 'You only see a request once Fanvue has taken the payment. No chasing fans for money.'],
  ['Clear requests', 'Every order comes with the name, occasion and exactly what to say, so you can make it in one take.'],
  ['Deadlines you set', 'Pick 1 to 14 days. Your to-do list is sorted by what is due first, with overdue orders marked.'],
  ['Stays on Fanvue', 'Delivery goes through your Fanvue vault and messages, and Fanvue checks every upload as usual.'],
  ['You can say no', 'Decline any request with a short reason, and report the ones that cross a line.'],
];

const FAQ = [
  ['What does it cost?', 'Nothing up front and no monthly fee. Made For You keeps 15% of what you earn from requests; Fanvue shows this when you connect the app. Fanvue’s usual fees apply as with any other sale.'],
  ['How do I get paid?', 'Fans pay through Fanvue, so the money arrives in your Fanvue balance like any other sale. The app never handles your payouts.'],
  ['How is it delivered?', 'You upload the file in the app. It goes straight into your own Fanvue vault and is sent to the fan as a Fanvue message. We do not keep a copy.'],
  ['What if I don’t want to make a request?', 'Decline it with a short reason. You don’t refund it yourself: Made For You support asks Fanvue support to refund the fan, usually within 2 business days. Requests can’t contain links or contact details, and you can report anything inappropriate.'],
  ['What do fans need?', 'A Fanvue account that you can message, so a follow or a subscription. The app checks this before they pay.'],
];

export default async function Home({ searchParams }) {
  const creator = await currentCreator().catch(() => null);
  if (creator) redirect('/dashboard');
  const error = searchParams?.error;

  return (
    <main className="landing">
      <header className="lp-nav">
        <div className="row" style={{ gap: 10 }}>
          <img src="/logo.png" alt="" width="32" height="32" style={{ borderRadius: 8 }} />
          <strong>Made For You</strong>
        </div>
        <a className="btn secondary" href="/api/auth/login">Connect with Fanvue</a>
      </header>

      <section className="lp-hero">
        <div className="stack">
          <span className="badge">For Fanvue creators</span>
          <h1 className="lp-title">Sell personal videos and voice messages to your fans</h1>
          <p className="lp-lead">
            Fans order from your Fanvue profile and pay up front. You make it when it suits you, and it arrives in their Fanvue
            messages.
          </p>
          {error && <p className="error">{ERRORS[error] || `Sign-in failed (${error}).`}</p>}
          <div className="row">
            <a className="btn" href="/api/auth/login">Connect with Fanvue</a>
            <a href="#how">How it works</a>
            <a href={APP_STORE_URL}>Find us in the Fanvue App Store</a>
          </div>
          <div className="muted small">No monthly fee. Takes about five minutes to set up.</div>
        </div>
        <img className="lp-shot" src="/preview-1.jpg" alt="Made For You request and delivery screens" width="1200" height="675" />
      </section>

      <section id="how" className="lp-section stack">
        <h2 className="lp-h2">How it works</h2>
        <div className="lp-steps">
          {STEPS.map(([title, text, img], i) => (
            <div key={title} className="card stack">
              <img className="lp-thumb" src={img} alt="" width="1200" height="675" loading="lazy" />
              <div className="muted small">Step {i + 1}</div>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section stack">
        <h2 className="lp-h2">What you get</h2>
        <div className="lp-grid">
          {FEATURES.map(([title, text]) => (
            <div key={title} className="card">
              <h3>{title}</h3>
              <p className="muted" style={{ margin: '6px 0 0' }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section stack">
        <h2 className="lp-h2">Questions</h2>
        <div className="stack">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card">
              <summary>{q}</summary>
              <p className="muted" style={{ margin: '10px 0 0' }}>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="lp-section card stack lp-cta">
        <h2 className="lp-h2">Ready to take your first request?</h2>
        <p className="muted">Connect your Fanvue account, set your prices and delivery time, and publish to your profile.</p>
        <div>
          <a className="btn" href="/api/auth/login">Connect with Fanvue</a>
        </div>
      </section>

      <footer className="footer">
        <a href={APP_STORE_URL}>Fanvue App Store</a>
        <a href="/support">Help &amp; Support</a>
        <a href="/terms">Terms of Service</a>
        <a href="/privacy">Privacy Policy</a>
        <a href="mailto:milos.novakovic.web@gmail.com">milos.novakovic.web@gmail.com</a>
      </footer>
    </main>
  );
}
