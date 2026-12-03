import { LegalPage, OPERATOR, SUPPORT_EMAIL } from '../legal';

export const metadata = { title: 'Terms of Service · Made For You' };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These terms cover your use of Made For You (“the app”), operated by {OPERATOR}, Serbia. By connecting or using the app you
        agree to them. They apply alongside Fanvue’s own terms and policies, which always take precedence for anything on Fanvue.
      </p>

      <h2>1. What the app does</h2>
      <p>
        Creators choose what fans can order (a personal video, voice message or photo), set prices and a delivery time. Fans describe
        what they would like and pay through Fanvue. The creator makes the content and the app uploads it to the creator’s own
        Fanvue vault and sends it to the fan in Fanvue messages. The content itself is a service the creator provides to the fan.
      </p>

      <h2>2. Who can use it</h2>
      <p>You must be 18 or older, have a Fanvue account in good standing, and follow Fanvue’s rules.</p>

      <h2>3. Payments, fees and refunds</h2>
      <ul>
        <li>Fans pay the price the creator sets, through Fanvue. Fanvue’s fees apply.</li>
        <li>
          Creators who connect the app agree to the app’s revenue share shown on Fanvue’s consent screen, which Fanvue deducts from
          the creator’s earnings on orders made through the app.
        </li>
        <li>
          If a creator declines a request or does not deliver by the promised date, the fan is entitled to a full refund. Creators
          cannot refund app purchases themselves, so we (Made For You support) request the refund from Fanvue support, normally within
          2 business days of the decline or missed date. Fanvue then refunds the fan. The fan does not need to do anything, but can
          write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> at any time.
        </li>
      </ul>

      <h2>4. Requests and content</h2>
      <ul>
        <li>
          Requests and delivered content must follow Fanvue’s content policies and the law. No harassment, threats, hate, other
          people’s personal data, impersonation, content about someone without their consent, or anything involving anyone under 18.
        </li>
        <li>Requests may not contain links, contact details or references to other platforms.</li>
        <li>
          Creators may decline any request and can report inappropriate ones. Fans can report a problem with an order. We may suspend
          access for anyone who breaks these rules.
        </li>
        <li>Everything delivered goes through Fanvue’s normal moderation, like any other upload.</li>
      </ul>

      <h2>5. Creators’ responsibilities</h2>
      <p>
        Creators are responsible for the content they make and deliver, for delivering on time or declining in good time, for
        and for their own taxes. Refunds for declined or undelivered orders are requested by us from Fanvue support, as described above. Publish again on Fanvue after changing prices.
      </p>

      <h2>6. Availability of the service</h2>
      <p>
        We work to keep the app running, but it depends on Fanvue and our hosting providers and is provided “as is”. We are not liable
        for indirect losses or for outages of third-party services. Nothing in these terms limits rights you have under consumer law.
      </p>

      <h2>7. Ending use</h2>
      <p>
        Creators can disconnect the app at any time in their Fanvue settings. Orders already paid for remain the creator’s
        responsibility. We may stop offering the app with reasonable notice to connected creators.
      </p>

      <h2>8. Changes and law</h2>
      <p>
        We may update these terms and will show the date at the top. The laws of Serbia apply, without limiting mandatory consumer
        protections where you live.
      </p>

      <h2>Contact</h2>
      <p>
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
      </p>
    </LegalPage>
  );
}
