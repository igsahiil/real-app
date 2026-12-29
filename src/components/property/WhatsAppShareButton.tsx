'use client';

import React, { useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import type { Property } from '@/types';
import { buildPropertyWhatsAppMessage, getPropertySharePath } from '@/lib/whatsapp-share';

interface WhatsAppShareButtonProps {
  property: Property;
  sharePath?: string;
  brandName?: string;
  variant?: 'pill' | 'compact' | 'icon';
  showCopyFallback?: boolean;
  className?: string;
}

export function WhatsAppShareButton({
  property,
  sharePath,
  brandName = 'RV Group Ltd',
  variant = 'pill',
  showCopyFallback = false,
  className = '',
}: WhatsAppShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const resolveUrl = () => {
    const path = sharePath || getPropertySharePath(property);
    if (typeof window === 'undefined') return path;
    return `${window.location.origin}${path}`;
  };

  const handleWhatsAppShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = resolveUrl();
    const msg = buildPropertyWhatsAppMessage(property, url, brandName);
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = resolveUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleWhatsAppShare}
        title="Share on WhatsApp"
        aria-label="Share property on WhatsApp"
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white ${className}`}
      >
        <MessageCircle className="h-4 w-4" />
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleWhatsAppShare}
        title="Share on WhatsApp"
        className={`inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white ${className}`}
      >
        <MessageCircle className="h-3 w-3" />
        <span>WhatsApp</span>
      </button>
    );
  }

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={handleWhatsAppShare}
        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
      >
        <MessageCircle className="h-4 w-4" />
        <span>Share on WhatsApp</span>
      </button>
      {showCopyFallback && (
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy Link'}</span>
        </button>
      )}
    </div>
  );
}
