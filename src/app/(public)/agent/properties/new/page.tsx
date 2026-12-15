'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { PropertyFormWizard } from '@/components/property/PropertyFormWizard';
import { Loader2 } from 'lucide-react';

export default function NewPropertyPage() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading property form...</span>
        </div>
      </div>
    );
  }

  return <PropertyFormWizard mode="create" />;
}
