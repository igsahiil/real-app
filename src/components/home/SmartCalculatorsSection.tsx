'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Calculator, ArrowRight, Sparkles, ArrowLeftRight } from 'lucide-react';

type AreaUnitKey = 'vigha' | 'sq_yard' | 'sq_feet' | 'acre' | 'guntha';

const AREA_UNITS_CONFIG: Record<
  AreaUnitKey,
  { label: string; shortLabel: string; sqFtFactor: number }
> = {
  vigha: {
    label: 'Vigha (Gujarat Standard)',
    shortLabel: 'Vigha (Gujarat)',
    sqFtFactor: 17424, // 16 Guntha
  },
  sq_yard: {
    label: 'Sq. Yard (Vaar)',
    shortLabel: 'Sq. Yard (Vaar)',
    sqFtFactor: 9,
  },
  sq_feet: {
    label: 'Sq. Feet',
    shortLabel: 'Sq. Feet',
    sqFtFactor: 1,
  },
  acre: {
    label: 'Acre',
    shortLabel: 'Acre',
    sqFtFactor: 43560,
  },
  guntha: {
    label: 'Guntha',
    shortLabel: 'Guntha',
    sqFtFactor: 1089,
  },
};

function formatNumber(val: number, maxDecimals = 3): string {
  if (!Number.isFinite(val) || val === 0) return '0';
  if (val >= 100) {
    return val.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
  return val.toLocaleString('en-IN', { maximumFractionDigits: maxDecimals });
}

function formatINR(val: number): string {
  if (!Number.isFinite(val)) return '₹0';
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

export function SmartCalculatorsSection() {
  // Home Loan EMI State
  const [loanAmount, setLoanAmount] = useState<number>(500000);
  const [interestRate, setInterestRate] = useState<number>(7.7);
  const [tenureYears, setTenureYears] = useState<number>(20);

  // Land & Area Converter State
  const [inputValue, setInputValue] = useState<string>('1');
  const [selectedUnit, setSelectedUnit] = useState<AreaUnitKey>('guntha');

  const { monthlyEmi, totalInterest } = useMemo(() => {
    const P = loanAmount;
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;
    if (P <= 0 || n <= 0) return { monthlyEmi: 0, totalInterest: 0 };
    if (r === 0) {
      return { monthlyEmi: P / n, totalInterest: 0 };
    }
    const factor = Math.pow(1 + r, n);
    const emi = (P * r * factor) / (factor - 1);
    const totalPayable = emi * n;
    return {
      monthlyEmi: emi,
      totalInterest: Math.max(0, totalPayable - P),
    };
  }, [loanAmount, interestRate, tenureYears]);

  const convertedValues = useMemo(() => {
    const numeric = parseFloat(inputValue);
    const baseSqFt =
      Number.isFinite(numeric) && numeric >= 0
        ? numeric * AREA_UNITS_CONFIG[selectedUnit].sqFtFactor
        : 0;

    return {
      sq_feet: baseSqFt / AREA_UNITS_CONFIG.sq_feet.sqFtFactor,
      sq_yard: baseSqFt / AREA_UNITS_CONFIG.sq_yard.sqFtFactor,
      acre: baseSqFt / AREA_UNITS_CONFIG.acre.sqFtFactor,
      guntha: baseSqFt / AREA_UNITS_CONFIG.guntha.sqFtFactor,
      vigha: baseSqFt / AREA_UNITS_CONFIG.vigha.sqFtFactor,
    };
  }, [inputValue, selectedUnit]);

  return (
    <section className="container mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
      {/* Smart Buyer Tools Banner */}
      <div className="rounded-3xl border border-emerald-900/40 bg-gradient-to-r from-[#064e3b] via-[#062c2b] to-[#0b1320] px-6 py-8 text-white shadow-xl sm:px-10 lg:flex lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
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
          <a
            href="#calculators"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-bold text-slate-950 shadow-md transition hover:bg-emerald-400 sm:text-sm"
          >
            <Calculator className="h-4 w-4" />
            <span>Open Calculators</span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            href="/agent/properties/new"
            className="inline-flex items-center rounded-xl border border-slate-600 bg-slate-800/70 px-5 py-3 text-xs font-bold text-white transition hover:bg-slate-700 sm:text-sm"
          >
            Post Property FREE
          </Link>
        </div>
      </div>

      {/* Interactive Calculators Grid */}
      <div id="calculators" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Home Loan EMI Calculator */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Home Loan EMI Calculator
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Estimate your monthly installment for properties in Gujarat
            </p>
          </div>

          <div className="mt-6 space-y-5">
            {/* Loan Amount */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Loan Amount</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {formatINR(loanAmount)}
                </span>
              </div>
              <input
                type="range"
                min={100000}
                max={50000000}
                step={50000}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-500 dark:bg-slate-700"
              />
            </div>

            {/* Interest Rate */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Interest Rate (% p.a.)</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {interestRate.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={15}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-500 dark:bg-slate-700"
              />
            </div>

            {/* Tenure */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Tenure (Years)</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {tenureYears} Years
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-500 dark:bg-slate-700"
              />
            </div>
          </div>

          {/* EMI Output Box */}
          <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-[#0d1624] p-5 text-white">
            <div>
              <span className="block text-[11px] font-medium text-slate-400">Monthly EMI</span>
              <span className="mt-1 block text-2xl font-extrabold tabular-nums text-emerald-400">
                {formatINR(monthlyEmi)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-slate-400">
                Total Interest Payable
              </span>
              <span className="mt-1 block text-xl font-bold tabular-nums text-white">
                {formatINR(totalInterest)}
              </span>
            </div>
          </div>
        </div>

        {/* Gujarat Land & Area Converter */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Gujarat Land &amp; Area Converter
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Convert between Sq. Feet, Sq. Yard (Vaar), Gujarat Vigha, Guntha &amp; Acre
              </p>
            </div>
            <ArrowLeftRight className="h-5 w-5 shrink-0 text-emerald-500" />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Enter Value
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="1"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Select Unit
              </label>
              <select
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(e.target.value as AreaUnitKey)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:[color-scheme:dark]"
              >
                {(Object.keys(AREA_UNITS_CONFIG) as AreaUnitKey[]).map((key) => (
                  <option key={key} value={key}>
                    {AREA_UNITS_CONFIG[key].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Conversion Result Cards */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <span className="block text-[11px] font-medium text-slate-500">Sq. Feet</span>
              <span className="mt-1 block text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatNumber(convertedValues.sq_feet)}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <span className="block text-[11px] font-medium text-slate-500">Sq. Yard (Vaar)</span>
              <span className="mt-1 block text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatNumber(convertedValues.sq_yard)}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <span className="block text-[11px] font-medium text-slate-500">Acre</span>
              <span className="mt-1 block text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatNumber(convertedValues.acre)}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <span className="block text-[11px] font-medium text-slate-500">Guntha</span>
              <span className="mt-1 block text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatNumber(convertedValues.guntha)}
              </span>
            </div>

            <div className="col-span-2 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3.5 sm:col-span-2 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <span className="block text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                Vigha (Gujarat Standard · 16 Guntha)
              </span>
              <span className="mt-1 block text-base font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                {formatNumber(convertedValues.vigha)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
