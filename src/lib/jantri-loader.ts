import type { DistrictId } from './jantri-constants';

export type AgriRateTuple = [number, number] | null;
export type AgriSurveyEntry = [string, AgriRateTuple[], number | string, string | number];
export type AgriVillage = [string, string, AgriSurveyEntry[]];

export type NaSurveyEntry = [string, (number | null)[], number | string, string | number, number?];
export type NaVillage = [string, string, NaSurveyEntry[], number[]];

export type TownEntry = [string, (number | null)[], string, string, string | number];

export interface DistrictDataset {
  agri: AgriVillage[];
  na: NaVillage[];
  town?: Record<string, TownEntry[]>;
  amc?: Record<string, TownEntry[]>;
}

const datasetCache: Partial<Record<DistrictId, DistrictDataset>> = {};

/**
 * Lazily fetches and decompresses the gzipped Jantri 2011 dataset for a district.
 */
export async function loadDistrictData(district: DistrictId): Promise<DistrictDataset> {
  const cached = datasetCache[district];
  if (cached) return cached;

  const res = await fetch(`/data/jantri/${district}.txt`);
  if (!res.ok) {
    throw new Error(`Failed to load Jantri data for ${district}`);
  }
  const b64 = (await res.text()).trim();
  const binary = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const decompressed = await new Response(
    new Blob([binary]).stream().pipeThrough(new DecompressionStream('gzip'))
  ).json();

  datasetCache[district] = decompressed as DistrictDataset;
  return datasetCache[district]!;
}

export function normalizeSurvey(s: string): string {
  return s.trim().replace(/\.$/, '').toUpperCase();
}

export function matchSurveyNumber(list: string, query: string): '' | 'exact' | 'range' | 'all' {
  const q = normalizeSurvey(query);
  if (!q) return 'all';
  let range = '';
  for (let k of list.split(/[,\s]+/)) {
    k = normalizeSurvey(k).replace(/^-\//, '');
    if (k === q || k.split('+').includes(q)) return 'exact';
    const m = k.match(/^(\d+)TO(\d+)$/);
    if (m && /^\d+$/.test(q) && +q >= +m[1] && +q <= +m[2]) {
      range = 'range';
    }
  }
  return range as '' | 'range';
}

export function getTownColumns(values: (number | null)[]): { indices: number[] | null; sure?: boolean } {
  const n = values.length;
  if (n === 7) return { indices: [0, 1, 2, 3, 4, 5, 6], sure: true };
  if (n === 6) return { indices: (values[5] || 0) > (values[4] || 0) * 0.8 ? [0, 1, 2, 3, 5, 6] : [0, 1, 2, 3, 4, 5] };
  if (n === 5 && (values[3] || 0) > (values[4] || 0) * 2) return { indices: [0, 1, 2, 3, 4] };
  return { indices: null };
}
