import { LandingLegalShell } from "./LandingLegalShell";

export default function DataDeletion() {
  return (
    <LandingLegalShell>
      <>
        <h1>Data Deletion</h1>
        <p>
          To request deletion of your data, email{" "}
          <a href="mailto:contact@delirio.fit?subject=Data%20Deletion%20Request">
            contact@delirio.fit
          </a>{" "}
          with subject &ldquo;Data Deletion Request&rdquo;. We will confirm receipt within 7 days and complete deletion
          within 30 days.
        </p>

        <h2 id="app-accounts">App accounts</h2>
        <p>
          If you have a Delirio account, you can delete it yourself, at any time, in the app under{" "}
          <strong>Settings → Account &amp; Profile → Delete Account</strong>. This erases your profile, workout and
          activity history, conversations, your coach&rsquo;s notes, photos, and notification records from our systems.
          A few things are not removed this way, and the{" "}
          <a href="/privacy-policy">Privacy Policy</a> lists them under{" "}
          <a href="/privacy-policy#deleting-your-account">Deleting Your Account</a>: the analytics records held by
          PostHog, a one-way coded version of your email address that keeps the free week to one per person, and copies
          held by other companies. To have the analytics records deleted, email us at the address above.
        </p>

        <h2 id="this-website">This website</h2>
        <p>
          <strong>The website collects nothing from you.</strong> delirio.fit has no form, no email box, and no
          questionnaire — it describes the app and links to the App Store, so nothing new is recorded about you here.
          If you joined the waitlist while it existed, we may still hold the record it created; email the address above
          and we will delete it, answers and email address together.
        </p>
        <p>
          What the website still reports to our advertising measurement — and how to ask us to stop — is described in
          the <a href="/privacy-policy">Privacy Policy</a> under{" "}
          <a href="/privacy-policy#advertising-attribution-and-tracking">Advertising, Attribution, and Tracking</a>.
        </p>
      </>
    </LandingLegalShell>
  );
}
