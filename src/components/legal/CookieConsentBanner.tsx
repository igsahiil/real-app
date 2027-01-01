'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';

const COOKIE_STORAGE_KEY = 'tb_cookie_consent_v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'open-cookie-settings';

interface CookiePrefs {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [preferences, setPreferences] = useState(true);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(saved) as Partial<CookiePrefs>;
        setPreferences(Boolean(parsed.preferences));
        setAnalytics(Boolean(parsed.analytics));
      }
    } catch {
      setVisible(true);
    }

    const handleOpen = () => {
      setVisible(true);
      setShowCustomize(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
  }, []);

  const saveConsent = (prefs: { preferences: boolean; analytics: boolean }) => {
    const payload: CookiePrefs = {
      essential: true,
      preferences: prefs.preferences,
      analytics: prefs.analytics,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
    setPreferences(prefs.preferences);
    setAnalytics(prefs.analytics);
    setShowCustomize(false);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="no-print fixed inset-x-0 bottom-0 z-[1800] p-3 sm:p-5 print:hidden"
    >
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:p-5 dark:border-slate-700 dark:bg-slate-900/95">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Cookie className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                We value your privacy &amp; use cookies
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                We use essential cookies to keep your login session secure and optional storage to remember your preferences and improve our platform. Read our{' '}
                <Link href="/cookies" className="font-semibold text-emerald-700 underline hover:text-emerald-800 dark:text-emerald-400">
                  Cookie Policy
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="font-semibold text-emerald-700 underline hover:text-emerald-800 dark:text-emerald-400">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 sm:inline-flex dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close cookie banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showCustomize && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-3 dark:border-slate-800">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Essential
                </span>
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Always On
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Required for sign-in, security, and core site features.
              </p>
            </div>

            <label className="flex cursor-pointer flex-col rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Preferences</span>
                <input
                  type="checkbox"
                  checked={preferences}
                  onChange={(e) => setPreferences(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Saves theme, filters, and local calculator/bill settings.
              </p>
            </label>

            <label className="flex cursor-pointer flex-col rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Analytics</span>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Helps us understand traffic and improve property search.
              </p>
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setShowCustomize((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{showCustomize ? 'Hide Options' : 'Customize'}</span>
          </button>
          <button
            type="button"
            onClick={() => saveConsent({ preferences: false, analytics: false })}
            className="rounded-xl border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Essential Only
          </button>
          {showCustomize ? (
            <button
              type="button"
              onClick={() => saveConsent({ preferences, analytics })}
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600"
            >
              Save Preferences
            </button>
          ) : (
            <button
              type="button"
              onClick={() => saveConsent({ preferences: true, analytics: true })}
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600"
            >
              Accept All
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
