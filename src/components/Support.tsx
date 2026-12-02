import { Link } from "react-router-dom";
import { LandingLegalShell } from "./LandingLegalShell";

export default function Support() {
  return (
    <LandingLegalShell>
      <>
        <h1>Support</h1>
        <p>
          Need help with Delirio? Email us at{" "}
          <a href="mailto:contact@delirio.fit?subject=Delirio%20Support">
            contact@delirio.fit
          </a>{" "}
          and we will get back to you within 2 business days. Please include the email address on your account and, if
          you are reporting a problem, the device and iOS version you are using.
        </p>

        <h2 id="managing-your-subscription">Managing Your Subscription</h2>
        <p>
          Delirio Plus subscriptions are billed through your Apple Account. To view, change, or cancel your
          subscription, open <strong>Settings &rarr; Apple Account &rarr; Subscriptions</strong> on your device, or use
          the Manage Subscription option inside the app. Cancellation takes effect at the end of the current billing
          period. Deleting the app does not cancel your subscription.
        </p>
        <p>
          Refunds are handled by Apple, not by Delirio. You can request one at{" "}
          <a href="https://reportaproblem.apple.com">
            reportaproblem.apple.com
          </a>
          .
        </p>

        <h2 id="your-account-and-data">Your Account and Data</h2>
        <p>
          You can permanently delete your account and the data in it in the app under{" "}
          <strong>Settings &rarr; Account &amp; Profile &rarr; Delete Account</strong>. If you cannot access the app,
          see our <Link to="/data-deletion">Data Deletion</Link> page, which also lists what deletion does not remove.
        </p>

        <h2 id="legal">Legal</h2>
        <p>
          <Link to="/terms-of-service">
            Terms of Service
          </Link>{" "}
          &middot;{" "}
          <Link to="/privacy-policy">
            Privacy Policy
          </Link>
        </p>

        <hr />
        <p className="legal-note">Delirio is based in Boston, Massachusetts, United States.</p>
      </>
    </LandingLegalShell>
  );
}
