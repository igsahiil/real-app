'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  Loader2,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import type { Property } from '@/types';
import {
  AREA_UNITS,
  AreaUnitFactor,
  BillLang,
  BillType,
  COL,
  DISTRICTS,
  DistrictId,
  FOOT,
  LAND_MODES,
  LANG,
  LandMode,
  MULTIPLIERS,
  ROAD,
  TGU,
  numberToEnglishWords,
  numberToGujaratiWords,
} from '@/lib/jantri-constants';
import {
  DistrictDataset,
  getTownColumns,
  loadDistrictData,
  matchSurveyNumber,
  normalizeSurvey,
} from '@/lib/jantri-loader';
import { XlsxCell, XlsxRow, buildJantriXlsxBlob } from '@/lib/jantri-xlsx';

interface RegisterEntry {
  key: string;
  row: XlsxRow;
}

const REGISTER_HEAD: XlsxRow = [
  'DATE',
  'VILLAGE',
  'SRUVE NO',
  'DOC NO',
  'NODH',
  'VIGAT',
  'REMARKS',
  'SALLER',
  'AMOUNT',
];

const inr = (n: number) => n.toLocaleString('en-IN');

function getTodayDateString(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function JantriBillWorkspace() {
  const { user, agentProfile } = useAuth();

  // Active tab & toast
  const [activeTab, setActiveTab] = useState<'search' | 'calc'>('search');
  const [toast, setToast] = useState<string | null>(null);

  // Search & Rates state
  const [district, setDistrict] = useState<DistrictId>('mh');
  const [mode, setMode] = useState<LandMode>('agri');
  const [dataset, setDataset] = useState<DistrictDataset | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [selectedTaluka, setSelectedTaluka] = useState('');
  const [selectedVillageKey, setSelectedVillageKey] = useState('');
  const [surveyQuery, setSurveyQuery] = useState('');
  const [roadFilter, setRoadFilter] = useState('');
  const [limit, setLimit] = useState(50);

  // Accordion states (Left pane of Calculator)
  const [openCalcSection, setOpenCalcSection] = useState(true);
  const [openPropertySection, setOpenPropertySection] = useState(true);
  const [openFirmSection, setOpenFirmSection] = useState(false);

  // Vendor listings for "Pre-fill from My Properties"
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState('');

  // Calculator & Bill form fields
  const [firmName, setFirmName] = useState('');
  const [firmAddr, setFirmAddr] = useState('');
  const [firmMob, setFirmMob] = useState('');
  const [billNo, setBillNo] = useState('');
  const [billDate, setBillDate] = useState(getTodayDateString);
  const [advance, setAdvance] = useState('');

  const [propDistrict, setPropDistrict] = useState('');
  const [propTaluka, setPropTaluka] = useState('');
  const [propVillage, setPropVillage] = useState('');
  const [propSurvey, setPropSurvey] = useState('');
  const [docNo, setDocNo] = useState('');
  const [nondhNo, setNondhNo] = useState('');
  const [vigat, setVigat] = useState('VECHAN');
  const [remarks, setRemarks] = useState('YES');
  const [seller, setSeller] = useState('');
  const [buyer, setBuyer] = useState('');

  const [area, setArea] = useState('');
  const [areaUnit, setAreaUnit] = useState<AreaUnitFactor>('1');
  const [rateInput, setRateInput] = useState('');
  const [multiplier, setMultiplier] = useState('2');
  const [dealPrice, setDealPrice] = useState('');
  const [stampDutyPct, setStampDutyPct] = useState('4.9');
  const [regFeePct, setRegFeePct] = useState('1.2');
  const [profFee, setProfFee] = useState('');
  const [otherCharges, setOtherCharges] = useState('');

  const [billLang, setBillLang] = useState<BillLang>('gu');
  const [billType, setBillType] = useState<BillType>('temp');

  // Excel register state
  const [register, setRegister] = useState<RegisterEntry[]>([]);
  const [excelMsg, setExcelMsg] = useState<string | null>(null);

  // Hydrate firm details from localStorage or logged-in vendor profile
  useEffect(() => {
    try {
      const savedName = localStorage.getItem('x_name');
      const savedAddr = localStorage.getItem('x_addr');
      const savedMob = localStorage.getItem('x_mob');
      const savedReg = localStorage.getItem('register');
      if (savedReg) setRegister(JSON.parse(savedReg));

      setFirmName(savedName || agentProfile?.agencyName || user?.name || '');
      setFirmAddr(savedAddr || agentProfile?.address || '');
      setFirmMob(savedMob || user?.phone || '');
    } catch {
      setFirmName(agentProfile?.agencyName || user?.name || '');
      setFirmAddr(agentProfile?.address || '');
      setFirmMob(user?.phone || '');
    }
  }, [user, agentProfile]);

  // Persist firm details in localStorage when edited
  const handleFirmChange = (key: 'x_name' | 'x_addr' | 'x_mob', val: string) => {
    if (key === 'x_name') setFirmName(val);
    if (key === 'x_addr') setFirmAddr(val);
    if (key === 'x_mob') setFirmMob(val);
    try {
      localStorage.setItem(key, val);
    } catch {
      // ignore storage quota errors
    }
  };

  // Load vendor properties for pre-fill
  useEffect(() => {
    let active = true;
    api
      .get('/api/v1/agent/properties')
      .then((res) => {
        if (active) setMyProperties(res.data?.data || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Load district dataset lazily
  useEffect(() => {
    let active = true;
    setLoadingData(true);
    setDataError(null);
    loadDistrictData(district)
      .then((d) => {
        if (!active) return;
        setDataset(d);
        setLimit(50);
      })
      .catch((err) => {
        if (!active) return;
        setDataError(err instanceof Error ? err.message : 'Failed to load Jantri data');
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });
    return () => {
      active = false;
    };
  }, [district]);

  // Compute talukas
  const talukas = useMemo(() => {
    if (!dataset || mode === 'town') return [];
    const list = mode === 'agri' ? dataset.agri : dataset.na;
    return [...new Set(list.map((x) => x[0]))].sort();
  }, [dataset, mode]);

  useEffect(() => {
    if (mode === 'town') {
      setSelectedTaluka('');
      return;
    }
    if (talukas.length > 0 && !talukas.includes(selectedTaluka)) {
      setSelectedTaluka(talukas[0]);
    }
  }, [talukas, mode, selectedTaluka]);

  // Compute villages / towns
  const villages = useMemo(() => {
    if (!dataset) return [] as { key: string; label: string }[];
    if (mode === 'town') {
      return Object.keys(dataset.town).map((t) => ({ key: t, label: t }));
    }
    const list = mode === 'agri' ? dataset.agri : dataset.na;
    return list
      .map((x, idx) => ({ key: String(idx), label: x[1], taluka: x[0] }))
      .filter((x) => x.taluka === selectedTaluka)
      .map(({ key, label }) => ({ key, label }));
  }, [dataset, mode, selectedTaluka]);

  useEffect(() => {
    if (villages.length === 0) {
      setSelectedVillageKey('');
      return;
    }
    if (!villages.some((v) => v.key === selectedVillageKey)) {
      setSelectedVillageKey(villages[0].key);
    }
    setLimit(50);
  }, [villages, selectedVillageKey]);

  const currentVillageName = useMemo(
    () => villages.find((v) => v.key === selectedVillageKey)?.label || '',
    [villages, selectedVillageKey]
  );

  // Compute matching Jantri entries
  const searchResults = useMemo(() => {
    if (!dataset || !selectedVillageKey) {
      return { rows: [] as { entry: unknown[]; matchType: string }[], totalInVillage: 0, gamtal: [] as number[], emptyNa: false };
    }
    const q = normalizeSurvey(surveyQuery);
    if (mode === 'town') {
      const list = dataset.town[selectedVillageKey] || [];
      const rows = list
        .map((r) => ({
          entry: r,
          matchType: !q ? 'all' : normalizeSurvey(r[0]) === q ? 'exact' : matchSurveyNumber(r[2], surveyQuery),
        }))
        .filter((x) => Boolean(x.matchType));
      return { rows, totalInVillage: list.length, gamtal: [], emptyNa: false };
    }

    const src = mode === 'agri' ? dataset.agri : dataset.na;
    const v = src[Number(selectedVillageKey)];
    if (!v) {
      return { rows: [], totalInVillage: 0, gamtal: [], emptyNa: false };
    }
    const list = v[2];
    const gamtal = mode === 'na' ? ((v as unknown[])[3] as number[]) || [] : [];
    const rows = list
      .map((r) => ({
        entry: r,
        matchType: !q ? 'all' : matchSurveyNumber(r[0], surveyQuery),
      }))
      .filter((x) => Boolean(x.matchType) && (!roadFilter || String(x.entry[2]) === roadFilter));

    return {
      rows,
      totalInVillage: list.length,
      gamtal,
      emptyNa: mode === 'na' && list.length === 0,
    };
  }, [dataset, mode, selectedVillageKey, surveyQuery, roadFilter]);

  const sqMetres = (parseFloat(area) || 0) * parseFloat(areaUnit);

  const applyRateToCalculator = useCallback(
    (rate: number, label: string) => {
      if (!rate) return;
      const distName = DISTRICTS.find((d) => d.id === district)?.name || '';
      setRateInput(String(rate));
      setMultiplier(label.includes('Flat') ? '1.8' : label.includes('Office') ? '1.5' : '2');
      setPropDistrict(distName);
      setPropTaluka(mode === 'town' ? '' : selectedTaluka);
      setPropVillage(currentVillageName);
      if (surveyQuery.trim()) setPropSurvey(surveyQuery.trim());
      setActiveTab('calc');
      setToast(`Applied ₹${inr(rate)}/sq.m (${label}) for ${currentVillageName || distName}`);
      setTimeout(() => setToast(null), 4500);
    },
    [district, mode, selectedTaluka, currentVillageName, surveyQuery]
  );

  // Pre-fill from vendor's My Properties
  const handleSelectProperty = (propId: string) => {
    setSelectedPropertyId(propId);
    const prop = myProperties.find((p) => p._id === propId);
    if (!prop) return;
    const details = (prop.details || {}) as Record<string, unknown>;
    setPropDistrict(prop.location?.city || '');
    setPropVillage(prop.location?.locality || '');
    const sv = details.surveyNumber || details.khataNumber || details.plotNumber || '';
    if (sv) setPropSurvey(String(sv));
    const propArea = details.totalArea || details.plotArea || details.carpetArea || details.superBuiltUpArea;
    if (propArea) setArea(String(propArea));
    if (prop.price) setDealPrice(String(prop.price));
    setToast(`Pre-filled details from "${prop.title}"`);
    setTimeout(() => setToast(null), 3500);
  };

  // Calculations for Bill & Excel
  const calcResult = useMemo(() => {
    const n = (v: string) => Math.max(0, parseFloat(v) || 0);
    const mult = parseFloat(multiplier) || 1;
    const unitFactor = parseFloat(areaUnit) || 1;
    const L = LANG[billLang];
    const isFinal = billType === 'final';

    const effectiveRate = Math.round(n(rateInput) * mult * 100) / 100;
    const jantriValue = Math.round(n(area) * unitFactor * n(rateInput) * mult);
    const dealVal = Math.round(n(dealPrice));
    const baseAmount = Math.max(jantriValue, dealVal);

    const duty = Math.round((baseAmount * n(stampDutyPct)) / 100);
    const reg = Math.round((baseAmount * n(regFeePct)) / 100);
    const vk = Math.round(n(profFee));
    const ot = Math.round(n(otherCharges));
    const adv = Math.round(n(advance));

    const hasBill = baseAmount > 0 || vk > 0 || ot > 0;
    const govItems = [
      { label: `${L.duty} ${n(stampDutyPct)}%`, amount: duty },
      { label: `${L.reg} ${n(regFeePct)}%`, amount: reg },
    ].filter((x) => x.amount > 0);
    const govSum = govItems.reduce((s, x) => s + x.amount, 0);

    const profItems = [
      { label: L.vk, amount: vk },
      { label: L.ot, amount: ot },
    ].filter((x) => x.amount > 0);
    const profSum = profItems.reduce((s, x) => s + x.amount, 0);

    const total = govSum + profSum;
    const balance = Math.abs(total - adv);
    const wordsText = `${L.rupees} ${
      billLang === 'gu' ? numberToGujaratiWords(balance) : numberToEnglishWords(balance)
    } ${L.only}`;

    const formattedDate = billDate ? billDate.split('-').reverse().join('/') : '';
    const unitLabel = L.units[areaUnit];
    const kind = isFinal ? L.final : L.temp;

    const billRows: XlsxRow[] = [
      [firmName.trim() || L.firm],
      [kind],
      [L.addr, firmAddr.trim()],
      [L.mob, firmMob.trim()],
      [L.no, billNo.trim()],
      [L.date, formattedDate],
      [L.to, buyer.trim()],
      [L.seller, seller.trim()],
      [L.ds, propDistrict.trim()],
      [L.tk, propTaluka.trim()],
      [L.vg, propVillage.trim()],
      [L.sn, propSurvey.trim()],
      [L.dn, docNo.trim()],
      [L.nd, nondhNo.trim()],
      [L.area, n(area)],
      [L.unit, unitLabel],
      [L.rate, effectiveRate],
      [L.jantri, jantriValue],
      [L.deal, n(dealPrice) || ''],
      [L.base, baseAmount],
      [],
      [L.sr, L.part, L.amt],
    ];

    let sr = 0;
    if (govItems.length > 0) {
      billRows.push([L.gov]);
      govItems.forEach((item) => billRows.push([++sr, item.label, item.amount]));
      billRows.push(['', L.sub, govSum]);
    }
    if (profItems.length > 0) {
      billRows.push([L.prof]);
      profItems.forEach((item) => billRows.push([++sr, item.label, item.amount]));
      billRows.push(['', L.sub, profSum]);
    }
    billRows.push(['', L.total, total]);
    if (adv > 0) {
      billRows.push(['', L.adv, adv]);
      billRows.push(['', adv > total ? L.refund : L.due, balance]);
    }
    billRows.push([], [L.words, wordsText]);

    return {
      L,
      isFinal,
      hasBill,
      effectiveRate,
      jantriValue,
      dealVal,
      baseAmount,
      govItems,
      govSum,
      profItems,
      profSum,
      total,
      adv,
      balance,
      wordsText,
      formattedDate,
      unitLabel,
      kind,
      billRows,
      areaNum: n(area),
    };
  }, [
    area,
    areaUnit,
    rateInput,
    multiplier,
    dealPrice,
    stampDutyPct,
    regFeePct,
    profFee,
    otherCharges,
    advance,
    billLang,
    billType,
    billDate,
    firmName,
    firmAddr,
    firmMob,
    billNo,
    buyer,
    seller,
    propDistrict,
    propTaluka,
    propVillage,
    propSurvey,
    docNo,
    nondhNo,
  ]);

  const handleDownloadExcel = () => {
    if (!billNo.trim() || !buyer.trim()) {
      setExcelMsg('Enter Bill No. and Buyer Name first (બિલ નં. અને ખરીદનારનું નામ લખો).');
      return;
    }
    const asCell = (t: string): XlsxCell => (/^[1-9]\d{0,14}$/.test(t) ? Number(t) : t);
    const key = `${billNo.trim()}|${billDate.slice(0, 4)}`;
    const entry: RegisterEntry = {
      key,
      row: [
        billDate.split('-').reverse().join('-'),
        propVillage.trim(),
        asCell(propSurvey.trim()),
        asCell(docNo.trim()),
        asCell(nondhNo.trim()),
        vigat.trim(),
        remarks.trim(),
        seller.trim(),
        calcResult.total,
      ],
    };

    const next = [...register];
    const idx = next.findIndex((e) => e.key === key);
    if (idx < 0) next.push(entry);
    else next[idx] = entry;
    setRegister(next);

    let saved = false;
    try {
      localStorage.setItem('register', JSON.stringify(next));
      saved = true;
    } catch {
      saved = false;
    }

    const blob = buildJantriXlsxBlob([REGISTER_HEAD, ...next.map((e) => e.row)], calcResult.billRows);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'final-bill-register.xlsx';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExcelMsg(
      `Excel downloaded with ${next.length} final bill(s).${saved ? '' : ' Browser storage unavailable.'}`
    );
  };

  const handleClearRegister = () => {
    if (!confirm(`Remove all ${register.length} saved bill(s) from the Excel register?`)) return;
    setRegister([]);
    try {
      localStorage.removeItem('register');
    } catch {
      // ignore
    }
    setExcelMsg('Excel register cleared.');
  };

  const inputCls =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800';
  const labelCls = 'mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300';

  return (
    <div className="space-y-5">
      {/* Print-only isolation rules so only the formal Advocate Bill prints */}
      <style>{`
        @media print {
          body { background: #fff !important; }
          header, footer, aside, nav, .no-print { display: none !important; }
          main, .jantri-print-container { padding: 0 !important; margin: 0 !important; max-width: none !important; border: 0 !important; box-shadow: none !important; }
          #jantri-formal-bill {
            border: 0 !important;
            max-width: none !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
          }
          #jantri-formal-bill tr, #jantri-formal-bill .sign-block { break-inside: avoid; }
        }
      `}</style>

      {/* Top Toolbar & Segmented Tabs */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Gujarat Jantri &amp; Advocate Bill
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ASR 2011 lookup (6 districts) · 2023 multiplier calculator · Gujarati &amp; English formal bill
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'search'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search &amp; Rates</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('calc')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'calc'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>Calculator &amp; Bill</span>
          </button>
        </div>
      </div>

      {/* Toast confirmation */}
      {toast && (
        <div className="no-print flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* TAB 1: SEARCH & RATES */}
      {activeTab === 'search' && (
        <div className="no-print space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 border-b border-slate-100 pb-2.5 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
              Search and Lookup (જંત્રી ભાવ શોધો)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={labelCls}>District (જિલ્લો)</label>
                <select
                  className={inputCls}
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as DistrictId)}
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Land type (જમીનનો પ્રકાર)</label>
                <select
                  className={inputCls}
                  value={mode}
                  onChange={(e) => setMode(e.target.value as LandMode)}
                >
                  {LAND_MODES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {mode !== 'town' && (
                <div>
                  <label className={labelCls}>Taluka (તાલુકો)</label>
                  <select
                    className={inputCls}
                    value={selectedTaluka}
                    onChange={(e) => setSelectedTaluka(e.target.value)}
                  >
                    {talukas.map((t) => (
                      <option key={t} value={t}>
                        {TGU[t] ? `${TGU[t]} · ${t}` : t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className={labelCls}>
                  {mode === 'town' ? 'શહેર · Town' : 'ગામ · Village'}
                </label>
                <select
                  className={inputCls}
                  value={selectedVillageKey}
                  onChange={(e) => setSelectedVillageKey(e.target.value)}
                >
                  {villages.map((v) => (
                    <option key={v.key} value={v.key}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Survey number (સર્વે નં.)</label>
                <input
                  className={inputCls}
                  value={surveyQuery}
                  onChange={(e) => {
                    setSurveyQuery(e.target.value);
                    setLimit(50);
                  }}
                  placeholder="e.g. 143 or 12/1"
                />
              </div>

              {mode !== 'town' && (
                <div>
                  <label className={labelCls}>Road category (પ્રકાર)</label>
                  <select
                    className={inputCls}
                    value={roadFilter}
                    onChange={(e) => {
                      setRoadFilter(e.target.value);
                      setLimit(50);
                    }}
                  >
                    <option value="">All categories</option>
                    <option value="0">સામાન્ય (General)</option>
                    <option value="1">District road</option>
                    <option value="2">National / state highway</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {loadingData ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
              <span>Loading Jantri dataset…</span>
            </div>
          ) : dataError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {dataError}
            </div>
          ) : (
            <>
              {/* District / Village notices */}
              {district === 'ah' && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Ahmedabad city (AMC) rates are not included: that file could not be read.
                    {mode === 'na' ? ' Detroj-Rampura taluka is mostly missing from the non-agricultural file.' : ''}
                  </span>
                </div>
              )}

              {/* Gamtal quick cards for NA mode */}
              {mode === 'na' && searchResults.gamtal.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {searchResults.gamtal.map((rateVal, idx) => {
                    const label = [
                      'ગામતળ રહેણાંક · Gamtal residential',
                      'ગામતળ વાણિજય · Gamtal commercial',
                    ][idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => applyRateToCalculator(Number(rateVal), label)}
                        className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-500 hover:ring-2 hover:ring-indigo-500/15 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {label}
                        </div>
                        <div className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                          ₹{inr(Number(rateVal))} / sq. m
                        </div>
                        {sqMetres > 0 && (
                          <div className="mt-1 text-xs text-slate-500">
                            Estimate: ₹{inr(Math.round(sqMetres * Number(rateVal)))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {searchResults.emptyNa && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  The source file lists no survey entries for this village.
                </div>
              )}

              {/* Count summary */}
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400" aria-live="polite">
                {surveyQuery.trim()
                  ? searchResults.rows.length > 0
                    ? `${searchResults.rows.length} matching entry(ies) for ${normalizeSurvey(surveyQuery)}${
                        mode === 'town' && searchResults.rows.length > 1
                          ? '. The same number can appear in different zones: check the zone and survey type.'
                          : ''
                      }`
                    : `${normalizeSurvey(surveyQuery)} is not listed for ${currentVillageName}. Check the number and sub-number.`
                  : `${searchResults.totalInVillage} rate entries in ${currentVillageName}`}
              </p>

              {/* Result Cards */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {searchResults.rows.slice(0, limit).map(({ entry, matchType }, idx) => {
                  const isTown = mode === 'town';
                  const surveyText = String(isTown ? entry[2] : entry[0]);
                  const pageNo = String(entry[isTown ? 4 : 3]);
                  const naFlag = mode === 'na' ? Number(entry[4] || 0) : 0;
                  const townCols = isTown ? getTownColumns(entry[1] as (number | null)[]) : null;

                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                      {naFlag > 0 && (
                        <div
                          className={`mb-2 rounded-lg px-2.5 py-1.5 text-xs ${
                            naFlag === 1
                              ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                              : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                          }`}
                        >
                          {naFlag === 1
                            ? 'One column is blank in the source; column names below are inferred.'
                            : naFlag === 2
                            ? 'Columns cannot be identified for this entry. Figures are in printed order.'
                            : 'No rate is printed for these numbers in the source.'}
                        </div>
                      )}

                      <div className="inline-block rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {isTown ? `Zone ${entry[0]} · ${entry[3]}` : ROAD[Number(entry[2])] || ''}
                      </div>

                      {matchType === 'range' && (
                        <div className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1 text-xs text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                          Matched inside a &ldquo;TO&rdquo; range. Please verify in the original.
                        </div>
                      )}

                      {isTown && townCols && !townCols.indices && (
                        <div className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1 text-xs text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                          Some columns are blank in the source, so these figures cannot be assigned to columns.
                        </div>
                      )}
                      {isTown && townCols && townCols.indices && !townCols.sure && (
                        <div className="mt-2 text-xs text-slate-500">
                          Some columns are blank; column names below are inferred.
                        </div>
                      )}

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {(entry[1] as unknown[]).map((val, colIdx) => {
                          if (val == null) return null;
                          if (isTown) {
                            const numVal = Number(val);
                            const colLabel =
                              townCols?.indices ? COL.town[townCols.indices[colIdx]] : `Figure ${colIdx + 1}`;
                            return (
                              <button
                                key={colIdx}
                                type="button"
                                disabled={!townCols?.indices}
                                onClick={() => townCols?.indices && applyRateToCalculator(numVal, colLabel)}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left transition hover:border-indigo-500 disabled:cursor-default dark:border-slate-700 dark:bg-slate-800/70"
                              >
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">{colLabel}</div>
                                <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                                  ₹{inr(numVal)}
                                </div>
                                {townCols?.indices && sqMetres > 0 && (
                                  <div className="text-[11px] text-slate-500">
                                    Est: ₹{inr(Math.round(sqMetres * numVal))}
                                  </div>
                                )}
                              </button>
                            );
                          }

                          if (mode === 'agri') {
                            const tuple = val as [number, number];
                            const colLabel = COL.agri[colIdx];
                            return (
                              <button
                                key={colIdx}
                                type="button"
                                onClick={() => applyRateToCalculator(tuple[1], colLabel)}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left transition hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800/70"
                              >
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">{colLabel}</div>
                                <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                                  ₹{inr(tuple[0])}/-
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  (₹{inr(tuple[1])}/- per sq. m)
                                </div>
                                {sqMetres > 0 && (
                                  <div className="text-[11px] text-slate-500">
                                    Est: ₹{inr(Math.round(sqMetres * tuple[1]))}
                                  </div>
                                )}
                              </button>
                            );
                          }

                          const naNum = Number(val);
                          const naLabel = naFlag === 2 ? `Figure ${colIdx + 1}` : COL.na[colIdx];
                          return (
                            <button
                              key={colIdx}
                              type="button"
                              disabled={naFlag === 2}
                              onClick={() => naFlag !== 2 && applyRateToCalculator(naNum, naLabel)}
                              className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left transition hover:border-indigo-500 disabled:cursor-default dark:border-slate-700 dark:bg-slate-800/70"
                            >
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">{naLabel}</div>
                              <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                                ₹{inr(naNum)} / sq. m
                              </div>
                              {naFlag !== 2 && sqMetres > 0 && (
                                <div className="text-[11px] text-slate-500">
                                  Est: ₹{inr(Math.round(sqMetres * naNum))}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <details
                        className="mt-3 text-xs text-slate-600 dark:text-slate-400"
                        open={!surveyQuery.trim() && surveyText.length < 200}
                      >
                        <summary className="cursor-pointer font-semibold text-indigo-600 dark:text-indigo-400">
                          સર્વે નંબર · Survey / plot numbers (page {pageNo})
                        </summary>
                        <div className="mt-1.5 max-h-32 overflow-auto break-words rounded-lg bg-slate-50 p-2 text-xs dark:bg-slate-800/60">
                          {surveyText}
                        </div>
                      </details>
                    </div>
                  );
                })}
              </div>

              {searchResults.rows.length > limit && (
                <button
                  type="button"
                  onClick={() => setLimit((l) => l + 50)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Show more ({searchResults.rows.length - limit} remaining)
                </button>
              )}

              <p className="text-xs text-slate-500 dark:text-slate-400">
                {(district === 'gn' || district === 'am' || district === 'an' || district === 'rk') &&
                mode === 'town'
                  ? 'Rs. per sq. m. Columns follow the positions in the PDF table; blank columns are not shown.'
                  : FOOT[mode]}
              </p>
            </>
          )}
        </div>
      )}

      {/* TAB 2: CALCULATOR & LIVE SPLIT-VIEW BILL */}
      {activeTab === 'calc' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* LEFT PANE: Collapsible Form Sections */}
          <div className="no-print space-y-4">
            {/* Section 1: Land Value & Deed Calculator (Open by default) */}
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOpenCalcSection((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Land Value &amp; Deed Calculator (જમીન મૂલ્ય અને દસ્તાવેજ ખર્ચ)
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Area, Jantri rate, 2023 multiplier, stamp duty &amp; fees
                  </p>
                </div>
                {openCalcSection ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>

              {openCalcSection && (
                <div className="space-y-4 border-t border-slate-100 p-5 dark:border-slate-800">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Area (ક્ષેત્રફળ)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={inputCls}
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Area unit</label>
                      <select
                        className={inputCls}
                        value={areaUnit}
                        onChange={(e) => setAreaUnit(e.target.value as AreaUnitFactor)}
                      >
                        {AREA_UNITS.map((u) => (
                          <option key={u.value} value={u.value}>
                            {u.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Rate, ₹ per sq. m</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={inputCls}
                        value={rateInput}
                        onChange={(e) => setRateInput(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Multiply rate by</label>
                      <select
                        className={inputCls}
                        value={multiplier}
                        onChange={(e) => setMultiplier(e.target.value)}
                      >
                        {MULTIPLIERS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Agreed deal price ₹ (optional)</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={inputCls}
                          value={dealPrice}
                          onChange={(e) => setDealPrice(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Stamp duty %</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={inputCls}
                          value={stampDutyPct}
                          onChange={(e) => setStampDutyPct(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Registration fee %</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={inputCls}
                          value={regFeePct}
                          onChange={(e) => setRegFeePct(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Professional fee ₹</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={inputCls}
                          value={profFee}
                          onChange={(e) => setProfFee(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Other charges ₹</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={inputCls}
                          value={otherCharges}
                          onChange={(e) => setOtherCharges(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Property & Party Details (with Pre-fill from My Properties) */}
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOpenPropertySection((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Property &amp; Party Details (મિલકત અને પક્ષકાર)
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Survey no., document/nondh no., buyer &amp; seller
                  </p>
                </div>
                {openPropertySection ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>

              {openPropertySection && (
                <div className="space-y-4 border-t border-slate-100 p-5 dark:border-slate-800">
                  {myProperties.length > 0 && (
                    <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/60 p-3 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                      <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                        <Building2 className="h-3.5 w-3.5" />
                        <span>Pre-fill from My Properties</span>
                      </label>
                      <select
                        className={inputCls}
                        value={selectedPropertyId}
                        onChange={(e) => handleSelectProperty(e.target.value)}
                      >
                        <option value="">-- Select a listing to auto-fill --</option>
                        {myProperties.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.title} ({p.location?.locality}, {p.location?.city})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>District (જિલ્લો)</label>
                      <input className={inputCls} value={propDistrict} onChange={(e) => setPropDistrict(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Taluka (તાલુકો)</label>
                      <input className={inputCls} value={propTaluka} onChange={(e) => setPropTaluka(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Village / town (ગામ)</label>
                      <input className={inputCls} value={propVillage} onChange={(e) => setPropVillage(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Survey / plot number (સર્વે નં.)</label>
                      <input className={inputCls} value={propSurvey} onChange={(e) => setPropSurvey(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Document number (દસ્તાવેજ નં.)</label>
                      <input className={inputCls} value={docNo} onChange={(e) => setDocNo(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Nondh number (નોંધ નં.)</label>
                      <input className={inputCls} value={nondhNo} onChange={(e) => setNondhNo(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Vigat (વિગત)</label>
                      <input className={inputCls} list="vil" value={vigat} onChange={(e) => setVigat(e.target.value)} />
                      <datalist id="vil">
                        <option value="VECHAN" />
                        <option value="VARSHAI" />
                      </datalist>
                    </div>
                    <div>
                      <label className={labelCls}>Remarks</label>
                      <input className={inputCls} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Seller name (વેચનાર)</label>
                      <input className={inputCls} value={seller} onChange={(e) => setSeller(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Buyer name (ખરીદનાર)</label>
                      <input className={inputCls} value={buyer} onChange={(e) => setBuyer(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Firm & Bill Details (Auto-filled, collapsed by default) */}
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOpenFirmSection((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Firm &amp; Bill Details (પેઢી અને બિલ)
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {firmName ? `${firmName}${billNo ? ` · Bill #${billNo}` : ''}` : 'Auto-filled from vendor profile'}
                  </p>
                </div>
                {openFirmSection ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>

              {openFirmSection && (
                <div className="grid grid-cols-1 gap-3 border-t border-slate-100 p-5 sm:grid-cols-2 dark:border-slate-800">
                  <div>
                    <label className={labelCls}>Firm name (પેઢીનું નામ)</label>
                    <input
                      className={inputCls}
                      value={firmName}
                      onChange={(e) => handleFirmChange('x_name', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Office address</label>
                    <input
                      className={inputCls}
                      value={firmAddr}
                      onChange={(e) => handleFirmChange('x_addr', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Mobile number</label>
                    <input
                      className={inputCls}
                      value={firmMob}
                      onChange={(e) => handleFirmChange('x_mob', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Bill no.</label>
                    <input className={inputCls} value={billNo} onChange={(e) => setBillNo(e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>Bill date</label>
                    <input
                      type="date"
                      className={inputCls}
                      value={billDate}
                      onChange={(e) => setBillDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Advance received ₹</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className={inputCls}
                      value={advance}
                      onChange={(e) => setAdvance(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Section 4: Bill Options */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                Bill Options (બિલ વિકલ્પ)
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Bill language (બિલની ભાષા)</label>
                  <select
                    className={inputCls}
                    value={billLang}
                    onChange={(e) => setBillLang(e.target.value as BillLang)}
                  >
                    <option value="gu">ગુજરાતી</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Bill type (બિલનો પ્રકાર)</label>
                  <select
                    className={inputCls}
                    value={billType}
                    onChange={(e) => setBillType(e.target.value as BillType)}
                  >
                    <option value="temp">Temporary bill (હંગામી બિલ)</option>
                    <option value="final">Final bill (ફાઇનલ બિલ)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANE: Sticky Live Bill Preview & Toolbar */}
          <div className="space-y-4 lg:sticky lg:top-24">
            {/* Toolbar */}
            <div className="no-print rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Total Payable
                  </div>
                  <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
                    {calcResult.hasBill ? `₹${inr(calcResult.total)}` : '—'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!calcResult.hasBill}
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print / PDF</span>
                  </button>

                  {calcResult.hasBill && calcResult.isFinal && (
                    <button
                      type="button"
                      onClick={handleDownloadExcel}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      <span>Excel ({register.length})</span>
                    </button>
                  )}

                  {register.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearRegister}
                      title="Clear Excel register"
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Clear ({register.length})</span>
                    </button>
                  )}
                </div>
              </div>

              {excelMsg && (
                <p className="mt-2.5 text-xs font-medium text-indigo-600 dark:text-indigo-400" aria-live="polite">
                  {excelMsg}
                </p>
              )}
            </div>

            {/* Formal White-Paper Bill Preview */}
            {!calcResult.hasBill ? (
              <div className="no-print flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
                <Calculator className="h-8 w-8 text-slate-400" />
                <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Live Bill Preview
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Enter area and rate, a deal price, or a professional fee to generate the formal bill.
                </p>
              </div>
            ) : (
              <div
                id="jantri-formal-bill"
                lang={billLang}
                style={{ fontFamily: 'Georgia, "Noto Serif Gujarati", serif' }}
                className="rounded-xl border border-slate-900 bg-white p-6 text-sm text-slate-900 shadow-sm sm:p-8"
              >
                <div className="border-b-4 border-double border-slate-900 pb-3 text-center">
                  <h3 className="text-xl font-bold">{firmName.trim() || calcResult.L.firm}</h3>
                  {firmAddr.trim() && <div className="mt-0.5 text-xs">{firmAddr.trim()}</div>}
                  {firmMob.trim() && (
                    <div className="mt-0.5 text-xs">
                      {calcResult.L.mob}: {firmMob.trim()}
                    </div>
                  )}
                </div>

                <h4 className="my-3.5 text-center text-base font-bold underline">{calcResult.kind}</h4>

                <div className="flex flex-wrap justify-between gap-2 text-xs">
                  <div>
                    {calcResult.L.no} {billNo.trim() || '______'}
                  </div>
                  <div>
                    {calcResult.L.date}: {calcResult.formattedDate || '______'}
                  </div>
                </div>

                <p className="mt-2 text-xs">
                  {calcResult.L.to}: {buyer.trim() || '______________________'}
                </p>

                {(docNo.trim() || nondhNo.trim()) && (
                  <p className="mt-1 text-xs">
                    {[
                      docNo.trim() ? `${calcResult.L.dn} ${docNo.trim()}` : '',
                      nondhNo.trim() ? `${calcResult.L.nd} ${nondhNo.trim()}` : '',
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}

                {calcResult.baseAmount > 0 && (
                  <div className="mt-2 space-y-1 text-xs">
                    <p>
                      {calcResult.L.jantri}: ₹{inr(calcResult.jantriValue)}
                      {calcResult.areaNum > 0
                        ? ` (${calcResult.L.area} ${inr(calcResult.areaNum)} ${calcResult.unitLabel}, ${calcResult.L.rate} ${inr(calcResult.effectiveRate)})`
                        : ''}
                    </p>
                    {calcResult.dealVal > 0 && (
                      <p>
                        {calcResult.L.deal}: ₹{inr(calcResult.dealVal)}
                      </p>
                    )}
                    <p>
                      {calcResult.L.base}: ₹{inr(calcResult.baseAmount)}
                    </p>
                  </div>
                )}

                <table className="my-3 w-full border-collapse text-xs">
                  <thead>
                    <tr>
                      <th className="border border-slate-900 px-2 py-1.5 text-left">{calcResult.L.sr}</th>
                      <th className="border border-slate-900 px-2 py-1.5 text-left">{calcResult.L.part}</th>
                      <th className="border border-slate-900 px-2 py-1.5 text-right">{calcResult.L.amt}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      let sr = 0;
                      return (
                        <>
                          {calcResult.govItems.length > 0 && (
                            <>
                              <tr className="font-bold">
                                <td colSpan={3} className="border border-slate-900 px-2 py-1.5">
                                  {calcResult.L.gov}
                                </td>
                              </tr>
                              {calcResult.govItems.map((item, i) => (
                                <tr key={`g-${i}`}>
                                  <td className="border border-slate-900 px-2 py-1.5">{++sr}</td>
                                  <td className="border border-slate-900 px-2 py-1.5">{item.label}</td>
                                  <td className="border border-slate-900 px-2 py-1.5 text-right whitespace-nowrap">
                                    {inr(item.amount)}
                                  </td>
                                </tr>
                              ))}
                              <tr className="font-bold">
                                <td className="border border-slate-900 px-2 py-1.5" />
                                <td className="border border-slate-900 px-2 py-1.5">{calcResult.L.sub}</td>
                                <td className="border border-slate-900 px-2 py-1.5 text-right whitespace-nowrap">
                                  {inr(calcResult.govSum)}
                                </td>
                              </tr>
                            </>
                          )}

                          {calcResult.profItems.length > 0 && (
                            <>
                              <tr className="font-bold">
                                <td colSpan={3} className="border border-slate-900 px-2 py-1.5">
                                  {calcResult.L.prof}
                                </td>
                              </tr>
                              {calcResult.profItems.map((item, i) => (
                                <tr key={`p-${i}`}>
                                  <td className="border border-slate-900 px-2 py-1.5">{++sr}</td>
                                  <td className="border border-slate-900 px-2 py-1.5">{item.label}</td>
                                  <td className="border border-slate-900 px-2 py-1.5 text-right whitespace-nowrap">
                                    {inr(item.amount)}
                                  </td>
                                </tr>
                              ))}
                              <tr className="font-bold">
                                <td className="border border-slate-900 px-2 py-1.5" />
                                <td className="border border-slate-900 px-2 py-1.5">{calcResult.L.sub}</td>
                                <td className="border border-slate-900 px-2 py-1.5 text-right whitespace-nowrap">
                                  {inr(calcResult.profSum)}
                                </td>
                              </tr>
                            </>
                          )}

                          <tr className="font-bold">
                            <td className="border border-slate-900 px-2 py-1.5" />
                            <td className="border border-slate-900 px-2 py-1.5">{calcResult.L.total}</td>
                            <td className="border border-slate-900 px-2 py-1.5 text-right whitespace-nowrap">
                              {inr(calcResult.total)}
                            </td>
                          </tr>

                          {calcResult.adv > 0 && (
                            <>
                              <tr>
                                <td className="border border-slate-900 px-2 py-1.5" />
                                <td className="border border-slate-900 px-2 py-1.5">{calcResult.L.adv}</td>
                                <td className="border border-slate-900 px-2 py-1.5 text-right whitespace-nowrap">
                                  {inr(calcResult.adv)}
                                </td>
                              </tr>
                              <tr className="font-bold">
                                <td className="border border-slate-900 px-2 py-1.5" />
                                <td className="border border-slate-900 px-2 py-1.5">
                                  {calcResult.adv > calcResult.total ? calcResult.L.refund : calcResult.L.due}
                                </td>
                                <td className="border border-slate-900 px-2 py-1.5 text-right whitespace-nowrap">
                                  {inr(calcResult.balance)}
                                </td>
                              </tr>
                            </>
                          )}
                        </>
                      );
                    })()}
                  </tbody>
                </table>

                <p className="mt-2 text-xs font-bold">
                  {calcResult.adv > 0
                    ? calcResult.adv > calcResult.total
                      ? calcResult.L.refund
                      : calcResult.L.due
                    : calcResult.L.tot}{' '}
                  {calcResult.L.words}: {calcResult.wordsText}
                </p>

                <div className="sign-block mt-12 text-right text-xs">
                  <div>______________________</div>
                  <div>
                    {calcResult.L.forf} {firmName.trim() || calcResult.L.firm}
                  </div>
                  <div>{calcResult.L.auth}</div>
                </div>

                {!calcResult.isFinal && (
                  <p className="mt-4 text-xs font-bold">{calcResult.L.tempNote}</p>
                )}

                <p className="mt-4 border-t border-slate-900 pt-2 text-[11px] text-slate-700">
                  {calcResult.L.note}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
