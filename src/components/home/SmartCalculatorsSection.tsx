'use client';

import React from 'react';
import Link from 'next/link';
import { Calculator, ArrowRight, Sparkles } from 'lucide-react';

export function SmartCalculatorsSection() {
  return (
    <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Smart Buyer Tools Banner */}
      <div className="rounded-3xl border border-indigo-900/40 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 px-6 py-8 text-white shadow-xl sm:px-10 lg:flex lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-200">
            <Sparkles className="h-3 w-3" />
            Smart Buyer Tools
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Plan Your Purchase with Smart Calculators
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Calculate monthly Home Loan EMI, check your loan eligibility, or convert Gujarat land units (Vigha, Vaar, Sq. Yards, Sq. Feet, Acre) instantly.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-0">
          <Link
            href="/calculators"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-md transition hover:bg-indigo-500 sm:text-sm"
          >
            <Calculator className="h-4 w-4" />
            <span>Open Calculators</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/agent/properties/new"
            className="inline-flex items-center rounded-xl border border-slate-600 bg-slate-800/70 px-5 py-3 text-xs font-bold text-white transition hover:bg-slate-700 sm:text-sm"
          >
            Post Property FREE
          </Link>
        </div>
      </div>
    </section>
  );
}
