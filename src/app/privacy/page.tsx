import type { Metadata } from "next";
import LegalPage, {
  LegalSection,
} from "@/components/shared/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn how ThikanaHub handles personal information, address data, authentication and Google API permissions.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="How ThikanaHub collects, uses, protects and handles your information."
    >
      <LegalSection title="1. About ThikanaHub">
        <p>
          ThikanaHub is an address resolution and locality management
          platform designed for individuals and businesses in Bangladesh.
          This policy applies to its website, Android application and
          supporting services.
        </p>
      </LegalSection>

      <LegalSection title="2. Information We Collect">
        <ul className="list-disc space-y-2 pl-6">
          <li>Account information, including your name, email address and assigned role.</li>
          <li>Authentication information, including password hashes and session records.</li>
          <li>Addresses, locality details and feedback submitted through the platform.</li>
          <li>Saved addresses, search history and address verification activity.</li>
          <li>Security and operational information, including relevant audit records and request metadata.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. How We Use Information">
        <ul className="list-disc space-y-2 pl-6">
          <li>To create and maintain user accounts.</li>
          <li>To authenticate users and enforce role-based access.</li>
          <li>To resolve, manage and share address information at your request.</li>
          <li>To support address review and improve locality data.</li>
          <li>To detect misuse, investigate security incidents and maintain service reliability.</li>
          <li>To deliver account verification messages when email verification is enabled.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Email Verification and Google API Access">
        <p>
          ThikanaHub uses the Gmail API for email-based login verification
          in releases where this feature is enabled.
        </p>

        <p>
          The authorized service email account grants permission using
          the Gmail send scope:
        </p>

        <code className="block break-all rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          https://www.googleapis.com/auth/gmail.send
        </code>

        <p>
          This permission is used to send authentication and verification
          emails from the authorized sender account to registered email
          addresses. It does not grant permission to read the recipient&apos;s
          Gmail inbox or access their contacts, files or existing messages.
          Users are not required to grant access to their personal Google
          accounts to receive an OTP.
        </p>

        <p>
          Verification messages contain the recipient address and a
          short-lived verification code. The Gmail service processes
          these messages for delivery. OAuth credentials are maintained
          in private server-side configuration rather than distributed
          with the website or Android application.
        </p>

        <p>
          Information obtained through Google APIs is used for the
          disclosed verification functionality, not for advertising,
          sale to data brokers or unrelated profiling.
        </p>

        <p>
          ThikanaHub&apos;s use of Google API information is subject to the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            className="font-semibold text-emerald-700 underline"
          >
            Google API Services User Data Policy
          </a>
          , including its Limited Use requirements.
        </p>
      </LegalSection>

      <LegalSection title="5. Authentication and Data Security">
        <p>
          ThikanaHub employs security controls including password
          hashing, protected sessions, access control, input validation,
          encryption of sensitive address information and audit logging.
        </p>

        <p>
          Where OTP verification is enabled, verification codes are
          time-limited and protected against repeated attempts.
          No security measure can guarantee absolute protection.
          Users should protect their passwords and verification codes.
        </p>
      </LegalSection>

      <LegalSection title="6. Cookies and Sessions">
        <p>
          The website uses session cookies to maintain authenticated
          access. The Android application uses a session token for
          authenticated API requests. Users can end their current
          session by signing out.
        </p>
      </LegalSection>

      <LegalSection title="7. Address Sharing and Service Providers">
        <p>
          When you create an address-sharing link, the information
          selected for sharing may be viewed by anyone who possesses
          that valid link until it expires or is revoked.
        </p>

        <p>
          ThikanaHub uses infrastructure services, including Vercel,
          Render and MongoDB Atlas, to host and operate its services.
          Google processes verification emails when the Gmail delivery
          feature is enabled.
        </p>

        <p>
          Information may also be disclosed when necessary to address
          security incidents or comply with applicable legal obligations.
        </p>
      </LegalSection>

      <LegalSection title="8. Data Retention and Deletion">
        <p>
          Account, address and operational information is retained as
          needed to provide and secure the service. Authentication
          challenges and sharing links are subject to expiry controls.
          Security and audit records may be retained where necessary
          for investigation, operational or legal purposes.
        </p>

        <p>
          Users may manage saved addresses and revoke sharing links
          through the available application features. Requests to
          access, correct or delete personal information or close an
          account can be submitted using the contact details below.
          Requests may require identity verification.
        </p>
      </LegalSection>

      <LegalSection title="9. Revoking Google Permissions">
        <p>
          The authorized Gmail service account holder can manage or
          revoke ThikanaHub&apos;s Google OAuth permission through{" "}
          <a
            href="https://myaccount.google.com/connections"
            className="font-semibold text-emerald-700 underline"
          >
            Google Account connections
          </a>
          . Revoking this permission may interrupt verification email
          delivery.
        </p>
      </LegalSection>

      <LegalSection title="10. Contact and Policy Updates">
        <p>
          This policy may be updated as service functionality and data
          handling practices change. The updated policy will be
          available on this page.
        </p>

        <p className="font-semibold text-slate-900">
          Developer: Md Shadman Shakib Fuad
        </p>

        <p>
          Privacy and support inquiries:{" "}
          <a
            href="mailto:shadmanfuad345@gmail.com"
            className="break-all font-semibold text-emerald-700"
          >
            shadmanfuad345@gmail.com
          </a>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
