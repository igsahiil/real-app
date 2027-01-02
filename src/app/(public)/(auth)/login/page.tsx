'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { LegalConsentCheckbox } from '@/components/legal/LegalConsentCheckbox';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import {
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  MessageCircle,
  Phone,
  User as UserIcon,
  KeyRound,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle, sendWhatsAppOtp, verifyWhatsAppOtp } = useAuth();

  const [mode, setMode] = useState<'whatsapp' | 'email'>('whatsapp');

  // Email login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // WhatsApp OTP state
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [accountExists, setAccountExists] = useState(true);
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const redirectAfterAuth = (role: string) => {
    const redirectParam =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('redirect')
        : null;
    const safeRedirect =
      redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
        ? redirectParam
        : null;

    if (role === 'admin') {
      router.replace('/admin/dashboard');
    } else if (role === 'agent') {
      router.push(safeRedirect || '/agent/properties');
    } else {
      router.push(safeRedirect || '/');
    }
  };

  const handleGoogleCredential = async (idToken: string) => {
    if (!acceptedTerms) {
      setError('Please accept the Terms & Conditions, Privacy Policy, and Cookie Policy to continue.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await loginWithGoogle(idToken);
      redirectAfterAuth(data.user.role);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Google sign-in failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setError('Please accept the Terms & Conditions, Privacy Policy, and Cookie Policy to continue.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await login(email, password);
      redirectAfterAuth(data.user.role);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!acceptedTerms) {
      setError('Please accept the Terms & Conditions, Privacy Policy, and Cookie Policy to continue.');
      return;
    }
    setError(null);
    setDevOtpHint(null);
    setLoading(true);
    try {
      const res = await sendWhatsAppOtp(phone);
      setOtpSent(true);
      setAccountExists(res.exists);
      setCooldown(60);
      if (res.devOtp) {
        setDevOtpHint(res.devOtp);
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Could not send WhatsApp OTP. Please check the number.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await verifyWhatsAppOtp({
        phone,
        otp,
        name: accountExists ? undefined : fullName,
      });
      redirectAfterAuth(data.user.role);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Invalid OTP. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-16rem)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="text-center">
          <div className="mx-auto bg-white shadow-sm dark:border-slate-700 dark:bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/header-logo-light.png" alt="RV Group Ltd" className="h-full w-full dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/header-logo-dark.png" alt="RV Group Ltd" className="hidden h-full w-full dark:block" />
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Sign in to your account
          </h2>
          <p className="mt-1.5 text-xs text-slate-500">
            Sign in with WhatsApp OTP or your email &amp; password
          </p>
        </div>

        {/* Auth Mode Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('whatsapp');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'whatsapp'
                ? 'bg-white text-emerald-700 shadow-sm dark:bg-slate-700 dark:text-emerald-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('email');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'email'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Email &amp; Password
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {devOtpHint && (
          <div className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
            Dev Mode OTP (WhatsApp keys not set in .env): <strong>{devOtpHint}</strong>
          </div>
        )}

        {mode === 'whatsapp' ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  WhatsApp Mobile Number
                </label>
                <div className="mt-1 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span className="ml-2 text-xs font-semibold text-slate-500">+91</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^\d+]/g, ''))}
                    placeholder="9876543210"
                    className="ml-2 w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
                  />
                </div>
              </div>

              <LegalConsentCheckbox
                checked={acceptedTerms}
                onChange={setAcceptedTerms}
                context="auth"
              />

              <button
                type="submit"
                disabled={loading || !acceptedTerms}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <MessageCircle className="h-4 w-4" />
                {loading ? 'Sending OTP...' : 'Send OTP on WhatsApp'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                <span>OTP sent to <strong>{phone}</strong></span>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp('');
                    setError(null);
                  }}
                  className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Change
                </button>
              </div>

              {!accountExists && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Your Full Name (New Account) *
                  </label>
                  <div className="mt-1 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                    <UserIcon className="h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="ml-2.5 w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Enter 6-Digit OTP *
                </label>
                <div className="mt-1 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                  <KeyRound className="h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                    placeholder="••••••"
                    className="ml-2.5 w-full bg-transparent text-sm font-semibold tracking-widest text-slate-900 placeholder-slate-400 outline-none dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-black disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100"
              >
                {loading ? 'Verifying...' : 'Verify & Sign In'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="text-center text-xs text-slate-500">
                {cooldown > 0 ? (
                  <span>Resend OTP in {cooldown}s</span>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSendOtp()}
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Resend OTP on WhatsApp
                  </button>
                )}
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <div className="mt-1 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                <Mail className="h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="ml-2.5 w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="mt-1 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                <Lock className="h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="ml-2.5 w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
                />
              </div>
            </div>

            <LegalConsentCheckbox
              checked={acceptedTerms}
              onChange={setAcceptedTerms}
              context="auth"
            />

            <button
              type="submit"
              disabled={loading || !acceptedTerms}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-black disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        <div className="space-y-3 pt-1">
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
            <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Or continue with
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
          </div>
          <GoogleSignInButton
            onCredential={handleGoogleCredential}
            disabled={loading || !acceptedTerms}
            onDisabledClick={() =>
              setError('Please accept the Terms & Conditions, Privacy Policy, and Cookie Policy to continue.')
            }
            text="continue_with"
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-100 pt-5 text-center text-xs text-slate-500 dark:border-slate-800">
          <p>
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-semibold text-zinc-900 hover:underline dark:text-white">
              Sign up as buyer/renter
            </Link>
          </p>
          <p>
            Are you a broker or agency?{' '}
            <Link href="/register-agent" className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
              Apply for Agent Onboarding
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
