import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface LegalSection {
  title: string;
  body: React.ReactNode;
}

interface LegalPageShellProps {
  badge: string;
  title: string;
  updatedAt: string;
  intro: string;
  brandName: string;
  email: string;
  phone: string;
  sections: LegalSection[];
}

const LEGAL_NAV = [
  { href: '/terms', label: 'Terms & Conditions' },
  { href: '/privacy', label: 'Privacy & Data Use' },
  { href: '/cookies', label: 'Cookie Policy' },
  { href: '/rights', label: 'Rights & Copyright' },
];

export function LegalPageShell({
  badge,
  title,
  updatedAt,
  intro,
  brandName,
  email,
  phone,
  sections,
}: LegalPageShellProps) {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </Link>

      <header className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {badge}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {title}
        </h1>
        <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          Effective Date: {updatedAt} · Applies to {brandName}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {intro}
        </p>

        <nav className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          {LEGAL_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="mt-6 space-y-4">
        {sections.map((section, idx) => (
          <section
            key={section.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {idx + 1}. {section.title}
            </h2>
            <div className="mt-2.5 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {section.body}
            </div>
          </section>
        ))}

        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100">
          <h2 className="font-bold">Grievance &amp; Legal Contact</h2>
          <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
            For any questions, data deletion requests, copyright notices, or complaints under the Information Technology Act, 2000 or Digital Personal Data Protection Act, 2023, contact <strong>{brandName}</strong> at{' '}
            <a href={`mailto:${email}`} className="font-semibold underline">
              {email}
            </a>{' '}
            or call{' '}
            <a href={`tel:${phone.replace(/\s+/g, '')}`} className="font-semibold underline">
              {phone}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
