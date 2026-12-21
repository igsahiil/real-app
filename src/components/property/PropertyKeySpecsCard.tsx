import { Bed, Bath, Maximize, ShieldCheck, Check, Building, Compass, Landmark, MapPin } from 'lucide-react';
import { Property } from '@/types';

interface PropertyKeySpecsCardProps {
  property: Property;
}

/**
 * Renders category-specific key property specifications (Residential, Commercial, or Plots & Land).
 */
export function PropertyKeySpecsCard({ property }: PropertyKeySpecsCardProps) {
  const details = (property.details || {}) as Record<string, unknown>;
  const areaValue =
    (details.totalArea as number | undefined) ||
    (details.plotArea as number | undefined) ||
    (details.carpetArea as number | undefined) ||
    (details.superBuiltUpArea as number | undefined);
  const areaUnit = String(details.areaUnit || 'sq ft');

  return (
    <div className="grid grid-cols-2 gap-4 rounded-3xl border border-slate-200 bg-white p-6 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
      {property.category === 'plot_land' ? (
        <>
          {Boolean(areaValue) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Maximize className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Land Area</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {Number(areaValue).toLocaleString()} {areaUnit}
                </div>
              </div>
            </div>
          )}

          {Boolean(details.landSarat) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Tenure / Sarat</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.landSarat)}
                </div>
              </div>
            </div>
          )}

          {Boolean(details.propertyTitleStatus) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Title Status</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.propertyTitleStatus)}
                </div>
              </div>
            </div>
          )}

          {Boolean(details.facing) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Facing</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.facing)}
                </div>
              </div>
            </div>
          )}

          {Boolean(details.roadDetails) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Road Width</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.roadDetails)}
                </div>
              </div>
            </div>
          )}

          {Boolean(details.soilType) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Building className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Soil Type</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.soilType)}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          {property.category === 'residential' && Boolean(details.bedrooms) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Bed className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Bedrooms</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.bedrooms)} BHK
                </div>
              </div>
            </div>
          )}

          {property.category === 'residential' && Boolean(details.bathrooms) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Bath className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Bathrooms</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.bathrooms)}
                </div>
              </div>
            </div>
          )}

          {Boolean(areaValue) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Maximize className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Area</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {Number(areaValue).toLocaleString()} {areaUnit}
                </div>
              </div>
            </div>
          )}

          {Boolean(details.furnishing) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Building className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Furnishing</div>
                <div className="text-sm font-bold capitalize text-slate-900 dark:text-white">
                  {String(details.furnishing)}
                </div>
              </div>
            </div>
          )}

          {Boolean(details.propertyCondition) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Check className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Condition</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.propertyCondition)}
                </div>
              </div>
            </div>
          )}

          {Boolean(details.facing) && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Facing</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {String(details.facing)}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
