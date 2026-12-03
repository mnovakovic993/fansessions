import { LegalPage, SUPPORT_EMAIL, APP_STORE_URL } from '../legal';

export const metadata = { title: 'Help & Support · Made For You' };

export default function Support() {
  return (
    <LegalPage title="Help & Support">
      <p>
        Questions, problems or security reports: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We reply within 2 business
        days. For security issues, put “Security” in the subject.
      </p>

      <h2>For creators: getting started</h2>
      <ol>
        <li>
          Install Made For You from the <a href={APP_STORE_URL}>Fanvue App Store</a> and open it. You are signed in with your Fanvue
          account.
        </li>
        <li>Choose what fans can order (personal video, voice message, photo) and set a price for each ($3–$500).</li>
        <li>Set how many days you need to deliver, and optionally what kinds of requests you accept.</li>
        <li>Switch on “Accept requests” and save.</li>
        <li>Click “Publish on Fanvue”. A “Request a personal message” experience appears on your profile once Fanvue approves it.</li>
        <li>
          Paid requests appear under “To do”, oldest due first. Record your video, voice note or photo, choose the file and click
          “Upload and send”. It goes into your Fanvue vault and is sent to the fan in your Fanvue messages.
        </li>
        <li>
          Can’t or won’t make one? Click “Decline” and tell the fan why. Tick “report” if the request was inappropriate. You don’t
          refund it yourself: we ask Fanvue support to refund the fan.
        </li>
      </ol>
      <p>After changing prices or delivery time, save and click “Update on Fanvue” so your profile shows the new options.</p>

      <h2>For fans: ordering</h2>
      <ol>
        <li>Open “Request a personal message” on the creator’s Fanvue profile.</li>
        <li>Pick what you’d like, say who it’s for and what it should say.</li>
        <li>Pay on Fanvue. The creator gets your request once the payment goes through.</li>
        <li>Your video, voice message or photo arrives in your Fanvue messages by the date shown under “Your requests”.</li>
      </ol>

      <h2>Common questions</h2>
      <p>
        <strong>Why do I need to follow or subscribe?</strong> Orders are delivered in Fanvue messages, so the creator must be able
        to message you.
      </p>
      <p>
        <strong>What if it doesn’t arrive?</strong> Use “Report a problem” under “Your requests”, or email us. Undelivered and
        declined orders are refunded: we (Made For You support) request the refund from Fanvue support, normally within 2 business
        days. You don’t need to do anything.
      </p>
      <p>
        <strong>Upload stuck?</strong> Keep the page open until it says sent. If it stops, press “Send again”; the file is already in
        your vault.
      </p>

      <p>
        See also the <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>.
      </p>
    </LegalPage>
  );
}
