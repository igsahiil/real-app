'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  Menu,
  ChevronRight,
  LogOut,
  Shield,
  Layers,
} from 'lucide-react';

interface AdminHeaderProps {
  setMobileOpen: (v: boolean) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export function AdminHeader({
  setMobileOpen,
  collapsed,
  setCollapsed,
}: AdminHeaderProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [profileDropdown, setProfileDropdown] = useState(false);

  // Breadcrumb mapping
  const getBreadcrumbs = () => {
    const parts = [{ label: 'Admin', href: '/admin/dashboard' }];
    if (pathname.includes('/properties')) {
      parts.push({ label: 'Approvals', href: '/admin/properties' });
      parts.push({ label: 'Properties', href: '/admin/properties' });
    } else if (pathname.includes('/agents')) {
      parts.push({ label: 'Approvals', href: '/admin/agents' });
      parts.push({ label: 'Agents', href: '/admin/agents' });
    } else if (pathname.includes('/inquiries')) {
      parts.push({ label: 'Manage', href: '/admin/inquiries' });
      parts.push({ label: 'Leads & Inquiries', href: '/admin/inquiries' });
    } else if (pathname.includes('/users')) {
      parts.push({ label: 'Manage', href: '/admin/users' });
      parts.push({ label: 'Users', href: '/admin/users' });
    } else if (pathname.includes('/master-data')) {
      parts.push({ label: 'Manage', href: '/admin/master-data' });
      parts.push({ label: 'Cities & Options', href: '/admin/master-data' });
    } else {
      parts.push({ label: 'Dashboard', href: '/admin/dashboard' });
    }
    return parts;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-700/60 dark:bg-[#1C2536]/95">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(true)}
          className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop Sidebar Toggle icon */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:block dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          <Layers className="h-4 w-4" />
        </button>

        {/* Breadcrumb Path */}
        <nav className="hidden items-center gap-1.5 text-xs font-medium sm:flex">
          {breadcrumbs.map((bc, idx) => (
            <React.Fragment key={bc.label}>
              {idx > 0 && <ChevronRight className="h-3 w-3 text-slate-400 dark:text-slate-600" />}
              <span
                className={
                  idx === breadcrumbs.length - 1
                    ? 'font-bold text-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }
              >
                {bc.label}
              </span>
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right: Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileDropdown(!profileDropdown)}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 text-xs font-bold text-white shadow-sm dark:bg-white dark:text-zinc-950">
              {user?.name?.slice(0, 2).toUpperCase() || 'AD'}
            </div>
            <div className="hidden text-left sm:block">
              <p className="max-w-[100px] truncate text-xs font-bold text-slate-900 dark:text-white">
                {user?.name || 'Administrator'}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">Admin</p>
            </div>
          </button>

          {profileDropdown && (
            <div
              className="absolute top-full right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700/60 dark:bg-[#1C2536]"
              onMouseLeave={() => setProfileDropdown(false)}
            >
              <div className="border-b border-slate-100 p-2.5 dark:border-slate-700/60">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{user?.name}</p>
                <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">{user?.email}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                  <Shield className="h-3 w-3" />
                  Admin
                </div>
              </div>

              <div className="p-1">
                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
