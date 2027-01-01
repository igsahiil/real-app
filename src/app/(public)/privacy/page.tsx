import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/legal/LegalPageShell';
import { SITE_CONFIG } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Privacy Policy & Data Use',
  description: `Learn what personal and property data ${SITE_CONFIG.legalName} collects, how it is stored and used, and your privacy rights under India's DPDP Act 2023.`,
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <LegalPageShell
      badge="Privacy & DPDP Act 2023"
      title="Privacy Policy & Data Use"
      updatedAt="January 1, 2027"
      intro={`${SITE_CONFIG.legalName} respects your privacy and is committed to protecting personal and property data in compliance with the Information Technology Act, 2000 and India’s Digital Personal Data Protection Act, 2023 (DPDP Act).`}
      brandName={SITE_CONFIG.legalName}
      email={SITE_CONFIG.email}
      phone={SITE_CONFIG.phone}
      sections={[
        {
          title: 'What Data We Collect from Users & Agents',
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li><strong>Account &amp; Profile Data:</strong> Full name, email address, mobile/WhatsApp number, encrypted password hash (Argon2id), role (user, agent, or admin), and for agents: agency name, RERA/license number, office address, ID proof URL, and bio.</li>
              <li><strong>Authentication, Security &amp; Consent Audit Data:</strong> Hashed one-time passwords (OTPs) for WhatsApp login and password reset, session tokens/cookies, and minimal audit metadata (<code>IP address</code>, basic browser/device <code>User-Agent</code>, policy version, and timestamp) recorded when you register or submit a property listing for legal proof of consent and fraud prevention.</li>
              <li><strong>Property Listing Data:</strong> Title, description, pricing, listing category/type, state/district/taluka/village/locality, address, pincode, map coordinates, drawn land boundary polygons, survey/TP/FP details, uploaded photos, floor plans, PDF brochures, and video links.</li>
              <li><strong>Inquiries &amp; Leads:</strong> Buyer/renter contact details and messages submitted via property inquiry or consultation forms.</li>
              <li><strong>Local Browser Data:</strong> Cookie consent preferences, dark/light theme preference, and — for agents using billing tools — saved bill register records stored locally in your browser&apos;s <code>localStorage</code>.</li>
            </ul>
          ),
        },
        {
          title: 'How We Use & Store Your Data',
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>To create and secure your account, send WhatsApp OTPs, and verify agent profiles.</li>
              <li>To <strong>store, manage, review, and display property listings</strong> you submit, based on your selected visibility (Public or Private).</li>
              <li>To route property inquiries and consultation requests to the relevant agent or our support team.</li>
              <li>To improve platform search, maps, reliability, and security.</li>
              <li>We do <strong>not</strong> sell your personal data to third-party data brokers.</li>
            </ul>
          ),
        },
        {
          title: 'Data Sharing & Third-Party Services',
          body: (
            <p>
              We share data only where necessary to operate the platform: (a) with verified agents or buyers when you submit an inquiry, (b) with cloud infrastructure providers (database, media storage, hosting, WhatsApp messaging API, and Google Maps tiles), and (c) when required by applicable Indian law, court order, or government authority.
            </p>
          ),
        },
        {
          title: 'Data Retention & Security',
          body: (
            <p>
              Passwords are stored using strong Argon2id hashing and OTP codes are stored as SHA-256 hashes with short expiration windows. Property listings and account records are retained while your account remains active or as needed for legitimate business, audit, and legal compliance obligations.
            </p>
          ),
        },
        {
          title: 'Your Privacy Rights (DPDP Act 2023)',
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li><strong>Right to Access:</strong> Request a summary of personal data we hold about you.</li>
              <li><strong>Right to Correction:</strong> Update inaccurate profile or listing details directly from your dashboard or by contacting us.</li>
              <li><strong>Right to Erasure:</strong> Request deletion of your account or submitted property listings (subject to legal retention requirements).</li>
              <li><strong>Right to Withdraw Consent:</strong> Withdraw optional cookie consent anytime via <em>Cookie Settings</em> in the footer.</li>
            </ul>
          ),
        },
      ]}
    />
  );
}
