import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, '')} Lac`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

const UNIT_SHORT_LABELS: Record<string, string> = {
  'Square Feet': 'Sq Ft',
  'Square Meter': 'Sq M',
  'Square Yard': 'Sq Yd',
};

export function formatRatePerUnit(details?: Record<string, unknown>): string | null {
  if (!details || details.priceMode !== 'per_unit') return null;
  const rate = Number(details.ratePerUnit);
  if (!Number.isFinite(rate) || rate <= 0) return null;
  const rawUnit = String(details.rateUnit || details.areaUnit || 'Square Feet');
  const unit = UNIT_SHORT_LABELS[rawUnit] || rawUnit;
  return `${formatPrice(rate)} / ${unit}`;
}
