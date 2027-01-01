import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AdminWebsiteBlocker } from '@/components/layout/AdminWebsiteBlocker';
import { CookieConsentBanner } from '@/components/legal/CookieConsentBanner';

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <AdminWebsiteBlocker />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieConsentBanner />
    </div>
  );
}
