import { LandingLegalShell } from "./LandingLegalShell";
import {
  FOUNDING_MONTHLY_PRICE_USD,
  FOUNDING_YEARLY_PRICE_USD,
  LIST_MONTHLY_PRICE_USD,
  LIST_YEARLY_PRICE_USD,
} from "../config/product";

export default function TermsServices() {
  return (
    <LandingLegalShell>
      <>
        <h1>Terms of Service</h1>
        <p className="legal-updated">Last updated: December 23, 2026</p>

        <h2 id="agreement-to-terms">Agreement to Terms</h2>
        <p>
          These Terms of Service ("Terms") govern your use of the Delirio mobile application and related services
          (collectively, the "Service") operated by Delirio ("we," "us," or "our").
        </p>
        <p>
          By creating an account or using the Service, you agree to be bound by these Terms. If you do not agree to
          these Terms, do not use the Service.
        </p>

        <h2 id="eligibility">Eligibility</h2>
        <p>
          You must be at least 16 years old to use the Service. By using the Service, you represent that you are at
          least 16 years old and have the legal capacity to enter into these Terms.
        </p>

        <h2 id="description-of-service">Description of Service</h2>
        <p>Delirio is an AI-powered fitness coaching application that provides:</p>
        <ul>
          <li>Real-time exercise form feedback using your device's camera</li>
          <li>AI coaching by voice, in-app chat, and in-app calls, and by iMessage for Delirio Plus subscribers</li>
          <li>Workout tracking and progress analytics</li>
          <li>Personalized exercise guidance and recommendations</li>
        </ul>

        <h2 id="health-and-fitness-disclaimer">Health and Fitness Disclaimer</h2>
        <p>
          <strong>
            The Service is for informational and educational purposes only. It is not a substitute for professional
            medical advice, diagnosis, or treatment.
          </strong>
        </p>
        <p>By using the Service, you acknowledge and agree that:</p>
        <ul>
          <li>
            You should consult with a qualified healthcare provider before beginning any exercise program, especially
            if you have any medical conditions, injuries, or health concerns.
          </li>
          <li>
            You exercise at your own risk. You are solely responsible for your physical health and safety during any
            workout or exercise activity.
          </li>
          <li>
            You should stop exercising immediately if you experience pain, dizziness, shortness of breath, or any
            other concerning symptoms.
          </li>
          <li>
            We are not responsible for any injury, illness, or health condition that may result from your use of the
            Service or following any guidance provided through the Service.
          </li>
          <li>The form feedback and coaching provided by the Service does not guarantee injury prevention.</li>
        </ul>

        <h2 id="ai-limitations-acknowledgment">AI Limitations Acknowledgment</h2>
        <p>
          The Service uses artificial intelligence to provide coaching, form feedback, and fitness guidance. By using
          the Service, you acknowledge and agree that:
        </p>
        <ul>
          <li>AI coaches are not certified personal trainers, physical therapists, or medical professionals.</li>
          <li>AI-generated feedback and recommendations may contain errors or inaccuracies.</li>
          <li>
            The AI's form analysis, while designed to be helpful, is not infallible and should not be relied upon as
            the sole source of exercise guidance.
          </li>
          <li>You are responsible for using your own judgment when following any AI-generated advice.</li>
        </ul>

        <h2 id="account-registration">Account Registration</h2>
        <p>To use certain features of the Service, you must create an account. You agree to:</p>
        <ul>
          <li>Provide accurate and complete registration information</li>
          <li>Maintain the security of your account credentials</li>
          <li>Promptly update your information if it changes</li>
          <li>Accept responsibility for all activity that occurs under your account</li>
        </ul>
        <p>We reserve the right to suspend or terminate accounts that violate these Terms.</p>

        <h2 id="subscriptions-and-billing">Subscriptions and Billing</h2>
        <p>
          Some features of the Service require a paid subscription. Delirio Plus is an auto-renewable subscription
          offered as a monthly plan or an annual plan. The standard rate is ${LIST_MONTHLY_PRICE_USD} per month or $
          {LIST_YEARLY_PRICE_USD} per year.
        </p>
        <p>
          New subscribers are currently offered the founding rate: ${FOUNDING_MONTHLY_PRICE_USD} per month or $
          {FOUNDING_YEARLY_PRICE_USD} per year. The founding rate is a separate subscription at its own price, not a
          discount that expires. It renews at the same rate for as long as your subscription stays active. The app
          shows the standard rate beside the founding rate so you can see what you are saving. If you cancel and later
          subscribe again, the rate then offered to new subscribers applies.
        </p>
        <p>
          Prices are shown in the app at the point of purchase and may vary by region and currency.
        </p>

        <h3 id="free-trial">Free Trial</h3>
        <p>
          New accounts receive a free trial, currently seven days, granted by Delirio once you finish setting up your
          account. The seven days start when you finish your first workout. It is not an App Store introductory offer: no payment method is required, nothing is charged, and
          there is nothing to cancel. The trial simply ends, and continued access requires a paid subscription. The
          trial is tied to your Delirio account rather than your Apple Account, and the length in effect is shown in
          the app before you start it. One trial is granted per account.
        </p>
        <p>
          The free trial above is separate from any App Store introductory offer. Where an introductory offer applies
          to a subscription, its terms are set by the App Store and shown at the point of purchase, subject to Apple's
          eligibility rules. Where none applies, the price shown is charged immediately when you subscribe.
        </p>

        <h3 id="auto-renewal">Auto-Renewal</h3>
        <p>
          Subscriptions renew automatically for the same period unless canceled at least 24 hours before the end of
          the current period. Payment is charged to your Apple Account through the App Store, and your account is
          charged for renewal within 24 hours prior to the end of the current period.
        </p>

        <h3 id="managing-and-canceling-your-subscription">Managing and Canceling Your Subscription</h3>
        <p>
          You can manage or cancel your subscription at any time through your Apple Account subscription settings
          (Settings &rarr; Apple Account &rarr; Subscriptions), or through the Manage Subscription option inside the
          app. Cancellation takes effect at the end of the current billing period, and you keep access until then.
          Deleting the app does not cancel your subscription.
        </p>

        <h3 id="refunds">Refunds</h3>
        <p>
          Purchases are processed by Apple, and refund requests are handled by Apple under its terms. You can request
          a refund at{" "}
          <a href="https://reportaproblem.apple.com">
            reportaproblem.apple.com
          </a>
          . Delirio cannot issue App Store refunds directly.
        </p>

        <h3 id="price-changes">Price Changes</h3>
        <p>
          If we change subscription prices, existing subscribers will be notified in accordance with App Store rules
          and may cancel before the new price takes effect.
        </p>

        <h3 id="promotional-offers">Promotional Offers</h3>
        <p>
          If you redeem a promotional offer code, the price shown when you redeem it applies after the offer period
          ends unless you cancel the subscription before then.
        </p>

        <h2 id="service-changes">Service Changes</h2>
        <p>
          We are continually improving Delirio. Features may be added, modified, or removed over time, and the Service
          may occasionally be unavailable for maintenance or experience interruptions. We will provide reasonable
          notice of changes that materially reduce the core functionality of a paid subscription.
        </p>

        <h2 id="messaging-consent">Messaging Consent</h2>
        <p>
          By adding your phone number in the app, you consent to receive messages from us via iMessage
          or SMS. These messages may include:
        </p>
        <ul>
          <li>Conversations with your AI coach</li>
          <li>Workout reminders and encouragement</li>
          <li>Service-related notifications</li>
        </ul>
        <p>
          Message frequency varies based on your usage and preferences. Standard messaging rates may apply depending
          on your carrier. You can stop receiving messages by contacting us or adjusting your settings within the
          Service.
        </p>

        <h2 id="acceptable-use">Acceptable Use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Use the Service for any unlawful purpose</li>
          <li>Attempt to gain unauthorized access to the Service or its systems</li>
          <li>Interfere with or disrupt the Service or servers</li>
          <li>Reverse engineer, decompile, or attempt to extract the source code of the Service</li>
          <li>Use automated systems or software to access the Service without permission</li>
          <li>Impersonate any person or entity</li>
          <li>Share your account credentials with others</li>
          <li>Use the Service in any way that could harm yourself or others</li>
        </ul>

        <h2 id="intellectual-property">Intellectual Property</h2>
        <p>
          The Service and its original content, features, and functionality are owned by Delirio and are protected by
          copyright, trademark, and other intellectual property laws. You may not copy, modify, distribute, or create
          derivative works based on the Service without our express written permission.
        </p>

        <h2 id="user-content">User Content</h2>
        <p>
          You retain ownership of any content you submit through the Service (such as messages to AI coaches). By
          submitting content, you grant us a license to use, process, and store that content as necessary to provide
          and improve the Service.
        </p>

        <h2 id="privacy">Privacy</h2>
        <p>
          Your use of the Service is also governed by our Privacy Policy, available at{" "}
          <a href="https://delirio.fit/privacy-policy">
            https://delirio.fit/privacy-policy
          </a>
          . Please review the Privacy Policy to understand how we collect, use, and protect your information.
        </p>

        <h2 id="disclaimers">Disclaimers</h2>
        <p>
          THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR
          IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
          PURPOSE, AND NON-INFRINGEMENT.
        </p>
        <p>
          WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR COMPLETELY SECURE. WE DO NOT
          WARRANT THE ACCURACY OR RELIABILITY OF ANY INFORMATION PROVIDED THROUGH THE SERVICE, INCLUDING AI-GENERATED
          CONTENT.
        </p>

        <h2 id="limitation-of-liability">Limitation of Liability</h2>
        <p>
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, DELIRIO AND ITS FOUNDERS, EMPLOYEES, AND AFFILIATES SHALL NOT BE
          LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED
          TO LOSS OF DATA, PERSONAL INJURY, OR DAMAGES ARISING FROM YOUR USE OF THE SERVICE.
        </p>
        <p>
          OUR TOTAL LIABILITY FOR ANY CLAIM ARISING FROM THESE TERMS OR YOUR USE OF THE SERVICE SHALL NOT EXCEED THE
          AMOUNT YOU PAID US IN THE TWELVE MONTHS PRECEDING THE CLAIM, OR $100, WHICHEVER IS GREATER.
        </p>

        <h2 id="indemnification">Indemnification</h2>
        <p>
          You agree to indemnify and hold harmless Delirio and its founders, employees, and affiliates from any
          claims, damages, losses, or expenses (including reasonable attorneys' fees) arising from your use of the
          Service, your violation of these Terms, or your violation of any rights of another party.
        </p>

        <h2 id="termination">Termination</h2>
        <p>
          We may suspend or terminate your access to the Service at any time, with or without cause, and with or
          without notice. You may stop using the Service at any time.
        </p>
        <p>
          If we terminate your access without cause while you have an active paid subscription, your remedy is to
          request a refund from Apple for the unused portion of your subscription term.
        </p>
        <p>
          Upon termination, your right to use the Service will immediately cease. Provisions of these Terms that by
          their nature should survive termination will survive, including ownership, disclaimers, indemnification, and
          limitations of liability.
        </p>

        <h2 id="changes-to-terms">Changes to Terms</h2>
        <p>
          We may modify these Terms at any time. If we make material changes, we will notify you through the Service
          or by other means. Your continued use of the Service after changes take effect constitutes your acceptance
          of the revised Terms.
        </p>

        <h2 id="governing-law">Governing Law</h2>
        <p>
          These Terms are governed by the laws of the Commonwealth of Massachusetts, United States, without regard to
          its conflict of law provisions. Any disputes arising from these Terms or the Service shall be resolved in
          the courts of Massachusetts.
        </p>

        <h2 id="severability">Severability</h2>
        <p>
          If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full
          force and effect.
        </p>

        <h2 id="entire-agreement">Entire Agreement</h2>
        <p>
          These Terms, together with the Privacy Policy, constitute the entire agreement between you and Delirio
          regarding the Service and supersede any prior agreements.
        </p>

        <h2 id="contact-us">Contact Us</h2>
        <p>If you have questions about these Terms, please contact us at:</p>
        <p>
          <strong>Email:</strong>{" "}
          <a href="mailto:contact@delirio.fit">
            contact@delirio.fit
          </a>
        </p>

        <hr />
        <p className="legal-note">Delirio is based in Boston, Massachusetts, United States.</p>
      </>
    </LandingLegalShell>
  );
}
