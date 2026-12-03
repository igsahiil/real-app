import React from 'react';
import { Property } from '@/types';
import { Landmark } from 'lucide-react';

export function GovernmentRecordsCard({ property }: { property: Property }) {
  const d = (property.details || {}) as Record<string, unknown>;
  const loc = property.location;

  const rows = [
    { label: 'Condition (Old / New)', value: d.propertyCondition },
    { label: 'Land Sarat (Tenure)', value: d.landSarat },
    { label: 'Property Title', value: d.propertyTitleStatus },
    { label: 'Survey No.', value: d.surveyNo },
    { label: 'TP / FP Details', value: d.tpFpDetails },
    { label: 'Road Details', value: d.roadDetails },
    { label: 'Facing', value: d.facing },
    { label: 'Soil Type', value: d.soilType },
    {
      label: 'Total Area',
      value: d.totalArea ? `${d.totalArea} ${d.areaUnit || 'Sq. Ft.'}` : undefined,
    },
    { label: 'District', value: loc?.district },
    { label: 'Taluka', value: loc?.taluka },
    { label: 'Village / Locality', value: loc?.village || loc?.locality },
  ].filter((item) => Boolean(item.value));

  if (rows.length === 0) return null;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
        <Landmark className="h-5 w-5 text-indigo-600" />
        Government, Cadastral &amp; Land Records
      </h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60"
          >
            <div className="text-[11px] font-medium text-slate-400">{row.label}</div>
            <div className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">
              {String(row.value)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
