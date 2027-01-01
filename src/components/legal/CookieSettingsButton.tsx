'use client';

import React from 'react';
import { OPEN_COOKIE_SETTINGS_EVENT } from './CookieConsentBanner';

export function CookieSettingsButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
        }
      }}
      className={className}
    >
      Cookie Settings
    </button>
  );
}
