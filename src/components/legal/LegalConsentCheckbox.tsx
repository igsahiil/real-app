'use client';

import React from 'react';
import Link from 'next/link';

interface LegalConsentCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  context?: 'auth' | 'register' | 'property';
  className?: string;
}

export function LegalConsentCheckbox({
  checked,
  onChange,
  context = 'auth',
  className = '',
}: LegalConsentCheckboxProps) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-left text-[11px] leading-relaxed text-slate-600 transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 ${className}`}
    >
      <input
        type="checkbox"
        required
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded accent-emerald-600"
      />
      <span>
        {context === 'property' ? (
          <>
            I agree to the{' '}
            <Link href="/terms" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Terms &amp; Conditions
            </Link>
            ,{' '}
            <Link href="/privacy" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Privacy Policy
            </Link>
            , and{' '}
            <Link href="/rights" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Rights &amp; Copyright Policy
            </Link>
            . I understand that all submitted property details, images, PDF documents, and map coordinates/boundaries will be <strong>stored in our system</strong> and displayed according to the selected visibility setting (Public or Private).
          </>
        ) : context === 'register' ? (
          <>
            I agree to the{' '}
            <Link href="/terms" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Terms &amp; Conditions
            </Link>
            ,{' '}
            <Link href="/privacy" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Privacy Policy
            </Link>
            ,{' '}
            <Link href="/cookies" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Cookie Policy
            </Link>
            , and{' '}
            <Link href="/rights" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Copyright &amp; Data Rights
            </Link>
            . I consent to the collection and secure storage of my account details, phone number, and inquiries.
          </>
        ) : (
          <>
            I accept the{' '}
            <Link href="/terms" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Terms &amp; Conditions
            </Link>
            ,{' '}
            <Link href="/privacy" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Privacy Policy
            </Link>
            , and{' '}
            <Link href="/cookies" target="_blank" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
              Cookie Policy
            </Link>
            .
          </>
        )}
      </span>
    </label>
  );
}
