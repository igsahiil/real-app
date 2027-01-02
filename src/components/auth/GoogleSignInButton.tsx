'use client';

import React, { useEffect, useRef, useState } from 'react';

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => void | Promise<void>;
  disabled?: boolean;
  onDisabledClick?: () => void;
  text?: 'signin_with' | 'signup_with' | 'continue_with';
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: 'standard' | 'icon';
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with';
              shape?: 'rectangular' | 'pill';
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  '63696679239-tvjp6693pl3k083nsckov4dhbu2fq6ft.apps.googleusercontent.com';

export function GoogleSignInButton({
  onCredential,
  disabled = false,
  onDisabledClick,
  text = 'continue_with',
}: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onCredential);
  const [ready, setReady] = useState(false);

  callbackRef.current = onCredential;

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const initButton = () => {
      const gis = window.google?.accounts?.id;
      if (!gis || !containerRef.current) return false;

      gis.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response?.credential) {
            void callbackRef.current(response.credential);
          }
        },
      });

      containerRef.current.innerHTML = '';
      gis.renderButton(containerRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text,
        shape: 'rectangular',
        width: Math.min(360, containerRef.current.parentElement?.clientWidth || 320),
      });
      setReady(true);
      return true;
    };

    if (initButton()) return;

    const scriptId = 'google-identity-services';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const onLoad = () => {
      initButton();
    };
    script.addEventListener('load', onLoad);
    const timer = window.setInterval(() => {
      if (initButton()) {
        window.clearInterval(timer);
      }
    }, 250);

    return () => {
      script?.removeEventListener('load', onLoad);
      window.clearInterval(timer);
    };
  }, [text]);

  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <div className="relative w-full">
      <div
        className={`flex min-h-[44px] w-full items-center justify-center ${
          disabled ? 'pointer-events-none opacity-55' : ''
        }`}
      >
        <div ref={containerRef} className="flex w-full justify-center" />
        {!ready && (
          <div className="h-10 w-full animate-pulse rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
        )}
      </div>
      {disabled && (
        <button
          type="button"
          onClick={onDisabledClick}
          className="absolute inset-0 cursor-not-allowed rounded-lg bg-transparent"
          aria-label="Accept Terms & Privacy Policy to continue with Google"
        />
      )}
    </div>
  );
}
