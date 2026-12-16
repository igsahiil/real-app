'use client';

import React from 'react';
import Link from 'next/link';
import { Calculator, ArrowRight, Sparkles } from 'lucide-react';

export function SmartCalculatorsSection() {
  return (
    <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Smart Buyer Tools Banner */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-r from-[#1A7A3A] via-[#0B192C] to-[#0B192C] px-6 py-8 text-white shadow-xl sm:px-10 lg:flex lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/20 px-3 py-1 text-[11px] font-semibold text-[#D4AF37]">
            <Sparkles className="h-3 w-3" />
            Smart Buyer Tools
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Plan Your Purchase with Smart Calculators
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Calculate monthly Home Loan EMI, check your loan eligibility, or convert Gujarat land units (Vigha, Vaar, Sq. Yards, Sq. Feet, Acre, Guntha) instantly.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-0">
          <Link
            href="/calculators"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-xs font-bold text-[#0B192C] shadow-lg transition hover:bg-[#c5a028] sm:text-sm"
          >
            <Calculator className="h-4 w-4" />
            <span>Open Calculators</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/agent/properties/new"
            className="inline-flex items-center rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/20 sm:text-sm"
          >
            Post Property FREE
          </Link>
        </div>
      </div>
    </section>
  );
}
