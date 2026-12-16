'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Calculator, ArrowLeftRight, ArrowLeft, PlusCircle } from 'lucide-react';

type AreaUnitKey = 'vigha' | 'sq_yard' | 'sq_feet' | 'acre' | 'guntha';

const AREA_UNITS_CONFIG: Record<
  AreaUnitKey,
  { label: string; sqFtFactor: number }
> = {
  vigha: { label: 'Vigha (Gujarat Standard)', sqFtFactor: 17424 },
  sq_yard: { label: 'Sq. Yard (Vaar)', sqFtFactor: 9 },
  sq_feet: { label: 'Sq. Feet', sqFtFactor: 1 },
  acre: { label: 'Acre', sqFtFactor: 43560 },
  guntha: { label: 'Guntha', sqFtFactor: 1089 },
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

function CalculatorsContent() {
  const searchParams = useSearchParams();
  const initialFocus = searchParams.get('tab');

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
    if (r === 0) return { monthlyEmi: P / n, totalInterest: 0 };
    const factor = Math.pow(1 + r, n);
    const emi = (P * r * factor) / (factor - 1);
    return {
      monthlyEmi: emi,
      totalInterest: Math.max(0, emi * n - P),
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
    <div>
      <div className="bg-[#0B192C] px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="container mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <div className="mt-2">
              <span className="inline-block rounded-full bg-[#D4AF37]/20 px-3 py-1 text-xs font-bold text-[#D4AF37]">
                Financial &amp; Land Tools
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Real Estate Calculators &amp; Gujarat Land Converter
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Estimate your monthly Home Loan EMI and convert Gujarat Vigha / Vaar units effortlessly.
            </p>
          </div>

          <Link
            href="/agent/properties/new"
            className="inline-flex items-center gap-2 self-start rounded-xl bg-[#1A7A3A] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 sm:self-auto"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Post Property Free</span>
          </Link>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Home Loan EMI Calculator */}
        <div
          id="emi"
          className={`rounded-3xl border bg-white p-6 shadow-sm dark:bg-slate-900 sm:p-7 ${
            initialFocus === 'emi'
              ? 'border-indigo-500 ring-2 ring-indigo-500/20'
              : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Home Loan EMI Calculator
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Estimate your monthly installment for properties in Gujarat
              </p>
            </div>
            <Calculator className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Loan Amount</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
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
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-slate-700"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Interest Rate (% p.a.)</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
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
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-slate-700"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Tenure (Years)</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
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
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-slate-700"
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-slate-800 bg-[#0B192C] p-5 text-white">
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
              <span className="mt-1 block text-xl font-bold tabular-nums text-[#D4AF37]">
                {formatINR(totalInterest)}
              </span>
            </div>
          </div>
        </div>

        {/* Gujarat Land & Area Converter */}
        <div
          id="converter"
          className={`rounded-3xl border bg-white p-6 shadow-sm dark:bg-slate-900 sm:p-7 ${
            initialFocus === 'converter'
              ? 'border-indigo-500 ring-2 ring-indigo-500/20'
              : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Gujarat Land &amp; Area Converter
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Convert between Sq. Feet, Sq. Yard (Vaar), Gujarat Vigha, Guntha &amp; Acre
              </p>
            </div>
            <ArrowLeftRight className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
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
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Select Unit
              </label>
              <select
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(e.target.value as AreaUnitKey)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:[color-scheme:dark]"
              >
                {(Object.keys(AREA_UNITS_CONFIG) as AreaUnitKey[]).map((key) => (
                  <option key={key} value={key}>
                    {AREA_UNITS_CONFIG[key].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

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

            <div className="col-span-2 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5 dark:border-indigo-900/50 dark:bg-indigo-950/30">
              <span className="block text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                Vigha (Gujarat Standard &middot; 16 Guntha)
              </span>
              <span className="mt-1 block text-base font-extrabold tabular-nums text-indigo-700 dark:text-indigo-300">
                {formatNumber(convertedValues.vigha)}
              </span>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

export default function CalculatorsPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
          Loading calculators...
        </div>
      }
    >
      <CalculatorsContent />
    </Suspense>
  );
}
