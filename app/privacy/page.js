import { LegalPage, OPERATOR, SUPPORT_EMAIL } from '../legal';

export const metadata = { title: 'Privacy Policy · Made For You' };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        Made For You (“the app”, “we”) lets Fanvue creators sell personal videos, voice messages and photos to their fans. The app is
        operated by {OPERATOR}, Serbia. This policy explains what we collect, why, and your choices. Contact:{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Creators:</strong> your Fanvue user ID, handle and display name; OAuth access and refresh tokens issued by Fanvue
          (stored encrypted); your prices, delivery time and guidelines.
        </li>
        <li>
          <strong>Fans:</strong> your Fanvue user ID (shared with us by Fanvue when you open the request page), and your orders: what
          you ordered, the name, occasion and details you wrote, the price and the order status. Before you pay we ask Fanvue whether
          the creator can message you (for example whether you follow or subscribe), so your order can be delivered.
        </li>
        <li>
          <strong>Payments:</strong> all payments are processed by Fanvue. We never see or store card or bank details. Fanvue sends
          us a payment reference and status so we can mark your order as paid.
        </li>
        <li>
          <strong>Delivered content:</strong> the creator’s file goes from their browser straight into their own Fanvue vault and is
          sent to the fan in Fanvue messages. We do not keep a copy; we store only Fanvue’s ID for the file and message.
        </li>
        <li>
          <strong>Reports:</strong> if a creator declines and reports a request, or a fan reports a problem, we store the report
          text, the reporter’s role and the order it relates to.
        </li>
        <li>
          <strong>Technical logs:</strong> our hosting provider keeps standard server logs (such as IP address, time and requested
          page) for security and troubleshooting.
        </li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To let creators offer personal content and fans order, pay for and receive it on Fanvue.</li>
        <li>To confirm payments, track delivery dates, and deliver content through Fanvue.</li>
        <li>To handle reports, keep the service safe and comply with Fanvue’s policies and the law.</li>
      </ul>
      <p>
        The legal bases are performance of the service you asked for, our legitimate interest in keeping it secure, and legal
        obligations. We do not sell your data and do not use it for advertising.
      </p>

      <h2>Who we share it with</h2>
      <ul>
        <li><strong>Fanvue</strong>: the platform the app runs on, which handles sign-in, payments, storage and delivery.</li>
        <li><strong>Vercel</strong> (hosting) and <strong>Supabase</strong> (database, EU region): service providers that process data on our behalf.</li>
        <li>Authorities, where the law requires it.</li>
      </ul>
      <p>Some providers may process data outside your country, including in the United States, under appropriate safeguards.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Creator accounts and settings: while the app is connected, and deleted within 30 days after you ask us to.</li>
        <li>Orders, including request text: up to 24 months, for payment disputes and accounting, then deleted or anonymised.</li>
        <li>Reports: up to 24 months.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        You can ask to access, correct, export or delete your data, or object to how we use it, by writing to{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Creators can disconnect the app at any time in their Fanvue account
        settings. You may also complain to your local data protection authority.
      </p>

      <h2>Security</h2>
      <p>
        Fanvue tokens are encrypted at rest, the database is not publicly accessible, and all traffic uses HTTPS. To report a
        security issue, write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with “Security” in the subject.
      </p>

      <h2>Age</h2>
      <p>The app is only for people who are 18 or older and allowed to use Fanvue.</p>

      <h2>Changes</h2>
      <p>We will update this page when the policy changes and show the date at the top.</p>
    </LegalPage>
  );
}
