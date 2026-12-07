'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import indiaHierarchyData from '@/data/india-admin-hierarchy.json';
import { INDIA_LOCATIONS } from '@/constants/india-locations';
import { lookupPincode, searchLocationSuggestions } from '@/lib/geo';
import { SearchableCombobox, ComboboxOption } from '@/components/ui/SearchableCombobox';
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

interface HierarchyJson {
  states: Record<
    string,
    {
      districts: Record<string, string[]>;
      cities: string[];
    }
  >;
}

const HIERARCHY = (indiaHierarchyData as HierarchyJson).states;

function toOptions(items: string[], subtitle?: string): ComboboxOption[] {
  return items.map((item) => ({
    value: item,
    label: item,
    subtitle,
  }));
}

function findCaseInsensitiveKey<T>(record: Record<string, T> | undefined, target: string): string | undefined {
  if (!record || !target) return undefined;
  const lower = target.toLowerCase().trim();
  return Object.keys(record).find((k) => k.toLowerCase().trim() === lower);
}

function cleanTalukaCityName(taluka: string): string {
  return taluka
    .replace(/\s+(City|Taluka|Tehsil|Mandal|Sub-District)$/i, '')
    .trim();
}

export function LocationHierarchyFields({ location, onChange }: LocationHierarchyFieldsProps) {
  const [pinLoading, setPinLoading] = useState(false);
  const [pinVillages, setPinVillages] = useState<string[]>([]);
  const [pinMessage, setPinMessage] = useState<string | null>(null);
  const pinEditedByUserRef = React.useRef(false);

  // Trigger India Post Pincode API lookup ONLY when the user manually edits the 6-digit pincode
  useEffect(() => {
    const pin = (location.pincode || '').trim();
    if (!/^\d{6}$/.test(pin)) {
      setPinVillages([]);
      setPinMessage(null);
      return;
    }
    if (!pinEditedByUserRef.current) {
      return;
    }
    pinEditedByUserRef.current = false;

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

  const jsonStateKey = useMemo(
    () => findCaseInsensitiveKey(HIERARCHY, location.state),
    [location.state]
  );

  const jsonStateData = jsonStateKey ? HIERARCHY[jsonStateKey] : undefined;

  const stateOptions = useMemo<ComboboxOption[]>(() => {
    const set = new Set<string>(Object.keys(HIERARCHY));
    if (location.state) set.add(location.state);
    return toOptions(Array.from(set).sort((a, b) => a.localeCompare(b)));
  }, [location.state]);

  const districtsForState = useMemo(() => {
    const curatedKey = findCaseInsensitiveKey(INDIA_LOCATIONS, location.state);
    return curatedKey ? INDIA_LOCATIONS[curatedKey] : [];
  }, [location.state]);

  const districtOptions = useMemo<ComboboxOption[]>(() => {
    const set = new Set<string>(districtsForState.map((d) => d.name));
    if (jsonStateData) {
      Object.keys(jsonStateData.districts).forEach((d) => set.add(d));
    }
    if (location.district) set.add(location.district);
    return toOptions(Array.from(set).sort((a, b) => a.localeCompare(b)));
  }, [districtsForState, jsonStateData, location.district]);

  const activeDistrictObj = useMemo(() => {
    return districtsForState.find(
      (d) => d.name.toLowerCase() === (location.district || '').toLowerCase()
    );
  }, [districtsForState, location.district]);

  const talukaOptions = useMemo<ComboboxOption[]>(() => {
    const set = new Set<string>(activeDistrictObj ? activeDistrictObj.talukas : []);
    if (jsonStateData) {
      const distKey = findCaseInsensitiveKey(jsonStateData.districts, location.district);
      if (distKey) {
        jsonStateData.districts[distKey].forEach((t) => set.add(t));
      }
    }
    if (location.taluka) set.add(location.taluka);
    return toOptions(Array.from(set).sort((a, b) => a.localeCompare(b)));
  }, [activeDistrictObj, jsonStateData, location.district, location.taluka]);

  const cityOptions = useMemo<ComboboxOption[]>(() => {
    const set = new Set<string>();
    if (location.taluka) {
      const talukaCity = cleanTalukaCityName(location.taluka);
      if (talukaCity) set.add(talukaCity);
    }
    if (activeDistrictObj) {
      activeDistrictObj.cities.forEach((c) => set.add(c));
    } else if (location.district) {
      set.add(location.district);
    }
    // Include taluka headquarters in the selected district as valid towns/cities
    talukaOptions.forEach((t) => {
      const cleaned = cleanTalukaCityName(t.value);
      if (cleaned) set.add(cleaned);
    });
    // Only fall back to all state cities when neither district nor taluka is selected
    if (!location.district && !location.taluka && jsonStateData) {
      jsonStateData.cities.forEach((c) => set.add(c));
    }
    if (location.city) set.add(location.city);
    return toOptions(Array.from(set));
  }, [activeDistrictObj, jsonStateData, talukaOptions, location.district, location.taluka, location.city]);

  const localityOptions = useMemo<ComboboxOption[]>(() => {
    const merged = new Set<string>();
    pinVillages.forEach((v) => merged.add(v));
    if (activeDistrictObj?.localitiesByCity?.[location.city]) {
      activeDistrictObj.localitiesByCity[location.city].forEach((l) => merged.add(l));
    }
    if (activeDistrictObj) {
      activeDistrictObj.talukas.forEach((t) => merged.add(t));
    }
    if (location.locality) merged.add(location.locality);
    return toOptions(Array.from(merged));
  }, [pinVillages, activeDistrictObj, location.city, location.locality]);

  const searchRemoteLocality = useCallback(
    async (query: string, signal: AbortSignal): Promise<ComboboxOption[]> => {
      const items = await searchLocationSuggestions({
        query,
        type: 'locality',
        state: location.state,
        district: location.district,
        taluka: location.taluka,
        city: location.city,
        signal,
      });
      return items.map((item) => ({
        value: item.value,
        label: item.label,
        subtitle: item.subtitle,
        meta: {
          state: item.state,
          district: item.district,
          taluka: item.taluka,
          city: item.city,
          pincode: item.pincode,
        },
      }));
    },
    [location.state, location.district, location.taluka, location.city]
  );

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
                  pinEditedByUserRef.current = true;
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
                Enter 6-digit PIN to auto-fill, or pick State, District, Taluka &amp; Area below
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Row 1: State, District, Taluka (100% instant local JSON) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* State */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            State *
          </label>
          <SearchableCombobox
            value={location.state}
            options={stateOptions}
            placeholder="Select or search State"
            onChange={(nextState) => {
              const nextDistricts = INDIA_LOCATIONS[nextState] || [];
              const firstDist = nextDistricts[0];
              const nextJsonStateKey = findCaseInsensitiveKey(HIERARCHY, nextState);
              const nextJsonDistricts = nextJsonStateKey
                ? Object.keys(HIERARCHY[nextJsonStateKey].districts)
                : [];
              const resolvedDist = firstDist?.name || nextJsonDistricts[0] || '';
              const nextJsonTalukas =
                nextJsonStateKey && resolvedDist
                  ? HIERARCHY[nextJsonStateKey].districts[resolvedDist] || []
                  : [];
              const firstCity = firstDist?.cities?.[0] || '';
              const firstLoc =
                (firstCity && firstDist?.localitiesByCity?.[firstCity]?.[0]) ||
                firstDist?.talukas?.[0] ||
                '';

              onChange((prev) => ({
                ...prev,
                state: nextState,
                district: resolvedDist,
                taluka: firstDist?.talukas?.[0] || nextJsonTalukas[0] || '',
                city: firstCity,
                locality: firstLoc,
                village: firstLoc,
              }));
            }}
          />
        </div>

        {/* District */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            District *
          </label>
          <SearchableCombobox
            value={location.district}
            options={districtOptions}
            placeholder="Select or search District"
            emptyMessage="No matching district"
            onChange={(val) => {
              const distObj = districtsForState.find(
                (d) => d.name.toLowerCase() === val.toLowerCase()
              );
              const jsonDistKey = jsonStateData
                ? findCaseInsensitiveKey(jsonStateData.districts, val)
                : undefined;
              const jsonTalukas = jsonDistKey && jsonStateData ? jsonStateData.districts[jsonDistKey] : [];
              const nextTaluka = distObj?.talukas?.[0] || jsonTalukas[0] || '';
              const nextCity = distObj?.cities?.[0] || '';
              const nextLoc =
                (nextCity && distObj?.localitiesByCity?.[nextCity]?.[0]) ||
                nextTaluka ||
                '';

              onChange((prev) => ({
                ...prev,
                district: val,
                taluka: nextTaluka,
                city: nextCity || cleanTalukaCityName(nextTaluka) || '',
                locality: nextLoc,
                village: nextLoc,
              }));
            }}
          />
        </div>

        {/* Taluka */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Taluka *
          </label>
          <SearchableCombobox
            value={location.taluka}
            options={talukaOptions}
            placeholder="Select or search Taluka"
            emptyMessage="Type to enter custom Taluka"
            onChange={(val) => {
              const cleaned = cleanTalukaCityName(val);
              const matchedCity =
                activeDistrictObj?.cities.find(
                  (c) => c.toLowerCase() === cleaned.toLowerCase()
                ) || cleaned;
              const nextLocalities = activeDistrictObj?.localitiesByCity?.[matchedCity];

              onChange((prev) => ({
                ...prev,
                taluka: val,
                city: matchedCity || prev.city,
                locality: prev.locality || nextLocalities?.[0] || '',
                village: prev.village || nextLocalities?.[0] || '',
              }));
            }}
          />
        </div>
      </div>

      {/* Row 2: City, Village / Locality */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* City */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            City *
          </label>
          <SearchableCombobox
            value={location.city}
            options={cityOptions}
            placeholder="Select or search City"
            emptyMessage="Type to enter custom City"
            onChange={(val) => {
              const nextLocalities = activeDistrictObj?.localitiesByCity?.[val];
              onChange((prev) => ({
                ...prev,
                city: val,
                locality: nextLocalities?.[0] || prev.locality,
                village: nextLocalities?.[0] || prev.village,
              }));
            }}
          />
        </div>

        {/* Village / Area / Locality */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Village / Area / Locality *
          </label>
          <SearchableCombobox
            value={location.locality}
            options={localityOptions}
            onAsyncSearch={searchRemoteLocality}
            placeholder="Search any Area, Village or Locality"
            emptyMessage="Type 2+ letters to search every area & village"
            onChange={(val, opt) => {
              onChange((prev) => ({
                ...prev,
                locality: val,
                village: val,
                pincode: prev.pincode || opt?.meta?.pincode || '',
              }));
            }}
          />
        </div>
      </div>
    </div>
  );
}
