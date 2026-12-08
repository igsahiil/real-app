'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import indiaHierarchyData from '@/data/india-admin-hierarchy.json';
import { INDIA_LOCATIONS } from '@/constants/india-locations';
import {
  lookupGovPincode,
  fetchGovVillages,
  fetchDbDistricts,
  fetchDbTalukas,
  fetchDbVillages,
  type GovVillageItem,
  type DbVillageItem,
} from '@/lib/geo';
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

function findCaseInsensitiveKey<T>(
  record: Record<string, T> | undefined,
  target: string
): string | undefined {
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

  const [govVillages, setGovVillages] = useState<GovVillageItem[]>([]);
  const [dbDistricts, setDbDistricts] = useState<string[]>([]);
  const [dbTalukas, setDbTalukas] = useState<string[]>([]);
  const [dbVillages, setDbVillages] = useState<DbVillageItem[]>([]);

  // Trigger Official Govt (data.gov.in) PIN-code lookup ONLY when user edits the Pin Code input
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
      const result = await lookupGovPincode(pin, controller.signal);
      if (controller.signal.aborted) return;

      setPinLoading(false);
      if (result) {
        setPinVillages(result.villages);
        setPinMessage(`Govt Directory: ${result.villages.length} area(s) loaded for ${pin}`);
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

  // Load MongoDB districts when State changes
  useEffect(() => {
    if (!location.state) {
      setDbDistricts([]);
      return;
    }
    const controller = new AbortController();
    fetchDbDistricts(location.state, controller.signal).then((items) => {
      if (!controller.signal.aborted) setDbDistricts(items);
    });
    return () => controller.abort();
  }, [location.state]);

  // Load MongoDB talukas when State + District change
  useEffect(() => {
    if (!location.state || !location.district) {
      setDbTalukas([]);
      return;
    }
    const controller = new AbortController();
    fetchDbTalukas(location.state, location.district, controller.signal).then((items) => {
      if (!controller.signal.aborted) setDbTalukas(items);
    });
    return () => controller.abort();
  }, [location.state, location.district]);

  // Load MongoDB villages (by Taluka) + fallback official villages from data.gov.in
  useEffect(() => {
    if (!location.state || !location.district) {
      setDbVillages([]);
      setGovVillages([]);
      return;
    }

    const controller = new AbortController();
    fetchDbVillages({
      state: location.state,
      district: location.district,
      taluka: location.taluka,
      signal: controller.signal,
    }).then((items) => {
      if (controller.signal.aborted) return;
      setDbVillages(items);
      if (items.length === 0) {
        fetchGovVillages({
          state: location.state,
          district: location.district,
          signal: controller.signal,
        }).then((govItems) => {
          if (!controller.signal.aborted) {
            setGovVillages(govItems);
          }
        });
      } else {
        setGovVillages([]);
      }
    });

    return () => {
      controller.abort();
    };
  }, [location.state, location.district, location.taluka]);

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
    if (!location.state) return [];
    const set = new Set<string>(
      dbDistricts.length > 0 ? dbDistricts : districtsForState.map((d) => d.name)
    );
    if (dbDistricts.length === 0 && jsonStateData) {
      Object.keys(jsonStateData.districts).forEach((d) => set.add(d));
    }
    if (location.district) set.add(location.district);
    return toOptions(Array.from(set).sort((a, b) => a.localeCompare(b)));
  }, [location.state, dbDistricts, districtsForState, jsonStateData, location.district]);

  const activeDistrictObj = useMemo(() => {
    return districtsForState.find(
      (d) => d.name.toLowerCase() === (location.district || '').toLowerCase()
    );
  }, [districtsForState, location.district]);

  const talukaOptions = useMemo<ComboboxOption[]>(() => {
    if (!location.district) return [];
    const set = new Set<string>(
      dbTalukas.length > 0 ? dbTalukas : activeDistrictObj ? activeDistrictObj.talukas : []
    );
    if (dbTalukas.length === 0 && jsonStateData) {
      const distKey = findCaseInsensitiveKey(jsonStateData.districts, location.district);
      if (distKey) {
        jsonStateData.districts[distKey].forEach((t) => set.add(t));
      }
    }
    if (location.taluka) set.add(location.taluka);
    return toOptions(Array.from(set).sort((a, b) => a.localeCompare(b)));
  }, [dbTalukas, activeDistrictObj, jsonStateData, location.district, location.taluka]);

  const cityOptions = useMemo<ComboboxOption[]>(() => {
    if (!location.district && !location.taluka) return [];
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
    if (location.city) set.add(location.city);
    return toOptions(Array.from(set));
  }, [activeDistrictObj, location.district, location.taluka, location.city]);

  const localityOptions = useMemo<ComboboxOption[]>(() => {
    const result: ComboboxOption[] = [];
    const seen = new Set<string>();

    const addOpt = (val: string, subtitle?: string, pincode?: string) => {
      const k = val.trim().toLowerCase();
      if (!k || seen.has(k)) return;
      seen.add(k);
      result.push({
        value: val.trim(),
        label: val.trim(),
        subtitle,
        meta: pincode ? { pincode } : undefined,
      });
    };

    pinVillages.forEach((v) => addOpt(v));
    dbVillages.forEach((v) => addOpt(v.name, v.type));
    if (location.city && activeDistrictObj?.localitiesByCity?.[location.city]) {
      activeDistrictObj.localitiesByCity[location.city].forEach((l) => addOpt(l));
    }
    govVillages.forEach((g) =>
      addOpt(g.name, g.pincode ? `PIN: ${g.pincode}` : undefined, g.pincode)
    );
    if (location.taluka) {
      const cleaned = cleanTalukaCityName(location.taluka);
      if (cleaned) addOpt(cleaned);
    }
    if (location.locality) addOpt(location.locality);

    return result;
  }, [pinVillages, dbVillages, activeDistrictObj, govVillages, location.city, location.taluka, location.locality]);

  const searchGovVillagesAsync = useCallback(
    async (query: string, signal: AbortSignal): Promise<ComboboxOption[]> => {
      if (dbVillages.length > 0) {
        const dbItems = await fetchDbVillages({
          state: location.state,
          district: location.district,
          taluka: location.taluka,
          query,
          signal,
        });
        if (dbItems.length > 0) {
          return dbItems.map((item) => ({
            value: item.name,
            label: item.name,
            subtitle: item.type,
          }));
        }
      }
      const items = await fetchGovVillages({
        state: location.state,
        district: location.district,
        query,
        signal,
      });
      return items.map((item) => ({
        value: item.name,
        label: item.name,
        subtitle: item.pincode ? `PIN: ${item.pincode}` : undefined,
        meta: {
          pincode: item.pincode,
        },
      }));
    },
    [dbVillages.length, location.state, location.district, location.taluka]
  );

  return (
    <div className="space-y-4">
      {/* Pin Code (Auto-fills State, District, Taluka, City & Village via data.gov.in) */}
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
                Enter 6-digit PIN or select State → District → Taluka → City → Village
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
          <SearchableCombobox
            value={location.state}
            options={stateOptions}
            placeholder="Select or search State"
            onChange={(nextState) => {
              onChange((prev) => ({
                ...prev,
                state: nextState,
                district: '',
                taluka: '',
                city: '',
                locality: '',
                village: '',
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
            placeholder={location.state ? 'Select or search District' : 'Select State first'}
            emptyMessage={location.state ? 'No matching district' : 'Please select a State first'}
            onChange={(val) => {
              onChange((prev) => ({
                ...prev,
                district: val,
                taluka: '',
                city: '',
                locality: '',
                village: '',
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
            placeholder={location.district ? 'Select or search Taluka' : 'Select District first'}
            emptyMessage={
              location.district ? 'Type to enter custom Taluka' : 'Please select a District first'
            }
            onChange={(val) => {
              onChange((prev) => ({
                ...prev,
                taluka: val,
                city: '',
                locality: '',
                village: '',
              }));
            }}
          />
        </div>
      </div>

      {/* Row 2: City, Village / Area / Locality */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* City */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            City *
          </label>
          <SearchableCombobox
            value={location.city}
            options={cityOptions}
            placeholder={
              location.taluka || location.district ? 'Select or search City' : 'Select Taluka first'
            }
            emptyMessage={
              location.taluka || location.district
                ? 'Type to enter custom City'
                : 'Please select a Taluka first'
            }
            onChange={(val) => {
              onChange((prev) => ({
                ...prev,
                city: val,
                locality: '',
                village: '',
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
            groupAlphabetically={true}
            maxOptions={500}
            onAsyncSearch={searchGovVillagesAsync}
            placeholder="Select or search Village / Area"
            emptyMessage="Type 2+ letters to search Govt Village Directory"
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
