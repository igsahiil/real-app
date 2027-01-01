import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/legal/LegalPageShell';
import { SITE_CONFIG } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Rights, Copyright & Intellectual Property',
  description: `Copyright notice, content ownership, listing license, and takedown policy for ${SITE_CONFIG.legalName}.`,
  alternates: { canonical: '/rights' },
};

export default function RightsPage() {
  return (
    <LegalPageShell
      badge="Copyright & IP"
      title="Rights, Copyright & Intellectual Property"
      updatedAt="January 1, 2027"
      intro={`This policy sets out intellectual property ownership, platform rights, user-submitted listing rights, and copyright protections for ${SITE_CONFIG.legalName} under India’s Copyright Act, 1957.`}
      brandName={SITE_CONFIG.legalName}
      email={SITE_CONFIG.email}
      phone={SITE_CONFIG.phone}
      sections={[
        {
          title: 'Platform Copyright',
          body: (
            <p>
              © {new Date().getFullYear()} {SITE_CONFIG.legalName}. All rights reserved. All website design, source code, UI layouts, branding, logos, icons, text, calculators, and curated content on this platform are owned by or licensed to {SITE_CONFIG.legalName} and protected by Indian and international copyright laws.
            </p>
          ),
        },
        {
          title: 'Ownership of Uploaded Property Content',
          body: (
            <p>
              You retain ownership of the original property photographs, brochures, floor plans, descriptions, and documents you upload. By submitting content to {SITE_CONFIG.legalName}, you grant us a non-exclusive, royalty-free, revocable license to store, optimize, resize, host, preview, and display that content within our platform and — for Public listings — in search engines and social share previews.
            </p>
          ),
        },
        {
          title: 'Public Records & Jantri References',
          body: (
            <p>
              Reference Jantri data, Gujarat Stamp Act slab tables, and government circulars referenced in agent tools are sourced from publicly issued Government of Gujarat publications (Superintendent of Stamps / Revenue Department) for informational convenience. All rights in official government notifications remain with the respective government authority.
            </p>
          ),
        },
        {
          title: 'Restrictions on Reuse',
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>You may not copy, republish, redistribute, or commercially exploit platform code, logos, or scraped listing databases without written permission.</li>
              <li>Property images and PDF brochures may not be reused for unauthorized competing advertisements.</li>
            </ul>
          ),
        },
        {
          title: 'Copyright Infringement & Takedown Notice',
          body: (
            <p>
              If you believe any image, document, or listing on {SITE_CONFIG.legalName} infringes your copyright or misuses your property details, please email us with the listing URL, proof of ownership, and your contact information. We will review and take prompt action, including removing infringing material where verified.
            </p>
          ),
        },
      ]}
    />
  );
}
