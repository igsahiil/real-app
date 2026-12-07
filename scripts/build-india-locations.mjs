import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { State, City } = require('country-state-city');

const STATE_ALIASES = new Map([
  ['orissa', 'Odisha'],
  ['uttaranchal', 'Uttarakhand'],
  ['pondicherry', 'Puducherry'],
  ['nct of delhi', 'Delhi'],
  ['delhi (nct)', 'Delhi'],
  ['andaman and nicobar', 'Andaman and Nicobar Islands'],
  ['andaman & nicobar islands', 'Andaman and Nicobar Islands'],
  ['dadra and nagar haveli', 'Dadra and Nagar Haveli and Daman and Diu'],
  ['daman and diu', 'Dadra and Nagar Haveli and Daman and Diu'],
  ['dadra and nagar haveli and daman and diu', 'Dadra and Nagar Haveli and Daman and Diu'],
  ['jammu & kashmir', 'Jammu and Kashmir'],
  ['jammu and kashmir', 'Jammu and Kashmir'],
]);

function normalizeStateName(raw) {
  const cleaned = String(raw || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  const alias = STATE_ALIASES.get(cleaned.toLowerCase());
  return alias || cleaned;
}

function addToSetMap(map, key, val) {
  if (!key || !val) return;
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(val.trim());
}

async function main() {
  console.log('Fetching states-and-districts.json...');
  const r1 = await fetch(
    'https://raw.githubusercontent.com/sab99r/Indian-States-And-Districts/master/states-and-districts.json'
  );
  const d1 = await r1.json();

  console.log('Fetching india_taluk.geojson...');
  const r2 = await fetch(
    'https://raw.githubusercontent.com/geohacker/india/master/taluk/india_taluk.geojson'
  );
  const d2 = await r2.json();

  // state -> Map<district, Set<taluka>>
  const stateMap = new Map();
  // state -> Set<city>
  const cityMap = new Map();

  const ensureState = (rawState) => {
    const st = normalizeStateName(rawState);
    if (!st) return null;
    if (!stateMap.has(st)) stateMap.set(st, new Map());
    if (!cityMap.has(st)) cityMap.set(st, new Set());
    return st;
  };

  const ensureDistrict = (stateName, rawDist) => {
    const dist = String(rawDist || '').trim().replace(/\s+District$/i, '');
    if (!dist) return null;
    const distMap = stateMap.get(stateName);
    if (!distMap.has(dist)) distMap.set(dist, new Set());
    return dist;
  };

  // 1. Seed all 36 official states + cities from country-state-city
  for (const s of State.getStatesOfCountry('IN')) {
    const st = ensureState(s.name);
    if (!st) continue;
    for (const c of City.getCitiesOfState('IN', s.isoCode)) {
      addToSetMap(cityMap, st, c.name);
    }
  }

  // 2. Add official Districts from states-and-districts.json
  for (const entry of d1.states || []) {
    const st = ensureState(entry.state);
    if (!st) continue;
    for (const dist of entry.districts || []) {
      ensureDistrict(st, dist);
    }
  }

  // 3. Add Talukas from india_taluk.geojson
  for (const feat of d2.features || []) {
    const p = feat?.properties;
    if (!p) continue;
    const st = ensureState(p.NAME_1);
    if (!st) continue;
    const dist = ensureDistrict(st, p.NAME_2);
    if (!dist) continue;
    const taluk = String(p.NAME_3 || '').trim();
    if (taluk && taluk.toLowerCase() !== 'n.a.' && taluk.toLowerCase() !== 'na') {
      stateMap.get(st).get(dist).add(taluk);
    }
  }

  // Build sorted output object
  const statesOut = {};
  const sortedStates = Array.from(stateMap.keys()).sort((a, b) => a.localeCompare(b));
  let totalDistricts = 0;
  let totalTalukas = 0;
  let totalCities = 0;

  for (const st of sortedStates) {
    const distMap = stateMap.get(st);
    const districtsOut = {};
    const sortedDistricts = Array.from(distMap.keys()).sort((a, b) => a.localeCompare(b));
    for (const d of sortedDistricts) {
      const talukas = Array.from(distMap.get(d)).sort((a, b) => a.localeCompare(b));
      districtsOut[d] = talukas;
      totalDistricts++;
      totalTalukas += talukas.length;
    }
    const cities = Array.from(cityMap.get(st) || []).sort((a, b) => a.localeCompare(b));
    totalCities += cities.length;
    statesOut[st] = {
      districts: districtsOut,
      cities,
    };
  }

  const outPath = path.resolve(process.cwd(), 'src/data/india-admin-hierarchy.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({ states: statesOut }));

  const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(
    `Generated ${outPath} (${sizeKb} KB): ${sortedStates.length} states, ${totalDistricts} districts, ${totalTalukas} talukas, ${totalCities} cities.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
