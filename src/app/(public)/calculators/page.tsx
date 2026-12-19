'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Calculator, ArrowLeftRight, ArrowLeft, PlusCircle } from 'lucide-react';

type AreaUnitKey =
  | 'vigha'
  | 'guntha'
  | 'acre'
  | 'hectare'
  | 'sq_meter'
  | 'sq_yard'
  | 'sq_feet';

const AREA_UNITS_CONFIG: Record<
  AreaUnitKey,
  { label: string; shortLabel: string; sqYardFactor: number }
> = {
  vigha: { label: 'Vigha (Bigha)', shortLabel: 'Vigha (Bigha)', sqYardFactor: 2844 },
  guntha: { label: 'Guntha', shortLabel: 'Guntha', sqYardFactor: 121 },
  acre: { label: 'Acre', shortLabel: 'Acre', sqYardFactor: 4840 },
  hectare: { label: 'Hectare', shortLabel: 'Hectare', sqYardFactor: 11960 },
  sq_meter: { label: 'Square Meter', shortLabel: 'Sq. Meter', sqYardFactor: 1.196 },
  sq_yard: { label: 'Square Yard', shortLabel: 'Sq. Yard', sqYardFactor: 1 },
  sq_feet: { label: 'Square Feet', shortLabel: 'Sq. Feet', sqYardFactor: 1 / 9 },
};

// Exact user-defined conversion ratios for Land Measurement Units
const DIRECT_RATIOS: Partial<Record<AreaUnitKey, Partial<Record<AreaUnitKey, number>>>> = {
  vigha: { guntha: 23.78, sq_meter: 2378, sq_yard: 2844 },
  guntha: { sq_yard: 121 },
  acre: { guntha: 40, vigha: 1.702, sq_yard: 4840 },
  sq_meter: { sq_yard: 1.196 },
  sq_yard: { sq_feet: 9 },
  hectare: { acre: 2.47, sq_meter: 10000, vigha: 4.21 },
};

const LAND_MEASUREMENT_REFERENCE = [
  '1 Vigha (Bigha) = 23.78 Guntha',
  '1 Vigha = 2,378 Square Meters',
  '1 Vigha = 2,844 Square Yards',
  '1 Guntha = 121 Square Yards',
  '1 Acre = 40 Guntha',
  '1 Acre = 1.702 Vigha',
  '1 Acre = 4,840 Square Yards',
  '1 Square Meter = 1.196 Square Yards',
  '1 Square Yard = 9 Square Feet',
  '1 Hectare = 2.47 Acres',
  '1 Hectare = 10,000 Square Meters',
  '1 Hectare = 4.21 Vigha',
];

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
  const [selectedUnit, setSelectedUnit] = useState<AreaUnitKey>('vigha');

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
    const val = Number.isFinite(numeric) && numeric >= 0 ? numeric : 0;
    const baseSqYards = val * AREA_UNITS_CONFIG[selectedUnit].sqYardFactor;

    const calc = (target: AreaUnitKey): number => {
      if (target === selectedUnit) return val;
      const direct = DIRECT_RATIOS[selectedUnit]?.[target];
      if (direct !== undefined) return val * direct;
      return baseSqYards / AREA_UNITS_CONFIG[target].sqYardFactor;
    };

    return {
      vigha: calc('vigha'),
      guntha: calc('guntha'),
      acre: calc('acre'),
      hectare: calc('hectare'),
      sq_meter: calc('sq_meter'),
      sq_yard: calc('sq_yard'),
      sq_feet: calc('sq_feet'),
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

        {/* Land Measurement Units Converter */}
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
                Land Measurement Units
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Convert between Vigha (Bigha), Guntha, Acre, Hectare, Sq. Meter, Sq. Yard &amp; Sq. Feet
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
            {(Object.keys(AREA_UNITS_CONFIG) as AreaUnitKey[]).map((key) => (
              <div
                key={key}
                className={`rounded-2xl border p-3.5 ${
                  key === 'vigha'
                    ? 'border-indigo-100 bg-indigo-50/70 dark:border-indigo-900/50 dark:bg-indigo-950/30'
                    : 'border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60'
                }`}
              >
                <span
                  className={`block text-[11px] font-medium ${
                    key === 'vigha'
                      ? 'text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-500'
                  }`}
                >
                  {AREA_UNITS_CONFIG[key].shortLabel}
                </span>
                <span
                  className={`mt-1 block text-base font-extrabold tabular-nums ${
                    key === 'vigha'
                      ? 'text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {formatNumber(convertedValues[key])}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Land Measurement Units
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5 text-[11px] text-slate-600 sm:grid-cols-2 dark:text-slate-400">
              {LAND_MEASUREMENT_REFERENCE.map((item, idx) => (
                <div key={item}>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {idx + 1}.
                  </span>{' '}
                  {item}
                </div>
              ))}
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
