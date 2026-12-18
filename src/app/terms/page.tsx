import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, {
  LegalSection,
} from "@/components/shared/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using the ThikanaHub website and Android application.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      description="The conditions for using the ThikanaHub website, Android application and address resolution services."
    >
      <LegalSection title="1. Acceptance of Terms">
        <p>
          These terms describe the conditions for using ThikanaHub.
          By accessing or using the service, you agree to follow these
          terms and the associated Privacy Policy.
        </p>
      </LegalSection>

      <LegalSection title="2. Description of Service">
        <p>
          ThikanaHub provides tools for address normalization,
          locality matching, address management, review and secure sharing.
          The service is designed to assist users with address-related
          workflows in Bangladesh.
        </p>
        <p>
          Suggested localities are not a guarantee of an exact property
          location, ownership, official postal verification or successful
          delivery. Users should confirm suggested results before relying
          on them.
        </p>
      </LegalSection>

      <LegalSection title="3. User Accounts">
        <p>
          Users are responsible for providing accurate account
          information and protecting their passwords, verification
          codes and authenticated sessions.
        </p>
        <p>
          Where email verification is required, users must complete the
          verification process before accessing protected features.
        </p>
      </LegalSection>

      <LegalSection title="4. Acceptable Use">
        <p>Users must not:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Attempt unauthorized access to accounts, systems or records.</li>
          <li>Use the platform to harass, defraud or harm others.</li>
          <li>Submit malicious, unlawful or deliberately misleading information.</li>
          <li>Interfere with security controls or service availability.</li>
          <li>Collect or disclose personal address information without an appropriate lawful basis.</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Submitted Information and Sharing">
        <p>
          You are responsible for the information you submit and for
          ensuring that you have the appropriate permission to use and
          share it.
        </p>
        <p>
          Address-sharing links should be provided only to intended
          recipients. Revoking a link prevents future access through
          that link but cannot remove information already copied by
          a recipient.
        </p>
      </LegalSection>

      <LegalSection title="6. Security and Access Control">
        <p>
          The platform uses role-based access controls. Users must
          respect their assigned permissions. Access may be restricted
          or suspended when necessary to protect the service, prevent
          abuse or investigate violations.
        </p>
      </LegalSection>

      <LegalSection title="7. Third-Party Services">
        <p>
          ThikanaHub relies on third-party infrastructure and services
          for hosting, database operations and email delivery.
          Service availability may be affected by interruptions or
          changes to these providers.
        </p>
      </LegalSection>

      <LegalSection title="8. Service Availability">
        <p>
          Features may be updated, temporarily unavailable or changed
          as the platform develops. ThikanaHub aims to provide reliable
          service but cannot guarantee uninterrupted access or perfectly
          accurate address matching.
        </p>
      </LegalSection>

      <LegalSection title="9. Privacy">
        <p>
          The handling of personal information is described in the{" "}
          <Link
            href="/privacy/"
            className="font-semibold text-emerald-700 underline"
          >
            ThikanaHub Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="10. Changes and Contact">
        <p>
          These terms may be updated to reflect changes to the
          platform. The current version will be published on this page.
          Nothing in these terms limits rights that cannot lawfully
          be excluded.
        </p>
        <p className="font-semibold text-slate-900">
          Developer: Md Shadman Shakib Fuad
        </p>
        <p>
          Support:{" "}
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
