import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/legal/LegalPageShell';
import { SITE_CONFIG } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: `Terms and Conditions governing use of ${SITE_CONFIG.legalName}, property listings, agent accounts, and estimation tools.`,
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <LegalPageShell
      badge="Legal Agreement"
      title="Terms & Conditions"
      updatedAt="January 1, 2027"
      intro={`Welcome to ${SITE_CONFIG.legalName} (${SITE_CONFIG.url}). By accessing, registering, signing in, or submitting a property listing on this platform, you agree to be bound by these Terms & Conditions.`}
      brandName={SITE_CONFIG.legalName}
      email={SITE_CONFIG.email}
      phone={SITE_CONFIG.phone}
      sections={[
        {
          title: 'Acceptance of Terms',
          body: (
            <p>
              Use of {SITE_CONFIG.legalName} — including browsing properties, registering as a buyer/user or agent, signing in via Email or WhatsApp OTP, submitting inquiries, uploading property details, or using Jantri/EMI/Area calculators — constitutes your acceptance of these Terms, our Privacy Policy, Cookie Policy, and Rights &amp; Copyright Policy.
            </p>
          ),
        },
        {
          title: 'Account Registration & Security',
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>You must provide accurate, complete, and current name, email, and mobile number details.</li>
              <li>You are responsible for keeping your password and OTP codes confidential and for all activity under your account.</li>
              <li>Agent accounts require verification and approval by an administrator before full listing privileges are granted.</li>
              <li>We may suspend or block accounts that submit misleading, duplicate, fraudulent, or unlawful listings.</li>
            </ul>
          ),
        },
        {
          title: 'Property Listing Storage & Visibility',
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>When you add or edit a property, you explicitly authorize {SITE_CONFIG.legalName} to <strong>store all submitted data in our system</strong> — including title, description, price, address, district/taluka/village, survey/TP/FP details, images, floor plans, PDF brochures, video links, and map coordinates/boundaries.</li>
              <li>Public listings (once approved) are displayed publicly on our website and indexed by search engines.</li>
              <li>Private listings are kept out of public search and search engines and are accessible only via authorized private share links.</li>
              <li>You confirm that you own or have lawful authorization to list every property and upload every photo or document.</li>
            </ul>
          ),
        },
        {
          title: 'Calculator, Jantri & Valuation Disclaimer',
          body: (
            <p>
              Jantri rate lookup, Stamp Duty, Registration Fee, Lease, NA Duty, Mortgage/Loan, EMI, and land area conversion tools are provided for informational and estimation purposes only. They do not constitute legal or tax advice. Always verify final rates, duties, and title records with the Sub-Registrar Office / GARVI Gujarat portal and qualified professionals before executing any deed or transaction.
            </p>
          ),
        },
        {
          title: 'Prohibited Conduct',
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Uploading fake, defamatory, infringing, or illegal property content or documents.</li>
              <li>Scraping, reverse engineering, or attempting to bypass security, authentication, or access controls.</li>
              <li>Using user or agent contact details collected through the platform for unsolicited spam.</li>
            </ul>
          ),
        },
        {
          title: 'Limitation of Liability',
          body: (
            <p>
              {SITE_CONFIG.legalName} acts as a technology platform connecting buyers, sellers, renters, and real estate agents. We do not guarantee the accuracy of third-party listings, pricing, or physical site conditions. Buyers and sellers should perform independent legal and physical due diligence prior to any financial commitment.
            </p>
          ),
        },
        {
          title: 'Governing Law & Jurisdiction',
          body: (
            <p>
              These Terms are governed by the laws of India, including the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023. Any dispute arising out of or relating to {SITE_CONFIG.legalName} shall be subject to the exclusive jurisdiction of the competent courts in Gujarat (Mehsana / Ahmedabad), India.
            </p>
          ),
        },
      ]}
    />
  );
}
