'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { INDIA_LOCATIONS, ALL_INDIAN_STATES } from '@/constants/india-locations';
import { lookupPincode } from '@/lib/geo';
import { Loader2, CheckCircle2 } from 'lucide-react';

export interface LocationFieldsValue {
  state: string;
  district: string;
  taluka: string;
  village: string;
  city: string;
  locality: string;
  pincode: string;
  society?: string;
  address?: string;
}

interface LocationHierarchyFieldsProps {
  location: LocationFieldsValue;
  onChange: (updater: (prev: LocationFieldsValue) => LocationFieldsValue) => void;
}

const OTHER_OPTION = '__OTHER__';

export function LocationHierarchyFields({ location, onChange }: LocationHierarchyFieldsProps) {
  const [pinLoading, setPinLoading] = useState(false);
  const [pinVillages, setPinVillages] = useState<string[]>([]);
  const [pinMessage, setPinMessage] = useState<string | null>(null);
  const [customMode, setCustomMode] = useState<{
    district?: boolean;
    taluka?: boolean;
    city?: boolean;
    locality?: boolean;
  }>({});

  // Trigger India Post Pincode API lookup when a 6-digit pincode is entered
  useEffect(() => {
    const pin = (location.pincode || '').trim();
    if (!/^\d{6}$/.test(pin)) {
      setPinVillages([]);
      setPinMessage(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setPinLoading(true);
      setPinMessage(null);
      const result = await lookupPincode(pin, controller.signal);
      if (controller.signal.aborted) return;

      setPinLoading(false);
      if (result) {
        setPinVillages(result.villages);
        setPinMessage(`India Post: ${result.villages.length} area(s) loaded for ${pin}`);
        setCustomMode({});
        onChange((prev) => ({
          ...prev,
          state: result.state || prev.state,
          district: result.district || prev.district,
          taluka: result.taluka || prev.taluka,
          city: result.city || prev.city,
          locality:
            result.villages.includes(prev.locality)
              ? prev.locality
              : result.villages[0] || prev.locality,
          village:
            result.villages.includes(prev.village)
              ? prev.village
              : result.villages[0] || prev.village,
        }));
      } else {
        setPinVillages([]);
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pincode]);

  const stateOptions = useMemo(() => {
    const set = new Set(ALL_INDIAN_STATES);
    if (location.state) set.add(location.state);
    return Array.from(set);
  }, [location.state]);

  const districtsForState = useMemo(() => {
    return INDIA_LOCATIONS[location.state] || [];
  }, [location.state]);

  const districtOptions = useMemo(() => {
    const names = districtsForState.map((d) => d.name);
    if (location.district && !names.includes(location.district)) {
      names.unshift(location.district);
    }
    return names;
  }, [districtsForState, location.district]);

  const activeDistrictObj = useMemo(() => {
    return districtsForState.find(
      (d) => d.name.toLowerCase() === (location.district || '').toLowerCase()
    );
  }, [districtsForState, location.district]);

  const talukaOptions = useMemo(() => {
    const list = activeDistrictObj ? [...activeDistrictObj.talukas] : [];
    if (location.taluka && !list.includes(location.taluka)) {
      list.unshift(location.taluka);
    }
    return list;
  }, [activeDistrictObj, location.taluka]);

  const cityOptions = useMemo(() => {
    const list = activeDistrictObj ? [...activeDistrictObj.cities] : [];
    if (location.city && !list.includes(location.city)) {
      list.unshift(location.city);
    }
    return list;
  }, [activeDistrictObj, location.city]);

  const localityOptions = useMemo(() => {
    const merged = new Set<string>();
    pinVillages.forEach((v) => merged.add(v));
    if (activeDistrictObj?.localitiesByCity?.[location.city]) {
      activeDistrictObj.localitiesByCity[location.city].forEach((l) => merged.add(l));
    }
    if (activeDistrictObj) {
      activeDistrictObj.talukas.forEach((t) => merged.add(t));
    }
    if (location.locality) merged.add(location.locality);
    return Array.from(merged);
  }, [pinVillages, activeDistrictObj, location.city, location.locality]);

  const selectClass =
    'mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:[color-scheme:dark]';

  const inputClass =
    'mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white';

  return (
    <div className="space-y-4">
      {/* Pin Code First (Auto-fills State, District, Taluka, City & Village via India Post) */}
      <div className="rounded-2xl bg-indigo-50/70 p-4 dark:bg-indigo-500/10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="sm:w-56">
            <label className="block text-xs font-semibold text-indigo-950 dark:text-indigo-200">
              Pin Code *
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={location.pincode}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^\d]/g, '').slice(0, 6);
                  onChange((prev) => ({ ...prev, pincode: val }));
                }}
                placeholder="e.g. 380015"
                className="mt-1 w-full min-h-[44px] rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-sm font-semibold tracking-wider text-slate-900 outline-none focus:border-indigo-500 dark:border-indigo-500/30 dark:bg-slate-900 dark:text-white"
              />
              {pinLoading && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-indigo-500" />
              )}
            </div>
          </div>
          <div className="flex-1 text-xs text-slate-600 dark:text-slate-300 sm:pb-2.5">
            {pinMessage && !pinLoading ? (
              <p className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{pinMessage}</span>
              </p>
            ) : (
              <p className="text-slate-500 dark:text-slate-400">
                Enter 6-digit PIN to auto-fill State, District, Taluka, City &amp; Village via India Post.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Row 1: State, District, Taluka */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* State */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            State *
          </label>
          <select
            value={location.state}
            onChange={(e) => {
              const nextState = e.target.value;
              const nextDistricts = INDIA_LOCATIONS[nextState] || [];
              const firstDist = nextDistricts[0];
              const firstCity = firstDist?.cities?.[0] || '';
              const firstLoc =
                (firstCity && firstDist?.localitiesByCity?.[firstCity]?.[0]) ||
                firstDist?.talukas?.[0] ||
                '';

              setCustomMode({});
              onChange((prev) => ({
                ...prev,
                state: nextState,
                district: firstDist?.name || '',
                taluka: firstDist?.talukas?.[0] || '',
                city: firstCity,
                locality: firstLoc,
                village: firstLoc,
              }));
            }}
            className={selectClass}
          >
            <option value="">Select State</option>
            {stateOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* District */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            District *
          </label>
          {customMode.district || districtOptions.length === 0 ? (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={location.district}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({ ...prev, district: val }));
                }}
                placeholder="Enter District"
                className={inputClass}
              />
              {districtOptions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomMode((m) => ({ ...m, district: false }))}
                  className="mt-1 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                >
                  List
                </button>
              )}
            </div>
          ) : (
            <select
              value={location.district}
              onChange={(e) => {
                const val = e.target.value;
                if (val === OTHER_OPTION) {
                  setCustomMode((m) => ({ ...m, district: true }));
                  return;
                }
                const distObj = districtsForState.find((d) => d.name === val);
                const nextCity = distObj?.cities?.[0] || val;
                const nextLoc =
                  (nextCity && distObj?.localitiesByCity?.[nextCity]?.[0]) ||
                  distObj?.talukas?.[0] ||
                  '';

                onChange((prev) => ({
                  ...prev,
                  district: val,
                  taluka: distObj?.talukas?.[0] || '',
                  city: nextCity,
                  locality: nextLoc,
                  village: nextLoc,
                }));
              }}
              className={selectClass}
            >
              <option value="">Select District</option>
              {districtOptions.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
              <option value={OTHER_OPTION}>Other (Enter manually)</option>
            </select>
          )}
        </div>

        {/* Taluka */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Taluka *
          </label>
          {customMode.taluka || talukaOptions.length === 0 ? (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={location.taluka}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({ ...prev, taluka: val }));
                }}
                placeholder="Enter Taluka"
                className={inputClass}
              />
              {talukaOptions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomMode((m) => ({ ...m, taluka: false }))}
                  className="mt-1 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                >
                  List
                </button>
              )}
            </div>
          ) : (
            <select
              value={location.taluka}
              onChange={(e) => {
                const val = e.target.value;
                if (val === OTHER_OPTION) {
                  setCustomMode((m) => ({ ...m, taluka: true }));
                  return;
                }
                onChange((prev) => ({ ...prev, taluka: val }));
              }}
              className={selectClass}
            >
              <option value="">Select Taluka</option>
              {talukaOptions.map((tal) => (
                <option key={tal} value={tal}>
                  {tal}
                </option>
              ))}
              <option value={OTHER_OPTION}>Other (Enter manually)</option>
            </select>
          )}
        </div>
      </div>

      {/* Row 2: City, Village / Locality */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* City */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            City *
          </label>
          {customMode.city || cityOptions.length === 0 ? (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={location.city}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({ ...prev, city: val }));
                }}
                placeholder="Enter City"
                className={inputClass}
              />
              {cityOptions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomMode((m) => ({ ...m, city: false }))}
                  className="mt-1 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                >
                  List
                </button>
              )}
            </div>
          ) : (
            <select
              value={location.city}
              onChange={(e) => {
                const val = e.target.value;
                if (val === OTHER_OPTION) {
                  setCustomMode((m) => ({ ...m, city: true }));
                  return;
                }
                const nextLocalities = activeDistrictObj?.localitiesByCity?.[val];
                onChange((prev) => ({
                  ...prev,
                  city: val,
                  locality: nextLocalities?.[0] || prev.locality,
                  village: nextLocalities?.[0] || prev.village,
                }));
              }}
              className={selectClass}
            >
              <option value="">Select City</option>
              {cityOptions.map((ct) => (
                <option key={ct} value={ct}>
                  {ct}
                </option>
              ))}
              <option value={OTHER_OPTION}>Other (Enter manually)</option>
            </select>
          )}
        </div>

        {/* Village / Locality */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Village / Locality *
          </label>
          {customMode.locality || localityOptions.length === 0 ? (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={location.locality}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({ ...prev, locality: val, village: val }));
                }}
                placeholder="Enter Village or Locality"
                className={inputClass}
              />
              {localityOptions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomMode((m) => ({ ...m, locality: false }))}
                  className="mt-1 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                >
                  List
                </button>
              )}
            </div>
          ) : (
            <select
              value={location.locality}
              onChange={(e) => {
                const val = e.target.value;
                if (val === OTHER_OPTION) {
                  setCustomMode((m) => ({ ...m, locality: true }));
                  return;
                }
                onChange((prev) => ({ ...prev, locality: val, village: val }));
              }}
              className={selectClass}
            >
              <option value="">Select Village / Locality</option>
              {localityOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
              <option value={OTHER_OPTION}>Other (Enter manually)</option>
            </select>
          )}
        </div>
      </div>
    </div>
  );
}
