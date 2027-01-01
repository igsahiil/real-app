import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/legal/LegalPageShell';
import { SITE_CONFIG } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: `How ${SITE_CONFIG.legalName} uses essential cookies, local browser storage, and optional analytics preferences.`,
  alternates: { canonical: '/cookies' },
};

export default function CookiesPage() {
  return (
    <LegalPageShell
      badge="Cookies & Storage"
      title="Cookie Policy"
      updatedAt="January 1, 2027"
      intro={`This Cookie Policy explains how ${SITE_CONFIG.legalName} uses cookies and similar browser storage technologies (such as localStorage and sessionStorage) when you visit or use our website.`}
      brandName={SITE_CONFIG.legalName}
      email={SITE_CONFIG.email}
      phone={SITE_CONFIG.phone}
      sections={[
        {
          title: 'What Are Cookies & Local Storage?',
          body: (
            <p>
              Cookies are small text files stored on your device by your browser. We also use browser <code>localStorage</code> and <code>sessionStorage</code> to keep your settings fast and persistent across page reloads.
            </p>
          ),
        },
        {
          title: 'Types of Cookies We Use',
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li><strong>Essential Cookies (Always Active):</strong> HttpOnly authentication session cookies (<code>token</code>) and security/CSRF safeguards required to keep you signed in and protect your account.</li>
              <li><strong>Preference Storage (Optional):</strong> Stores your theme (light/dark mode), cookie consent choice, and local agent tool settings (such as saved firm details and local bill register entries).</li>
              <li><strong>Analytics Cookies (Optional):</strong> Used only with your consent to understand aggregate page usage and improve property discovery.</li>
            </ul>
          ),
        },
        {
          title: 'Managing Your Cookie Preferences',
          body: (
            <p>
              You can update or withdraw your optional cookie preferences at any time by clicking <strong>Cookie Settings</strong> in the footer of any page, or by clearing cookies and site data in your browser settings. Note that disabling essential cookies may prevent you from signing in or using dashboard features.
            </p>
          ),
        },
      ]}
    />
  );
}
