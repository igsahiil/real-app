'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

/**
 * Ensures logged-in admin accounts are always routed to the Admin Dashboard
 * instead of using the public website.
 */
export function AdminWebsiteBlocker() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role === 'admin') {
      router.replace('/admin/dashboard');
    }
  }, [loading, user, router]);

  return null;
}
