'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { AgentSidebar } from '@/components/agent/AgentSidebar';

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const showSidebar = !loading && Boolean(user && (user.role === 'agent' || user.role === 'admin'));

  if (!showSidebar) {
    return <>{children}</>;
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-8">
        <AgentSidebar />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
