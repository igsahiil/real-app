'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WhatsAppIcon } from '@/components/property/WhatsAppShareButton';
import {
  AlertTriangle,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Loader2,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import type { Property } from '@/types';
import {
  AMC_NAMES,
  AREA_UNITS,
  AreaUnitFactor,
  BillLang,
  BillType,
  COL,
  CONST_RATES,
  CONST_TYPES,
  ConstType,
  ConstZone,
  DEED_TYPES,
  DISTRICTS,
  DistrictId,
  LAND_MODES,
  LANG,
  LandMode,
  MULT,
  NA_LAND_USES,
  NA_RATE_TABLE,
  NaAreaType,
  NaLandUse,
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

interface ExtraRateRow {
  id: string;
  area: string;
  rate: string;
  mult: string;
}

interface LeaseBillOverride {
  duty: number;
  reg: number;
  label: string;
}

interface SavedBillRecord {
  billNo: string;
  billDate: string;
  billType: BillType;
  lang: BillLang;
  firmName: string;
  firmAddr: string;
  firmMob: string;
  advance: number;
  district: string;
  taluka: string;
  village: string;
  survey: string;
  docNo: string;
  nondhNo: string;
  vigat: string;
  remarks: string;
  seller: string;
  buyer: string;
  areaInput: string;
  areaUnit: AreaUnitFactor;
  areaSqm: number;
  baseRate: string;
  multiplier: string;
  extras: { area: number; rate: number; mult: number; value: number }[];
  constOn: boolean;
  constType: ConstType;
  constZone: ConstZone;
  constArea: string;
  constUnit: string;
  constStage: string;
  constAge: string;
  constSqm: number;
  constValue: number;
  landValue: number;
  dealPrice: string;
  stampPct: string;
  regPct: string;
  profFee: string;
  otherCharges: string;
  lease: LeaseBillOverride | null;
  jantriValue: number;
  taxableValue: number;
  stampDuty: number;
  regFee: number;
  grandTotal: number;
  netBalance: number;
}

const BILLS_STORAGE_KEY = 'tb_jantri_bills_v1';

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

const inr = (n: number) => Math.round(Number(n) || 0).toLocaleString('en-IN');

function getTodayDateString(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function JantriBillWorkspace() {
  const { user, agentProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<'search' | 'calc' | 'bill' | 'register' | 'lease' | 'na' | 'loan'>('search');
  const [billSource, setBillSource] = useState<'jantri' | 'lease' | 'na' | 'loan'>('jantri');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 4000);
  }, []);

  // Search & Rates state (24 districts)
  const [district, setDistrict] = useState<DistrictId>('mh');
  const [mode, setMode] = useState<LandMode>('agri');
  const [dataset, setDataset] = useState<DistrictDataset | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [selectedTaluka, setSelectedTaluka] = useState('');
  const [selectedVillageKey, setSelectedVillageKey] = useState('');
  const [villageQuery, setVillageQuery] = useState('');
  const [surveyQuery, setSurveyQuery] = useState('');
  const [roadFilter, setRoadFilter] = useState('');
  const [limit, setLimit] = useState(30);
  const [pdfModal, setPdfModal] = useState<{ url: string; title: string } | null>(null);
  const [billPdfPreview, setBillPdfPreview] = useState(false);

  // Accordion states (Left pane of Calculator)
  const [openCalcSection, setOpenCalcSection] = useState(true);
  const [openConstSection, setOpenConstSection] = useState(false);
  const [openPropertySection, setOpenPropertySection] = useState(true);
  const [openFirmSection, setOpenFirmSection] = useState(false);

  // Vendor listings for "Pre-fill from My Properties"
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState('');

  // Firm & Bill fields
  const [firmName, setFirmName] = useState('');
  const [firmAddr, setFirmAddr] = useState('');
  const [firmMob, setFirmMob] = useState('');
  const [billNo, setBillNo] = useState(`TB-${new Date().getFullYear()}-001`);
  const [billDate, setBillDate] = useState(getTodayDateString);
  const [advance, setAdvance] = useState('');

  // Property & Party fields
  const [propDistrict, setPropDistrict] = useState('');
  const [propTaluka, setPropTaluka] = useState('');
  const [propVillage, setPropVillage] = useState('');
  const [propSurvey, setPropSurvey] = useState('');
  const [docNo, setDocNo] = useState('');
  const [nondhNo, setNondhNo] = useState('');
  const [vigat, setVigat] = useState('મિલ્કત ફેરખત/વેચાણ (Conveyance/Sale)');
  const [customVigatMode, setCustomVigatMode] = useState(false);
  const [printFields, setPrintFields] = useState({
    district: true,
    taluka: true,
    village: true,
    survey: true,
    docNo: true,
    nondhNo: true,
    vigat: true,
    remarks: true,
    seller: true,
    buyer: true,
  });
  const [remarks, setRemarks] = useState('YES');
  const [seller, setSeller] = useState('');
  const [buyer, setBuyer] = useState('');

  // Land Calculator + Multi-rate rows
  const [area, setArea] = useState('');
  const [areaUnit, setAreaUnit] = useState<AreaUnitFactor>('1');
  const [rateInput, setRateInput] = useState('');
  const [multiplier, setMultiplier] = useState('2');
  const [extraRates, setExtraRates] = useState<ExtraRateRow[]>([]);

  // 2023 Construction Value
  const [constOn, setConstOn] = useState(false);
  const [constType, setConstType] = useState<ConstType>('rcc');
  const [constZone, setConstZone] = useState<ConstZone>('urban');
  const [constArea, setConstArea] = useState('');
  const [constUnit, setConstUnit] = useState('1');
  const [constStage, setConstStage] = useState('100');
  const [constAge, setConstAge] = useState('0');

  // Deed & Fees
  const [dealPrice, setDealPrice] = useState('');
  const [stampDutyPct, setStampDutyPct] = useState('4.9');
  const [regFeePct, setRegFeePct] = useState('1.0');
  const [profFee, setProfFee] = useState('');
  const [otherCharges, setOtherCharges] = useState('');
  const [leaseBill, setLeaseBill] = useState<LeaseBillOverride | null>(null);

  // Bill Options
  const [billLang, setBillLang] = useState<BillLang>('gu');
  const [billType, setBillType] = useState<BillType>('temp');

  // Lease Calculator state
  const [lsType, setLsType] = useState<'res' | 'com'>('res');
  const [lsRent, setLsRent] = useState('');
  const [lsHike, setLsHike] = useState('0');
  const [lsEvery, setLsEvery] = useState('1');
  const [lsGst, setLsGst] = useState('0');
  const [lsAdvUnit, setLsAdvUnit] = useState('0');
  const [lsAdvQty, setLsAdvQty] = useState('');
  const [lsDepUnit, setLsDepUnit] = useState('0');
  const [lsDepQty, setLsDepQty] = useState('');
  const [lsYears, setLsYears] = useState('');
  const [lsMonths, setLsMonths] = useState('11');
  const [lsValue, setLsValue] = useState('');
  const [lsFee, setLsFee] = useState('');
  const [lsOther, setLsOther] = useState('');

  // NA Order Duty & Taxes state (v54: Area Type × Land Use matrix)
  const [naType, setNaType] = useState<NaAreaType>('gramya');
  const [naLand, setNaLand] = useState<NaLandUse>('0');
  const [naArea, setNaArea] = useState('');
  const [naConv, setNaConv] = useState('2');
  const [naSpl, setNaSpl] = useState('0.1');
  const [naLocal, setNaLocal] = useState('0.05');
  const [naEdu, setNaEdu] = useState('0.03');
  const [naMeas, setNaMeas] = useState('1800');
  const [naArr, setNaArr] = useState('0');
  const [prJantri, setPrJantri] = useState('');
  const [prPct, setPrPct] = useState('40');
  const [naRatesMap, setNaRatesMap] = useState<Record<string, [string, string, string, string, string]>>(() => {
    const map: Record<string, [string, string, string, string, string]> = {};
    (Object.keys(NA_RATE_TABLE) as NaAreaType[]).forEach((t) => {
      NA_RATE_TABLE[t].forEach((r, i) => {
        map[`${t}${i}`] = [String(r[0]), String(r[1]), String(r[2]), String(r[3]), '1800'];
      });
    });
    return map;
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('naRates2');
      if (saved) {
        const parsed = JSON.parse(saved);
        setNaRatesMap((prev) => {
          const next = { ...prev, ...parsed };
          const cur = next[`${naType}${naLand}`];
          if (cur) {
            setNaConv(cur[0]);
            setNaSpl(cur[1]);
            setNaLocal(cur[2]);
            setNaEdu(cur[3]);
            setNaMeas(cur[4]);
          }
          return next;
        });
      }
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyNaRatePreset = useCallback(
    (nextType: NaAreaType, nextLand: NaLandUse) => {
      const key = `${nextType}${nextLand}`;
      const preset = naRatesMap[key] || [
        ...NA_RATE_TABLE[nextType][Number(nextLand)].map(String),
        '1800',
      ];
      setNaType(nextType);
      setNaLand(nextLand);
      setNaConv(preset[0]);
      setNaSpl(preset[1]);
      setNaLocal(preset[2]);
      setNaEdu(preset[3]);
      setNaMeas(preset[4]);
    },
    [naRatesMap]
  );

  const updateNaRate = useCallback(
    (index: 0 | 1 | 2 | 3 | 4, value: string) => {
      if (index === 0) setNaConv(value);
      if (index === 1) setNaSpl(value);
      if (index === 2) setNaLocal(value);
      if (index === 3) setNaEdu(value);
      if (index === 4) setNaMeas(value);
      const key = `${naType}${naLand}`;
      setNaRatesMap((prev) => {
        const cur: [string, string, string, string, string] = prev[key]
          ? ([...prev[key]] as [string, string, string, string, string])
          : [naConv, naSpl, naLocal, naEdu, naMeas];
        cur[index] = value;
        const next = { ...prev, [key]: cur };
        try {
          localStorage.setItem('naRates2', JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
    },
    [naType, naLand, naConv, naSpl, naLocal, naEdu, naMeas]
  );

  // Mortgage / Loan state
  const [loanAmt, setLoanAmt] = useState('');

  // Saved Bill Register
  const [savedBills, setSavedBills] = useState<SavedBillRecord[]>([]);
  const [registerSearch, setRegisterSearch] = useState('');

  // Hydrate firm details & saved bills
  useEffect(() => {
    try {
      const savedName = localStorage.getItem('x_name');
      const savedAddr = localStorage.getItem('x_addr');
      const savedMob = localStorage.getItem('x_mob');
      const rawBills = localStorage.getItem(BILLS_STORAGE_KEY);
      if (rawBills) {
        const parsed = JSON.parse(rawBills) as SavedBillRecord[];
        setSavedBills(parsed);
        const nextNum = String(parsed.length + 1).padStart(3, '0');
        setBillNo(`TB-${new Date().getFullYear()}-${nextNum}`);
      }

      setFirmName(savedName || agentProfile?.agencyName || user?.name || '');
      setFirmAddr(savedAddr || agentProfile?.address || '');
      setFirmMob(savedMob || user?.phone || '');
    } catch {
      setFirmName(agentProfile?.agencyName || user?.name || '');
      setFirmAddr(agentProfile?.address || '');
      setFirmMob(user?.phone || '');
    }
  }, [user, agentProfile]);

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

  // Reset AMC mode if switching to a district without AMC
  useEffect(() => {
    if (mode === 'amc' && !AMC_NAMES[district]) {
      setMode('agri');
    }
  }, [district, mode]);

  // Lazy-load selected district dataset
  useEffect(() => {
    let active = true;
    setLoadingData(true);
    setDataError(null);
    loadDistrictData(district)
      .then((d) => {
        if (!active) return;
        setDataset(d);
        setLimit(30);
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

  const isZoneMode = mode === 'amc' || mode === 'nagarpalika';

  const talukas = useMemo(() => {
    if (!dataset || isZoneMode) return [];
    const list = mode === 'agri' ? dataset.agri : dataset.na;
    return [...new Set(list.map((x) => x[0]))].sort((a, b) =>
      a.localeCompare(b, 'en', { sensitivity: 'base' })
    );
  }, [dataset, mode, isZoneMode]);

  useEffect(() => {
    if (isZoneMode) {
      setSelectedTaluka('');
      return;
    }
    if (talukas.length > 0 && !talukas.includes(selectedTaluka)) {
      setSelectedTaluka(talukas[0]);
    }
  }, [talukas, isZoneMode, selectedTaluka]);

  const villages = useMemo(() => {
    if (!dataset) return [] as { key: string; label: string }[];
    const vq = villageQuery.trim().toLowerCase();
    if (isZoneMode) {
      const zMap = mode === 'amc' ? dataset.amc || {} : dataset.town || {};
      return Object.keys(zMap)
        .filter((t) => !vq || t.toLowerCase().includes(vq))
        .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
        .map((t) => ({ key: t, label: t }));
    }
    const list = mode === 'agri' ? dataset.agri : dataset.na;
    if (vq) {
      // Search across all talukas in the district when villageQuery is typed
      return list
        .map((x, idx) => ({
          key: String(idx),
          label: `${x[1]} (${TGU[x[0]] ? `${x[0]} · ${TGU[x[0]]}` : x[0]})`,
          rawVillage: x[1],
          taluka: x[0],
        }))
        .filter((x) => x.rawVillage.toLowerCase().includes(vq))
        .sort((a, b) => a.rawVillage.localeCompare(b.rawVillage, 'en', { sensitivity: 'base' }))
        .map(({ key, label }) => ({ key, label }));
    }
    return list
      .map((x, idx) => ({ key: String(idx), label: x[1], taluka: x[0] }))
      .filter((x) => x.taluka === selectedTaluka)
      .sort((a, b) => a.label.localeCompare(b.label, 'en', { sensitivity: 'base' }))
      .map(({ key, label }) => ({ key, label }));
  }, [dataset, mode, isZoneMode, selectedTaluka, villageQuery]);

  useEffect(() => {
    if (villages.length === 0) {
      setSelectedVillageKey('');
      return;
    }
    if (!villages.some((v) => v.key === selectedVillageKey)) {
      setSelectedVillageKey(villages[0].key);
    }
    setLimit(30);
  }, [villages, selectedVillageKey]);

  const currentVillageName = useMemo(
    () => villages.find((v) => v.key === selectedVillageKey)?.label || '',
    [villages, selectedVillageKey]
  );

  const searchResults = useMemo(() => {
    if (!dataset || !selectedVillageKey) {
      return {
        rows: [] as { entry: unknown[]; matchType: string }[],
        totalInVillage: 0,
        gamtal: [] as number[],
        emptyNa: false,
      };
    }
    const q = normalizeSurvey(surveyQuery);
    if (isZoneMode) {
      const zMap = mode === 'amc' ? dataset.amc || {} : dataset.town || {};
      const list = zMap[selectedVillageKey] || [];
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
  }, [dataset, mode, isZoneMode, selectedVillageKey, surveyQuery, roadFilter]);

  const sqMetres = (parseFloat(area) || 0) * parseFloat(areaUnit);

  const resetFinderFilters = () => {
    setMode('agri');
    setVillageQuery('');
    setSurveyQuery('');
    setRoadFilter('');
    setLimit(30);
    showToast('Search filters reset');
  };

  const getPdfUrl = useCallback(
    (pageNo?: string) => {
      if (district === 'dg' && mode === 'nagarpalika') return null;
      if (mode === 'amc' && !AMC_NAMES[district]) return null;
      const base = `/data/jantri-pdf/${district}-${mode}.pdf`;
      const cleanPage = pageNo ? String(pageNo).replace(/[^\d]/g, '') : '';
      return cleanPage ? `${base}#page=${cleanPage}` : base;
    },
    [district, mode]
  );

  const openPdfViewer = useCallback(
    (pageNo?: string) => {
      const url = getPdfUrl(pageNo);
      if (!url) {
        showToast('Source PDF not available for this selection');
        return;
      }
      const distLabel = DISTRICTS.find((d) => d.id === district)?.name || district.toUpperCase();
      setPdfModal({
        url,
        title: `${distLabel} · ${mode.toUpperCase()}${pageNo ? ` · Page ${pageNo}` : ''}`,
      });
    },
    [getPdfUrl, district, mode, showToast]
  );

  const handleSelectBillSource = useCallback(
    (source: 'jantri' | 'lease' | 'na' | 'loan') => {
      setBillSource(source);
      if (source === 'jantri') {
        setLeaseBill(null);
        if (vigat === 'ભાડા કરાર/પટ્ટો (Lease)' || vigat === 'Lease' || vigat === 'LEASE') setVigat('મિલ્કત ફેરખત/વેચાણ (Conveyance/Sale)');
        setActiveTab('search');
        showToast('Switched to Jantri Valuation mode');
      } else if (source === 'lease') {
        setArea('');
        setRateInput('');
        setExtraRates([]);
        setConstOn(false);
        setDealPrice('');
        setActiveTab('lease');
        showToast('Switched to Lease (ભાડાપટ્ટો) mode');
      } else if (source === 'na') {
        setActiveTab('na');
        showToast('Switched to NA Duty (બિનખેતી) Calculator');
      } else {
        setActiveTab('loan');
        showToast('Switched to Mortgage / Loan (ગીરોખત) Calculator');
      }
    },
    [vigat, showToast]
  );

  const applyRateToCalculator = useCallback(
    (rate: number, label: string, multVal = 2, surveyOverride?: string) => {
      if (!rate) return;
      const distName = DISTRICTS.find((d) => d.id === district)?.name || '';
      const resolvedTaluka = isZoneMode ? '' : selectedTaluka;
      const resolvedSurvey = surveyOverride || surveyQuery.trim();
      setBillSource('jantri');
      setLeaseBill(null);
      if (vigat === 'ભાડા કરાર/પટ્ટો (Lease)' || vigat === 'Lease' || vigat === 'LEASE') setVigat('મિલ્કત ફેરખત/વેચાણ (Conveyance/Sale)');
      setRateInput(String(rate));
      setMultiplier(String(multVal));
      setPropDistrict(distName);
      setPropTaluka(resolvedTaluka);
      setPropVillage(currentVillageName);
      if (resolvedSurvey) {
        setPropSurvey(resolvedSurvey);
      }
      setActiveTab('calc');
      showToast(`Transferred ₹${inr(rate)}/sq.m (${label}) to Calculator`);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [district, isZoneMode, selectedTaluka, currentVillageName, surveyQuery, vigat, showToast]
  );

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
    showToast(`Pre-filled details from "${prop.title}"`);
  };

  // Extra rate rows helpers
  const addExtraRateRow = () => {
    setExtraRates((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, area: '', rate: '', mult: '2' },
    ]);
  };

  const updateExtraRateRow = (id: string, field: 'area' | 'rate' | 'mult', val: string) => {
    setExtraRates((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const removeExtraRateRow = (id: string) => {
    setExtraRates((prev) => prev.filter((r) => r.id !== id));
  };

  // Lease calculation (matching v34 & GARVI 2.0 Excel)
  const leaseCalc = useMemo(() => {
    const n = (v: string) => Math.max(0, parseFloat(v) || 0);
    const yrs = n(lsYears);
    const mos = n(lsMonths);
    const y = yrs + mos / 12;
    const v = n(lsValue);
    const months = yrs * 12 + mos;
    const every = 12 * (n(lsEvery) || 1);
    const hike = n(lsHike) / 100;
    const rent = n(lsRent);

    let rawTotalRent = 0;
    const yearlyRows: { year: number; months: number; monthlyRent: number; annualRent: number }[] = [];
    for (let m = 0; m < months && m < 12000; m++) {
      const moRent = rent * Math.pow(1 + hike, Math.floor(m / every));
      const frac = Math.min(1, months - m);
      const val = moRent * frac;
      rawTotalRent += val;
      const yIdx = Math.floor(m / 12);
      if (!yearlyRows[yIdx]) {
        yearlyRows[yIdx] = { year: yIdx + 1, months: 0, monthlyRent: moRent, annualRent: 0 };
      }
      yearlyRows[yIdx].months += frac;
      yearlyRows[yIdx].annualRent += val;
    }

    const showMarketValue = y > 30;
    if (!y || !rawTotalRent) {
      return {
        showMarketValue,
        valid: false as const,
        message: 'માસિક ભાડું અને મુદ્દત લખો · Enter monthly rent and term',
      };
    }
    if (showMarketValue && !v) {
      return {
        showMarketValue,
        valid: false as const,
        message: 'અવેજ / બજાર કીમત લખો · Enter consideration / market value',
      };
    }

    const gstPct = n(lsGst);
    const gstFactor = 1 + gstPct / 100;
    const totalWithGst = rawTotalRent * gstFactor;
    const avgBeforeGst = y < 1 ? rawTotalRent : rawTotalRent / y;
    const avg = y < 1 ? totalWithGst : totalWithGst / y;

    const depU = Number(lsDepUnit) || 0;
    const advU = Number(lsAdvUnit) || 0;
    const dep = n(lsDepQty) * (depU ? depU * rent : 1);
    const adv = n(lsAdvQty) * (advU ? advU * rent : 1);

    const depDuty = Math.round(dep * 0.049);
    const advDuty = Math.round((dep + adv) * 0.049) - depDuty;
    const base30 = Math.max(v, dep + adv + avg);
    const extra = y <= 30 ? depDuty + advDuty : 0;
    const isRes = lsType === 'res';

    const rentSlabDuty = Math.round(
      y < 1
        ? isRes
          ? 700
          : 1400
        : y <= 5
        ? Math.max(avg * 0.014, isRes ? 1400 : 7000)
        : y <= 15
        ? Math.max(avg * 0.028, 14000)
        : y <= 30
        ? Math.max(avg * 0.042, 28000)
        : base30 * (y <= 99 ? 0.035 : 0.049)
    );
    const rawDuty = extra + rentSlabDuty;
    const cap = v ? Math.round(Math.max(v, y > 30 ? base30 : 0) * 0.049) : Infinity;
    const capped = rawDuty > cap;
    const duty = Math.min(rawDuty, cap);

    const times = y <= 10 ? 1 : y <= 30 ? 2 : y <= 98 ? 3 : 5;
    const base = y < 1 ? totalWithGst : avg;
    const regBase = base * times + dep + adv;
    const reg = Math.round(regBase * 0.01);
    const fee = n(lsFee);
    const other = n(lsOther);

    return {
      showMarketValue,
      valid: true as const,
      y,
      months,
      gstPct,
      rawTotalRent: Math.round(rawTotalRent),
      avgBeforeGst: Math.round(avgBeforeGst),
      avg: Math.round(avg),
      dep: Math.round(dep),
      adv: Math.round(adv),
      depDuty,
      advDuty,
      extra,
      rentSlabDuty,
      capped,
      duty,
      times,
      base: Math.round(base),
      regBase: Math.round(regBase),
      reg,
      fee,
      other,
      total: duty + reg + fee + other,
      yearlyRows,
      label: `ભાડાપટ્ટો ${yrs} વર્ષ ${mos} મહિના${dep ? `, ડિપોઝિટ ₹${inr(dep)}` : ''}${adv ? `, એડવાન્સ ભાડું ₹${inr(adv)}` : ''}`,
    };
  }, [
    lsType,
    lsRent,
    lsHike,
    lsEvery,
    lsGst,
    lsAdvUnit,
    lsAdvQty,
    lsDepUnit,
    lsDepQty,
    lsYears,
    lsMonths,
    lsValue,
    lsFee,
    lsOther,
  ]);

  // NA Order Duty & Taxes calculation (v41 with AUDA premium)
  const naCalc = useMemo(() => {
    const n = (v: string) => Math.max(0, parseFloat(v) || 0);
    const areaVal = n(naArea);
    if (!areaVal) return { valid: false as const };
    const rows = [
      { name: 'રૂપાંતર કર (Conversion Tax)', type: 'એક વખત', rate: n(naConv), annual: false },
      { name: 'વિશેષ ધારો (Special Cess)', type: 'વાર્ષિક', rate: n(naSpl), annual: true },
      { name: 'લોકલ ફંડ (Local Fund)', type: 'વાર્ષિક', rate: n(naLocal), annual: true },
      { name: 'શિક્ષણ ઉપકર (Education Cess)', type: 'વાર્ષિક', rate: n(naEdu), annual: true },
    ].map((r) => {
      const exact = areaVal * r.rate;
      const amt = Math.round(Number(exact.toFixed(4)));
      return { ...r, calc: `${areaVal} × ${r.rate} = ${Number(exact.toFixed(2))}`, amt };
    });
    const fixedRows = [
      { name: 'માપણી ફી (Measurement Fee)', type: 'એક વખત', calc: 'ફિક્સ', amt: n(naMeas) },
      { name: 'સ્ટેમ્પ ડ્યુટી બાકી (Pending Stamp Duty)', type: 'એક વખત', calc: 'ફિક્સ', amt: n(naArr) },
    ];
    const convAmt = rows[0].amt;
    const yearly = rows.filter((r) => r.annual).reduce((s, r) => s + r.amt, 0);
    const fixedAmt = fixedRows.reduce((s, r) => s + r.amt, 0);
    const total = convAmt + yearly + fixedAmt;
    const premValue = areaVal * n(prJantri);
    const premium = naType === 'auda' ? Math.round(Number(((premValue * n(prPct)) / 100).toFixed(4))) : 0;
    return { valid: true as const, rows, fixedRows, convAmt, yearly, fixedAmt, total, premValue, premium, grandTotal: total + premium };
  }, [naType, naArea, naConv, naSpl, naLocal, naEdu, naMeas, naArr, prJantri, prPct]);

  // Mortgage / Loan calculation (Article 6(a), 27(b)(2), 36(b))
  const loanCalc = useMemo(() => {
    const a = Math.max(0, parseFloat(loanAmt) || 0);
    if (!a) return { valid: false as const };
    const duty = Math.round(
      a <= 1e7 ? Math.min(a * 0.0035, 7000) : a <= 1e8 ? a * 0.0035 : Math.min(a * 0.007, 2100000)
    );
    const reg = Math.round(Math.min(a * 0.01, 5000));
    return { valid: true as const, duty, reg, total: duty + reg };
  }, [loanAmt]);

  const handleAddLeaseToBill = () => {
    if (!leaseCalc.valid) {
      showToast('પહેલા ભાડાપટ્ટાની વિગત ભરો · Enter lease details first');
      return;
    }
    setBillSource('lease');
    setArea('');
    setRateInput('');
    setExtraRates([]);
    setConstOn(false);
    setDealPrice('');
    setLeaseBill({ duty: leaseCalc.duty, reg: leaseCalc.reg, label: leaseCalc.label });
    if (lsFee !== '') setProfFee(lsFee);
    if (lsOther !== '') setOtherCharges(lsOther);
    setCustomVigatMode(false);
    setVigat('ભાડા કરાર/પટ્ટો (Lease)');
    setActiveTab('bill');
    showToast('Lease duty, registration fee & charges added to bill');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Calculations for Live Summary, Formal Bill & Excel
  const calcResult = useMemo(() => {
    const n = (v: string) => Math.max(0, parseFloat(v) || 0);
    const mult = parseFloat(multiplier) || 1;
    const unitFactor = parseFloat(areaUnit) || 1;
    const L = LANG[billLang];
    const isFinal = billType === 'final';

    const mainSqm = n(area) * unitFactor;
    const parsedExtras = extraRates.map((r) => {
      const a = n(r.area);
      const rt = n(r.rate);
      const m = parseFloat(r.mult) || 1;
      return { area: a, rate: rt, mult: m, value: Math.round(a * rt * m) };
    });
    const extraSqm = parsedExtras.reduce((s, e) => s + e.area, 0);
    const areaSqm = mainSqm + extraSqm;
    const effectiveRate = Math.round(n(rateInput) * mult * 100) / 100;
    const landValue =
      Math.round(mainSqm * n(rateInput) * mult) + parsedExtras.reduce((s, e) => s + e.value, 0);

    // Construction calculation
    const constSqm = n(constArea) * (parseFloat(constUnit) || 1);
    const constRate = CONST_RATES[constType][constZone];
    const constStageNum = parseFloat(constStage) || 100;
    const constDepPct = Math.round(Math.min(n(constAge) * 1.2, 60) * 100) / 100;
    const constValue = constOn
      ? Math.round(constSqm * constRate * (constStageNum / 100) * (1 - constDepPct / 100))
      : 0;

    const jantriValue = landValue + constValue;
    const dealVal = Math.round(n(dealPrice));
    const baseAmount = Math.max(jantriValue, dealVal);

    const duty = leaseBill ? leaseBill.duty : Math.round((baseAmount * n(stampDutyPct)) / 100);
    const reg = leaseBill ? leaseBill.reg : Math.round((baseAmount * n(regFeePct)) / 100);
    const vk = Math.round(n(profFee));
    const ot = Math.round(n(otherCharges));
    const adv = Math.round(n(advance));

    const hasBill = baseAmount > 0 || vk > 0 || ot > 0 || Boolean(leaseBill);
    const feeNote = (pct: string) => (leaseBill ? ` - ${leaseBill.label}` : ` (${n(pct)}%)`);
    const govItems = [
      { label: `${L.duty}${feeNote(stampDutyPct)}`, amount: duty },
      { label: `${L.reg}${feeNote(regFeePct)}`, amount: reg },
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
      mainSqm,
      areaSqm,
      parsedExtras,
      effectiveRate,
      landValue,
      constSqm,
      constRate,
      constStageNum,
      constDepPct,
      constValue,
      jantriValue,
      dealVal,
      baseAmount,
      duty,
      reg,
      vk,
      ot,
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
    extraRates,
    constOn,
    constType,
    constZone,
    constArea,
    constUnit,
    constStage,
    constAge,
    dealPrice,
    stampDutyPct,
    regFeePct,
    profFee,
    otherCharges,
    advance,
    leaseBill,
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

  const persistBills = (next: SavedBillRecord[]) => {
    setSavedBills(next);
    try {
      localStorage.setItem(BILLS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const requireBill = () => {
    if (!billNo.trim()) {
      showToast('બિલ નં. / Bill No. ફરજિયાત છે (required)');
      document.getElementById('bill-no-input')?.focus();
      return false;
    }
    if (!billDate.trim()) {
      showToast('બિલ તારીખ / Bill Date ફરજિયાત છે (required)');
      document.getElementById('bill-date-input')?.focus();
      return false;
    }
    return true;
  };

  const handleSaveBillToRegister = () => {
    if (!requireBill()) return;
    const cleanNo = billNo.trim();
    const record: SavedBillRecord = {
      billNo: cleanNo,
      billDate,
      billType,
      lang: billLang,
      firmName: firmName.trim(),
      firmAddr: firmAddr.trim(),
      firmMob: firmMob.trim(),
      advance: calcResult.adv,
      district: propDistrict.trim() || '-',
      taluka: propTaluka.trim() || '-',
      village: propVillage.trim() || '-',
      survey: propSurvey.trim() || '-',
      docNo: docNo.trim() || '-',
      nondhNo: nondhNo.trim() || '-',
      vigat: vigat.trim() || 'મિલ્કત ફેરખત/વેચાણ (Conveyance/Sale)',
      remarks: remarks.trim() || 'YES',
      seller: seller.trim() || '-',
      buyer: buyer.trim() || '-',
      areaInput: area,
      areaUnit,
      areaSqm: calcResult.areaSqm,
      baseRate: rateInput,
      multiplier,
      extras: calcResult.parsedExtras,
      constOn,
      constType,
      constZone,
      constArea,
      constUnit,
      constStage,
      constAge,
      constSqm: calcResult.constSqm,
      constValue: calcResult.constValue,
      landValue: calcResult.landValue,
      dealPrice,
      stampPct: stampDutyPct,
      regPct: regFeePct,
      profFee,
      otherCharges,
      lease: leaseBill,
      jantriValue: calcResult.jantriValue,
      taxableValue: calcResult.baseAmount,
      stampDuty: calcResult.duty,
      regFee: calcResult.reg,
      grandTotal: calcResult.total,
      netBalance: calcResult.balance,
    };

    const existingIdx = savedBills.findIndex((b) => b.billNo === cleanNo);
    const next = [...savedBills];
    if (existingIdx >= 0) {
      next[existingIdx] = record;
      showToast(`Updated Bill ${cleanNo} in Register`);
    } else {
      next.unshift(record);
      showToast(`Saved Bill ${cleanNo} to Register`);
    }
    persistBills(next);
  };

  const handleLoadBillFromRegister = (b: SavedBillRecord) => {
    setFirmName(b.firmName || '');
    setFirmAddr(b.firmAddr || '');
    setFirmMob(b.firmMob || '');
    setBillNo(b.billNo || '');
    setBillDate(b.billDate || getTodayDateString());
    setAdvance(b.advance ? String(b.advance) : '');
    setPropDistrict(b.district === '-' ? '' : b.district);
    setPropTaluka(b.taluka === '-' ? '' : b.taluka);
    setPropVillage(b.village === '-' ? '' : b.village);
    setPropSurvey(b.survey === '-' ? '' : b.survey);
    setDocNo(b.docNo === '-' ? '' : b.docNo);
    setNondhNo(b.nondhNo === '-' ? '' : b.nondhNo);
    setCustomVigatMode(false);
    setVigat(b.vigat || 'મિલ્કત ફેરખત/વેચાણ (Conveyance/Sale)');
    setRemarks(b.remarks || 'YES');
    setSeller(b.seller === '-' ? '' : b.seller);
    setBuyer(b.buyer === '-' ? '' : b.buyer);
    setArea(b.areaInput || '');
    setAreaUnit(b.areaUnit || '1');
    setRateInput(b.baseRate || '');
    setMultiplier(b.multiplier || '2');
    setExtraRates(
      (b.extras || []).map((e, i) => ({
        id: `loaded-${i}-${Date.now()}`,
        area: String(e.area || ''),
        rate: String(e.rate || ''),
        mult: String(e.mult || '2'),
      }))
    );
    setConstOn(Boolean(b.constOn));
    setConstType(b.constType || 'rcc');
    setConstZone(b.constZone || 'urban');
    setConstArea(b.constArea || '');
    setConstUnit(b.constUnit || '1');
    setConstStage(b.constStage || '100');
    setConstAge(b.constAge || '0');
    setDealPrice(b.dealPrice || '');
    setStampDutyPct(b.stampPct || '4.9');
    setRegFeePct(b.regPct || '1.0');
    setProfFee(b.profFee || '');
    setOtherCharges(b.otherCharges || '');
    setLeaseBill(b.lease || null);
    setBillLang(b.lang || 'gu');
    setBillType(b.billType || 'temp');
    setActiveTab('calc');
    showToast(`Loaded Bill ${b.billNo} into Calculator`);
  };

  const handleDeleteBill = (no: string) => {
    if (!confirm(`Delete Bill ${no} from register?`)) return;
    persistBills(savedBills.filter((b) => b.billNo !== no));
    showToast(`Deleted Bill ${no}`);
  };

  const handleShareWhatsApp = () => {
    if (!requireBill()) return;
    const msg = [
      `*${firmName.trim() || calcResult.L.firm}*`,
      `📄 *${calcResult.kind}* | No: ${billNo || '-'} | Date: ${calcResult.formattedDate || '-'}`,
      `👤 Buyer: ${buyer || '-'} | Seller: ${seller || '-'}`,
      `📍 Property: ${propVillage || '-'}, ${propTaluka || '-'}, ${propDistrict || '-'} (Survey: ${propSurvey || '-'})`,
      `📐 Area: ${calcResult.areaSqm.toFixed(2)} Sq.m | Jantri Value: ₹${inr(calcResult.jantriValue)}`,
      ...(constOn
        ? [`🏗️ Land: ₹${inr(calcResult.landValue)} + Construction: ₹${inr(calcResult.constValue)}`]
        : []),
      `-------------------`,
      `• Stamp Duty${leaseBill ? ` - ${leaseBill.label}` : ` (${stampDutyPct}%)`}: ₹${inr(calcResult.duty)}`,
      `• Reg. Fee${leaseBill ? ` - ${leaseBill.label}` : ` (${regFeePct}%)`}: ₹${inr(calcResult.reg)}`,
      `• Professional Fee: ₹${inr(calcResult.vk)}`,
      `• Other Charges: ₹${inr(calcResult.ot)}`,
      `*Total Bill:* ₹${inr(calcResult.total)}`,
      ...(calcResult.adv > 0 ? [`Less Advance: ₹${inr(calcResult.adv)}`] : []),
      `💰 *Net Balance Payable: ₹${inr(calcResult.balance)}*`,
    ].join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadXlsx = () => {
    if (savedBills.length === 0) {
      showToast('Save at least one bill to register before exporting');
      return;
    }
    const asCell = (t: string): XlsxCell => (/^[1-9]\d{0,14}$/.test(t) ? Number(t) : t);
    const rows: XlsxRow[] = savedBills.map((b) => [
      b.billDate.split('-').reverse().join('-'),
      b.village,
      asCell(b.survey),
      asCell(b.docNo),
      asCell(b.nondhNo),
      b.vigat,
      b.remarks,
      b.seller,
      b.grandTotal,
    ]);
    const blob = buildJantriXlsxBlob([REGISTER_HEAD, ...rows], calcResult.billRows);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bill-register-${getTodayDateString()}.xlsx`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Downloaded Excel (.xlsx) with ${savedBills.length} bill(s)`);
  };

  const filteredBills = useMemo(() => {
    const q = registerSearch.trim().toLowerCase();
    if (!q) return savedBills;
    return savedBills.filter((b) =>
      `${b.billNo} ${b.buyer} ${b.seller} ${b.village} ${b.survey} ${b.vigat}`
        .toLowerCase()
        .includes(q)
    );
  }, [savedBills, registerSearch]);

  const inputBaseCls =
    'h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm sm:text-[15px] text-slate-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800';
  const inputCls = `w-full ${inputBaseCls}`;
  const labelCls = 'mb-1.5 block text-xs sm:text-[13px] font-semibold leading-snug text-slate-700 dark:text-slate-200';

  return (
    <div className="space-y-5">
      {/* Print-only isolation rules so only #jantri-formal-bill prints cleanly on A4 */}
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          body { background: #fff !important; }
          body * { visibility: hidden !important; }
          header, footer, aside, nav, .no-print { display: none !important; }
          main, .jantri-print-container { padding: 0 !important; margin: 0 !important; max-width: none !important; border: 0 !important; box-shadow: none !important; }
          #jantri-formal-bill, #jantri-formal-bill * { visibility: visible !important; }
          #jantri-formal-bill {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            border: 1px solid #cbd5e1 !important;
            max-width: none !important;
            padding: 14px !important;
            margin: 0 !important;
            box-shadow: none !important;
            font-size: 12px !important;
            background: #fff !important;
          }
          #jantri-formal-bill tr, #jantri-formal-bill .sign-block { break-inside: avoid; }
        }
      `}</style>

      {/* Top Suite Header, Exclusive Source Switch & Navigation */}
      <div className="no-print flex flex-col gap-4 rounded-2xl border border-emerald-900/30 bg-slate-900 p-4 text-white shadow-md sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                Gujarat Jantri &amp; Deed Billing Suite
              </h1>
              <span className="rounded-full border border-emerald-700/60 bg-emerald-900/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                24 Districts · ASR 2011 / 2023
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300 sm:text-[13px]">
              Choose one source (Jantri OR Lease) to calculate valuation and generate the Deed Bill
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {/* Section Selector Dropdown */}
          <select
            aria-label="Section"
            value={billSource}
            onChange={(e) => handleSelectBillSource(e.target.value as 'jantri' | 'lease' | 'na' | 'loan')}
            className="w-full shrink-0 rounded-xl border-2 border-emerald-600 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 shadow-sm outline-none transition focus:ring-2 focus:ring-emerald-500/40 sm:w-auto sm:min-w-[200px]"
          >
            <option value="" hidden>
              વિભાગ પસંદ કરો
            </option>
            <option value="jantri" className="bg-slate-800 text-white">
              Jantri (જંત્રી)
            </option>
            <option value="lease" className="bg-slate-800 text-white">
              Lease (ભાડાપટ્ટો)
            </option>
            <option value="na" className="bg-slate-800 text-white">
              NA Duty (બિનખેતી)
            </option>
            <option value="loan" className="bg-slate-800 text-white">
              Mortgage / Loan (ગીરોખત)
            </option>
          </select>

          <div className="flex flex-1 flex-wrap items-center gap-1.5 rounded-xl bg-slate-800/80 p-1.5">
          {billSource === 'jantri' && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('search')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
                  activeTab === 'search'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
                }`}
              >
                <Search className="h-3.5 w-3.5" />
                <span>1. Jantri Finder (જંત્રી ભાવ)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('calc')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
                  activeTab === 'calc'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>2. Calculator (કેલ્ક્યુલેટર)</span>
              </button>
            </>
          )}
          {billSource === 'lease' && (
            <button
              type="button"
              onClick={() => setActiveTab('lease')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
                activeTab === 'lease'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>1. Lease Calculator (ભાડાપટ્ટો)</span>
            </button>
          )}
          {billSource === 'na' && (
            <button
              type="button"
              onClick={() => setActiveTab('na')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
                activeTab === 'na'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" />
              <span>NA Duty (બિનખેતી)</span>
            </button>
          )}
          {billSource === 'loan' && (
            <button
              type="button"
              onClick={() => setActiveTab('loan')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
                activeTab === 'loan'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Mortgage / Loan (ગીરોખત)</span>
            </button>
          )}
          {(billSource === 'jantri' || billSource === 'lease') && (
            <button
              type="button"
              onClick={() => setActiveTab('bill')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
                activeTab === 'bill'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{billSource === 'jantri' ? '3. Bill (બિલ)' : '2. Bill (બિલ)'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
              activeTab === 'register'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Bill Register (રજિસ્ટર)</span>
            <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-bold text-slate-900">
              {savedBills.length}
            </span>
          </button>
          </div>
        </div>
      </div>

      {/* Toast confirmation */}
      {toast && (
        <div className="no-print flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* TAB 1: JANTRI FINDER (24 DISTRICTS + AMC + NAGARPALIKA) */}
      {activeTab === 'search' && (
        <div className="no-print space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <span className="inline-block h-5 w-1.5 rounded-full bg-emerald-600" />
                  Gujarat Jantri Rate Finder (ગુજરાત જંત્રી ભાવ શોધક)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Search 2011 Base Jantri &amp; instant 2023 (×2) rates across 24 districts. Click any card to auto-fill the Calculator.
                </p>
              </div>
              <button
                type="button"
                onClick={resetFinderFilters}
                className="inline-flex items-center gap-1.5 self-start rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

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
                  {LAND_MODES.filter((m) => m.id !== 'amc' || Boolean(AMC_NAMES[district])).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id === 'amc' ? `${AMC_NAMES[district]} (AMC ઝોન)` : m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>
                  {isZoneMode ? 'Search Town / Zone (શહેર / ઝોન શોધો)' : 'Search Village Name (ગામ શોધો)'}
                </label>
                <input
                  className={inputCls}
                  value={villageQuery}
                  onChange={(e) => {
                    setVillageQuery(e.target.value);
                    setLimit(30);
                  }}
                  placeholder={isZoneMode ? 'Type town/zone name...' : 'Type village name (all talukas)...'}
                />
              </div>

              {!isZoneMode && (
                <div>
                  <label className={labelCls}>Taluka (તાલુકો)</label>
                  <select
                    className={inputCls}
                    value={selectedTaluka}
                    disabled={Boolean(villageQuery.trim())}
                    onChange={(e) => setSelectedTaluka(e.target.value)}
                  >
                    {talukas.map((t) => (
                      <option key={t} value={t}>
                        {TGU[t] ? `${t} (${TGU[t]})` : t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className={labelCls}>
                  {isZoneMode ? 'Town / Zone (શહેર / ઝોન)' : 'Village (ગામ)'}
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
                <label className={labelCls}>Survey / Block No. (સર્વે / બ્લોક નં.)</label>
                <input
                  className={inputCls}
                  value={surveyQuery}
                  onChange={(e) => {
                    setSurveyQuery(e.target.value);
                    setLimit(30);
                  }}
                  placeholder="e.g. 143, 12/1, Zone A..."
                />
              </div>

              {!isZoneMode && (
                <div>
                  <label className={labelCls}>Road category (પ્રકાર)</label>
                  <select
                    className={inputCls}
                    value={roadFilter}
                    onChange={(e) => {
                      setRoadFilter(e.target.value);
                      setLimit(30);
                    }}
                  >
                    <option value="">All categories</option>
                    <option value="0">General (સામાન્ય)</option>
                    <option value="1">District road</option>
                    <option value="2">National / state highway</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* 2023 Jantri GR Notice */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            <b>અદ્યતન જંત્રી · Updated Jantri (15/04/2023 થી અમલમાં):</b> ASR 2011 ભાવ × ગુણાંક — જમીન / ખેતી / બિનખેતી / દુકાન <b>×2</b>, ફ્લેટ <b>×1.8</b>, ઓફિસ <b>×1.5</b> (GR No. STP-122023-20-H.1, તા. 13/04/2023). Verify on GARVI before registration.
          </div>

          {loadingData ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              <span>Loading Jantri dataset…</span>
            </div>
          ) : dataError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {dataError}
            </div>
          ) : (
            <>
              {district === 'vd' && isZoneMode && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>વડોદરા શહેર (VMC) ના ભાવ સામેલ નથી, ફક્ત નગરપાલિકા વિસ્તાર છે. · Vadodara city (VMC) rates are not included; Nagarpalika areas only.</span>
                </div>
              )}
              {district === 'dg' && isZoneMode && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>ડાંગ માટે નગરપાલિકા ઝોન ફાઈલ મળી નથી. · No Nagarpalika Zones file was provided for Dangs.</span>
                </div>
              )}

              {/* Gamtal quick cards for NA mode */}
              {mode === 'na' && !surveyQuery.trim() && searchResults.gamtal.length > 0 && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <span className="inline-block rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                    ગામતળ · Gamtal (village site)
                  </span>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {searchResults.gamtal.map((rateVal, idx) => {
                      const label = [
                        'ગામતળ રહેણાંક · Gamtal residential',
                        'ગામતળ વાણિજય · Gamtal commercial',
                      ][idx];
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => applyRateToCalculator(Number(rateVal), label, 2, 'Gamtal')}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/70"
                        >
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{label}</div>
                          <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                            ₹{inr(Number(rateVal))} <span className="text-[11px] font-normal">/ ચો.મી. · sq.m</span>
                          </div>
                          <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                            ₹{inr(Math.round(Number(rateVal) * 2))}{' '}
                            <span className="text-[11px] font-semibold">જંત્રી · Jantri 2023 ×2</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {searchResults.emptyNa && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  The source file lists no survey entries for this village.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400" aria-live="polite">
                  {currentVillageName || 'Selected Area'}: {searchResults.rows.length} જંત્રી ભાવ એન્ટ્રી · Jantri rate entries
                </p>
                {getPdfUrl() && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openPdfViewer()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <FileText className="h-3.5 w-3.5 text-rose-500" />
                      <span>Preview Source PDF</span>
                    </button>
                    <a
                      href={getPdfUrl()!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-600"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Full PDF</span>
                    </a>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {searchResults.rows.slice(0, limit).map(({ entry, matchType }, idx) => {
                  const surveyText = String(isZoneMode ? entry[2] : entry[0]);
                  const pageNo = String(entry[isZoneMode ? 4 : 3] || '');
                  const naFlag = mode === 'na' ? Number(entry[4] || 0) : 0;
                  const townCols = isZoneMode ? getTownColumns(entry[1] as (number | null)[]) : null;
                  const unknown = (isZoneMode && !townCols?.indices) || (!isZoneMode && naFlag === 2);

                  const firstSurvey = surveyQuery.trim() || surveyText.split(',')[0].replace(/\.$/, '').trim();

                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                      <span className="inline-block rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                        {isZoneMode
                          ? `ઝોન · Zone ${entry[0]} | ${String(entry[3]).replace('City Survey No', 'સિટી સર્વે નં. · City Survey No')}`
                          : ROAD[Number(entry[2])] || ''}
                      </span>

                      {(unknown || naFlag === 1 || matchType === 'range' || pageNo) && (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-700 dark:text-amber-300">
                          <span>
                            {unknown && 'કૉલમ ઓળખી શકાતી નથી, મૂળ PDF તપાસો. · Columns cannot be identified. Check original PDF. '}
                            {!unknown && isZoneMode && mode !== 'amc' && district !== 'mh' && 'Column names were reconstructed. Check against original PDF. '}
                            {!unknown && mode === 'na' && naFlag === 1 && 'A column is blank in the source; names are inferred. '}
                            {matchType === 'range' && 'Matched inside a "TO" range: please verify. '}
                          </span>
                          {pageNo && getPdfUrl(pageNo) && (
                            <span className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openPdfViewer(pageNo)}
                                className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300"
                              >
                                <FileText className="h-3 w-3" />
                                <span>View PDF Page {pageNo}</span>
                              </button>
                              <a
                                href={getPdfUrl(pageNo)!}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>New Tab</span>
                              </a>
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {(entry[1] as unknown[]).map((val, colIdx) => {
                          if (val == null) return null;
                          if (isZoneMode) {
                            const numVal = Number(val);
                            const mappedIdx = townCols?.indices ? townCols.indices[colIdx] : colIdx;
                            const colLabel = unknown ? `આંકડો · Figure ${colIdx + 1}` : COL[mode][mappedIdx];
                            const multVal = unknown ? 2 : MULT[mode][mappedIdx] || 2;
                            return (
                              <button
                                key={colIdx}
                                type="button"
                                disabled={unknown}
                                onClick={() => !unknown && applyRateToCalculator(numVal, colLabel, multVal, firstSurvey)}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left transition hover:border-emerald-500 disabled:cursor-default dark:border-slate-700 dark:bg-slate-800/70"
                              >
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">{colLabel}</div>
                                <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                  ₹{inr(numVal)} <span className="text-[11px] font-normal">/ sq.m</span>
                                </div>
                                <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                                  ₹{inr(Math.round(numVal * multVal))}{' '}
                                  <span className="text-[11px] font-semibold">2023 ×{multVal}</span>
                                </div>
                                {sqMetres > 0 && (
                                  <div className="text-[11px] text-slate-500">
                                    Est: ₹{inr(Math.round(sqMetres * numVal * multVal))}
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
                                onClick={() => applyRateToCalculator(tuple[1], colLabel, 2, firstSurvey)}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/70"
                              >
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">{colLabel}</div>
                                <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                  ₹{inr(tuple[1])} <span className="text-[11px] font-normal">/ sq.m</span>
                                </div>
                                <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                                  ₹{inr(Math.round(tuple[1] * 2))}{' '}
                                  <span className="text-[11px] font-semibold">2023 ×2</span>
                                </div>
                              </button>
                            );
                          }

                          const naNum = Number(val);
                          const naLabel = naFlag === 2 ? `આંકડો · Figure ${colIdx + 1}` : COL.na[colIdx];
                          return (
                            <button
                              key={colIdx}
                              type="button"
                              disabled={naFlag === 2}
                              onClick={() => naFlag !== 2 && applyRateToCalculator(naNum, naLabel, 2, firstSurvey)}
                              className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left transition hover:border-emerald-500 disabled:cursor-default dark:border-slate-700 dark:bg-slate-800/70"
                            >
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">{naLabel}</div>
                              <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                ₹{inr(naNum)} <span className="text-[11px] font-normal">/ sq.m</span>
                              </div>
                              <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                                ₹{inr(Math.round(naNum * 2))}{' '}
                                <span className="text-[11px] font-semibold">2023 ×2</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {surveyText && (
                        <div className="mt-3 max-h-24 overflow-auto break-words rounded-lg bg-slate-50 p-2 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                          <b>સર્વે નંબર · Survey nos:</b> {surveyText}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {searchResults.rows.length > limit && (
                <button
                  type="button"
                  onClick={() => setLimit((l) => l + 30)}
                  className="w-full rounded-xl bg-slate-100 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                >
                  વધુ બતાવો · Show more ({searchResults.rows.length - limit} remaining)
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: CALCULATOR & LIVE SPLIT-VIEW BILL */}
      {activeTab === 'calc' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {/* LEFT PANE: Collapsible Form Sections */}
          <div className="no-print space-y-4">
            {/* Section C: Land Value & Deed Calculator */}
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOpenCalcSection((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-xs font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    C
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Land Value &amp; Deed Calculator
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      જમીન મૂલ્ય, મલ્ટી-રેટ અને દસ્તાવેજ ખર્ચ
                    </p>
                  </div>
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
                      <label className={labelCls}>Area unit (એકમ)</label>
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
                      <label className={labelCls}>Jantri Rate, ₹ per sq. m</label>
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
                      <label className={labelCls}>Multiply rate by (ગુણાંક)</label>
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

                  {/* Extra Jantri Rate Rows */}
                  {extraRates.length > 0 && (
                    <div className="space-y-2.5">
                      {extraRates.map((row) => (
                        <div
                          key={row.id}
                          className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-800/50"
                        >
                          <div>
                            <label className={labelCls}>Area (Sq.m)</label>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              className={inputCls}
                              value={row.area}
                              onChange={(e) => updateExtraRateRow(row.id, 'area', e.target.value)}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Rate ₹/sq.m</label>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              className={inputCls}
                              value={row.rate}
                              onChange={(e) => updateExtraRateRow(row.id, 'rate', e.target.value)}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Multiplier</label>
                            <select
                              className={inputCls}
                              value={row.mult}
                              onChange={(e) => updateExtraRateRow(row.id, 'mult', e.target.value)}
                            >
                              <option value="2">×2</option>
                              <option value="1.8">×1.8</option>
                              <option value="1.5">×1.5</option>
                              <option value="1">×1</option>
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeExtraRateRow(row.id)}
                            className="text-right text-xs font-semibold text-rose-600 sm:col-span-3"
                          >
                            ✕ કાઢી નાખો · Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={addExtraRateRow}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-emerald-600 bg-emerald-50 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>બીજો જંત્રી ભાવ ઉમેરો · Add another jantri rate</span>
                  </button>

                  <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Agreed deal price ₹ (optional — uses higher of Jantri or Deal)</label>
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
                        <div className="mb-1 flex items-center justify-between gap-1">
                          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Stamp duty %
                          </label>
                          <div className="flex gap-1">
                            {['4.9', '3.9'].map((pct) => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => {
                                  setLeaseBill(null);
                                  setStampDutyPct(pct);
                                }}
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold transition ${
                                  stampDutyPct === pct && !leaseBill
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                }`}
                              >
                                {pct}%
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          className={inputCls}
                          value={stampDutyPct}
                          onChange={(e) => {
                            setLeaseBill(null);
                            setStampDutyPct(e.target.value);
                          }}
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex items-center justify-between gap-1">
                          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Reg. fee %
                          </label>
                          <div className="flex gap-1">
                            {['1.2', '1.0', '0'].map((pct) => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => {
                                  setLeaseBill(null);
                                  setRegFeePct(pct);
                                }}
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold transition ${
                                  regFeePct === pct && !leaseBill
                                    ? 'border-amber-600 bg-amber-500 text-white'
                                    : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                }`}
                              >
                                {pct}%
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          className={inputCls}
                          value={regFeePct}
                          onChange={(e) => {
                            setLeaseBill(null);
                            setRegFeePct(e.target.value);
                          }}
                        />
                      </div>

                      <div>
                        <label className={labelCls}>Service / Documentation fee ₹</label>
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

            {/* Section D: Construction Value (2023) */}
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOpenConstSection((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-xs font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    D
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Construction Value (બાંધકામ મૂલ્ય ૨૦૨૩)
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {constOn ? `Added: ₹${inr(calcResult.constValue)}` : 'Optional · Click to add construction valuation'}
                    </p>
                  </div>
                </div>
                {openConstSection ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>

              {openConstSection && (
                <div className="space-y-3 border-t border-slate-100 p-5 dark:border-slate-800">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={constOn}
                      onChange={(e) => setConstOn(e.target.checked)}
                    />
                    <span>Add construction to bill (બાંધકામ ઉમેરો)</span>
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Structure (બાંધકામ પ્રકાર)</label>
                      <select
                        className={inputCls}
                        value={constType}
                        onChange={(e) => setConstType(e.target.value as ConstType)}
                      >
                        {CONST_TYPES.map((ct) => (
                          <option key={ct.id} value={ct.id}>
                            {ct.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Location (વિસ્તાર)</label>
                      <select
                        className={inputCls}
                        value={constZone}
                        onChange={(e) => setConstZone(e.target.value as ConstZone)}
                      >
                        <option value="urban">શહેરી વિસ્તાર (Urban)</option>
                        <option value="rural">ગ્રામ્ય વિસ્તાર (Rural)</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Construction Area (ક્ષેત્રફળ)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={inputCls}
                        value={constArea}
                        onChange={(e) => setConstArea(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Area Unit (એકમ)</label>
                      <select
                        className={inputCls}
                        value={constUnit}
                        onChange={(e) => setConstUnit(e.target.value)}
                      >
                        <option value="1">Sq. Metre (ચો. મીટર)</option>
                        <option value="0.092903">Sq. Foot (ચો. ફૂટ)</option>
                        <option value="0.836127">Var / Sq. Yard (વાર)</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Status (સ્થિતિ)</label>
                      <select
                        className={inputCls}
                        value={constStage}
                        onChange={(e) => setConstStage(e.target.value)}
                      >
                        <option value="100">Complete (પૂર્ણ બાંધકામ) 100%</option>
                        <option value="50">Incomplete, no slab (સ્લેબ વગર) 50%</option>
                        <option value="70">Incomplete, with slab (સ્લેબ સાથે) 70%</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Age in Years (ઉંમર, વર્ષ)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={inputCls}
                        value={constAge}
                        onChange={(e) => setConstAge(e.target.value)}
                      />
                    </div>
                  </div>

                  {constOn && (
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {calcResult.constSqm.toFixed(2)} Sq.m × ₹{inr(calcResult.constRate)} × {calcResult.constStageNum}% − {calcResult.constDepPct}% depreciation = ₹{inr(calcResult.constValue)}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Section B: Property & Party Details — shown in Bill tab */}
          </div>

          {/* RIGHT PANE: Sticky Live Valuation Summary + View Bill Button */}
          <div className="no-print space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-white shadow-md sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Live Valuation &amp; Bill Summary
                </span>
                <span className="rounded-full bg-emerald-900/90 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                  {calcResult.areaSqm.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Sq.m
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                <div className="rounded-xl bg-slate-800/80 p-2.5">
                  <div className="text-[11px] text-slate-400">Jantri Value</div>
                  <div className="mt-0.5 text-sm font-bold text-white">₹{inr(calcResult.jantriValue)}</div>
                </div>
                <div className="rounded-xl bg-slate-800/80 p-2.5">
                  <div className="text-[11px] text-slate-400">Taxable Value</div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-300">₹{inr(calcResult.baseAmount)}</div>
                </div>
                <div className="rounded-xl bg-slate-800/80 p-2.5">
                  <div className="text-[11px] text-slate-400">Stamp Duty</div>
                  <div className="mt-0.5 text-sm font-bold text-white">₹{inr(calcResult.duty)}</div>
                </div>
                <div className="rounded-xl bg-slate-800/80 p-2.5">
                  <div className="text-[11px] text-slate-400">Reg. Fee</div>
                  <div className="mt-0.5 text-sm font-bold text-white">₹{inr(calcResult.reg)}</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/80 pt-3">
                <div className="text-xs">
                  <span className="text-slate-400">Total Bill:</span>
                  <span className="ml-1 font-bold text-white">₹{inr(calcResult.total)}</span>
                  <span className="ml-3 text-slate-400">Advance:</span>
                  <span className="ml-1 font-semibold text-emerald-300">₹{inr(calcResult.adv)}</span>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-amber-300">
                    {calcResult.adv > calcResult.total ? 'Refundable' : 'Net Balance Payable'}
                  </span>
                  <span className="text-lg font-extrabold text-amber-400">
                    {calcResult.hasBill ? `₹${inr(calcResult.balance)}` : '₹0'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveTab('bill');
                if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full rounded-xl bg-emerald-800 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              બિલ જુઓ / View Bill →
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: BILL (બિલ / BILL — Side-by-side Form & Live Formal Bill Preview) */}
      {activeTab === 'bill' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="no-print space-y-4">
            {/* Section A: Bill, Property & Party Details */}
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOpenPropertySection((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-xs font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    A
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Bill, Property &amp; Party Details
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      બિલ, મિલકત અને પક્ષકારની વિગત
                    </p>
                  </div>
                </div>
                {openPropertySection ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>

              {openPropertySection && (
                <div className="space-y-4 border-t border-slate-100 p-5 dark:border-slate-800">
                  {myProperties.length > 0 && (
                    <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                      <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-300">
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
                      <label className={labelCls}>
                        Bill No. (બિલ નં.) <span className="text-red-600">*</span>
                      </label>
                      <input id="bill-no-input" className={inputCls} value={billNo} onChange={(e) => setBillNo(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Bill Date (તારીખ) <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="bill-date-input"
                        type="date"
                        className={inputCls}
                        value={billDate}
                        onChange={(e) => setBillDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Advance Received ₹ (એડવાન્સ જમા)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={inputCls}
                        value={advance}
                        onChange={(e) => setAdvance(e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.district}
                          onChange={(e) => setPrintFields((p) => ({ ...p, district: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>District (જિલ્લો)</span>
                      </label>
                      <input className={inputCls} value={propDistrict} onChange={(e) => setPropDistrict(e.target.value)} placeholder="e.g. Mahesana (મહેસાણા)" />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.taluka}
                          onChange={(e) => setPrintFields((p) => ({ ...p, taluka: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>Taluka (તાલુકો)</span>
                      </label>
                      <input className={inputCls} value={propTaluka} onChange={(e) => setPropTaluka(e.target.value)} placeholder="e.g. Kadi (કડી)" />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.village}
                          onChange={(e) => setPrintFields((p) => ({ ...p, village: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>Village / Town (ગામ / શહેર)</span>
                      </label>
                      <input className={inputCls} value={propVillage} onChange={(e) => setPropVillage(e.target.value)} placeholder="e.g. Thol (થોળ)" />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.survey}
                          onChange={(e) => setPrintFields((p) => ({ ...p, survey: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>Survey / Plot No. (સર્વે / પ્લોટ નં.)</span>
                      </label>
                      <input className={inputCls} value={propSurvey} onChange={(e) => setPropSurvey(e.target.value)} placeholder="e.g. 142/1" />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.docNo}
                          onChange={(e) => setPrintFields((p) => ({ ...p, docNo: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>Document No. (દસ્તાવેજ નં.)</span>
                      </label>
                      <input className={inputCls} value={docNo} onChange={(e) => setDocNo(e.target.value)} placeholder="e.g. 4521/2026" />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.nondhNo}
                          onChange={(e) => setPrintFields((p) => ({ ...p, nondhNo: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>Nondh No. (નોંધ નં.)</span>
                      </label>
                      <input className={inputCls} value={nondhNo} onChange={(e) => setNondhNo(e.target.value)} placeholder="e.g. 8892" />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.vigat}
                          onChange={(e) => setPrintFields((p) => ({ ...p, vigat: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>Vigat / Deed Type (વિગત)</span>
                      </label>
                      <select
                        className={inputCls}
                        value={
                          customVigatMode || !DEED_TYPES.some((d) => d.value !== 'OTHER' && d.value === vigat)
                            ? 'OTHER'
                            : vigat
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'OTHER') {
                            setCustomVigatMode(true);
                            if (DEED_TYPES.some((d) => d.value !== 'OTHER' && d.value === vigat)) {
                              setVigat('');
                            }
                          } else {
                            setCustomVigatMode(false);
                            setVigat(val);
                          }
                        }}
                      >
                        {DEED_TYPES.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                      {(customVigatMode || !DEED_TYPES.some((d) => d.value !== 'OTHER' && d.value === vigat)) && (
                        <input
                          className={`${inputCls} mt-2`}
                          value={vigat}
                          onChange={(e) => setVigat(e.target.value)}
                          placeholder="દસ્તાવેજનો પ્રકાર લખો / Type deed name"
                        />
                      )}
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.remarks}
                          onChange={(e) => setPrintFields((p) => ({ ...p, remarks: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>Remarks (શેરો)</span>
                      </label>
                      <input className={inputCls} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.seller}
                          onChange={(e) => setPrintFields((p) => ({ ...p, seller: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>લખી આપનાર (Seller Name)</span>
                      </label>
                      <input className={inputCls} value={seller} onChange={(e) => setSeller(e.target.value)} placeholder="Seller full name" />
                    </div>
                    <div>
                      <label className={`${labelCls} flex items-center gap-1.5`}>
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 accent-emerald-600"
                          checked={printFields.buyer}
                          onChange={(e) => setPrintFields((p) => ({ ...p, buyer: e.target.checked }))}
                          title="બિલમાં છાપો / Print on bill"
                        />
                        <span>લખી લેનાર (Buyer Name)</span>
                      </label>
                      <input className={inputCls} value={buyer} onChange={(e) => setBuyer(e.target.value)} placeholder="Buyer full name" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Firm Details (Collapsible) */}
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOpenFirmSection((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    B
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Firm Letterhead Details (પેઢીની વિગત)
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {firmName || 'Auto-filled from vendor profile'}
                    </p>
                  </div>
                </div>
                {openFirmSection ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>

              {openFirmSection && (
                <div className="grid grid-cols-1 gap-3 border-t border-slate-100 p-5 sm:grid-cols-2 dark:border-slate-800">
                  <div className="sm:col-span-2">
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
                </div>
              )}
            </div>

            {/* Section F: Bill Options */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-xs font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                  F
                </span>
                <span>Bill Options (બિલ સેટિંગ્સ)</span>
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Bill language (બિલની ભાષા)</label>
                  <select
                    className={inputCls}
                    value={billLang}
                    onChange={(e) => setBillLang(e.target.value as BillLang)}
                  >
                    <option value="gu">ગુજરાતી (Gujarati)</option>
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

          {/* Right Sticky Column: Action Toolbar + Live Formal Bill Preview */}
          <div className="space-y-4 lg:sticky lg:top-24">

            {/* Action Toolbar */}
            <div className="no-print flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!calcResult.hasBill}
                onClick={handleSaveBillToRegister}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save to Register</span>
              </button>
              <button
                type="button"
                disabled={!calcResult.hasBill}
                onClick={() => setBillPdfPreview(true)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2.5 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview PDF</span>
              </button>
              <button
                type="button"
                disabled={!calcResult.hasBill}
                onClick={() => {
                  if (requireBill()) window.print();
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / PDF</span>
              </button>
              <button
                type="button"
                disabled={!calcResult.hasBill}
                onClick={handleShareWhatsApp}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </button>
            </div>

            {/* Formal White-Paper Bill Preview */}
            {!calcResult.hasBill ? (
              <div className="no-print flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
                <Calculator className="h-8 w-8 text-slate-400" />
                <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Live Bill Preview
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Enter area and rate, construction details, a deal price, or lease terms to generate the bill.
                </p>
              </div>
            ) : (
              <div
                className={
                  billPdfPreview
                    ? 'fixed inset-0 z-[2000] flex flex-col bg-slate-900/90 p-3 backdrop-blur-sm sm:p-6'
                    : ''
                }
              >
                {billPdfPreview && (
                  <div className="no-print mx-auto mb-3 flex w-full max-w-[820px] items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white shadow-lg">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-amber-400" />
                      <span className="truncate text-sm font-bold">
                        Bill PDF Preview — {billNo.trim() || 'Draft'}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (requireBill()) window.print();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Print / Save PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBillPdfPreview(false)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
                        aria-label="Close Bill PDF Preview"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
                <div className={billPdfPreview ? 'flex-1 overflow-y-auto pb-6' : ''}>
                  <div
                    id="jantri-formal-bill"
                    lang={billLang}
                    className={`rounded-2xl border border-slate-300 bg-white p-6 text-sm text-slate-900 shadow-md sm:p-8 ${
                      billPdfPreview ? 'mx-auto min-h-[297mm] max-w-[210mm] shadow-2xl' : ''
                    }`}
                  >
                {/* Letterhead */}
                <div className="mb-4 border-b-4 border-double border-emerald-900 pb-4 text-center">
                  <div className="mb-1 text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                    TRUEBHUMI.IN &bull; GUJARAT REAL ESTATE &amp; LEGAL BILLING
                  </div>
                  <h3 className="font-serif text-xl font-extrabold leading-tight text-slate-900 sm:text-2xl">
                    {firmName.trim() || calcResult.L.firm}
                  </h3>
                  {(firmAddr.trim() || firmMob.trim()) && (
                    <p className="mt-1 text-xs text-slate-600">
                      {firmAddr.trim()}
                      {firmAddr.trim() && firmMob.trim() ? ' | ' : ''}
                      {firmMob.trim() ? `Mo: +91 ${firmMob.trim()}` : ''}
                    </p>
                  )}
                </div>

                {/* Bill Title & Meta */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-800">{calcResult.kind}</span>
                  <div className="flex items-center gap-4 text-slate-700">
                    <span>
                      <strong>{calcResult.L.no}:</strong> {billNo.trim() || '______'}
                    </span>
                    <span>
                      <strong>{calcResult.L.date}:</strong> {calcResult.formattedDate || '______'}
                    </span>
                  </div>
                </div>

                {/* Party & Property Grid */}
                <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                  <div className="space-y-1">
                    {printFields.buyer && (
                      <p>
                        <span className="text-slate-500">
                          {billLang === 'gu' ? 'લખી લેનાર:' : 'Buyer / Client:'}
                        </span>{' '}
                        <strong className="text-slate-900">{buyer.trim() || '-'}</strong>
                      </p>
                    )}
                    {printFields.seller && (
                      <p>
                        <span className="text-slate-500">{calcResult.L.seller}:</span>{' '}
                        <strong className="text-slate-900">{seller.trim() || '-'}</strong>
                      </p>
                    )}
                    {(printFields.vigat || printFields.remarks) && (
                      <p>
                        <span className="text-slate-500">
                          {billLang === 'gu' ? 'દસ્તાવેજ પ્રકાર:' : 'Deed Type (Vigat):'}
                        </span>{' '}
                        {printFields.vigat && (
                          <strong>{vigat.trim() || 'મિલ્કત ફેરખત/વેચાણ (Conveyance/Sale)'}</strong>
                        )}
                        {printFields.remarks && remarks.trim() ? ` (${remarks.trim()})` : ''}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    {(printFields.village || printFields.taluka || printFields.district) && (
                      <p>
                        <span className="text-slate-500">
                          {billLang === 'gu' ? 'મિલકતની વિગત:' : 'Property Location:'}
                        </span>{' '}
                        <strong className="text-slate-900">
                          {[
                            printFields.village ? propVillage.trim() : '',
                            printFields.taluka ? propTaluka.trim() : '',
                            printFields.district ? propDistrict.trim() : '',
                          ]
                            .filter(Boolean)
                            .join(', ') || '-'}
                        </strong>
                      </p>
                    )}
                    {printFields.survey && (
                      <p>
                        <span className="text-slate-500">{calcResult.L.sn}:</span>{' '}
                        <strong>{propSurvey.trim() || '-'}</strong>
                      </p>
                    )}
                    {printFields.docNo && (
                      <p>
                        <span className="text-slate-500">
                          {billLang === 'gu' ? 'દસ્તાવેજ નં.:' : 'Document No.:'}
                        </span>{' '}
                        <strong>{docNo.trim() || '-'}</strong>
                      </p>
                    )}
                    {printFields.nondhNo && (
                      <p>
                        <span className="text-slate-500">
                          {billLang === 'gu' ? 'નોંધ નં.:' : 'Nondh No.:'}
                        </span>{' '}
                        <strong>{nondhNo.trim() || '-'}</strong>
                      </p>
                    )}
                  </div>
                </div>

                {/* 3-Box Valuation Strip */}
                <div className="mb-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg border border-slate-200 p-2">
                    <span className="block text-[10px] text-slate-500">{calcResult.L.area}</span>
                    <strong className="text-slate-900">
                      {calcResult.areaSqm.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Sq.m
                    </strong>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2">
                    <span className="block text-[10px] text-slate-500">{calcResult.L.jantri}</span>
                    <strong className="text-slate-900">₹{inr(calcResult.jantriValue)}</strong>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2">
                    <span className="block text-[10px] text-emerald-900">{calcResult.L.base}</span>
                    <strong className="text-emerald-900">₹{inr(calcResult.baseAmount)}</strong>
                  </div>
                </div>

                {constOn && (
                  <p className="mb-3 text-xs text-slate-700">
                    {billLang === 'gu' ? 'જમીન મૂલ્ય' : 'Land Value'} (×{multiplier}):{' '}
                    <strong>₹{inr(calcResult.landValue)}</strong> +{' '}
                    {billLang === 'gu' ? 'બાંધકામ મૂલ્ય' : 'Construction Value'}:{' '}
                    <strong>₹{inr(calcResult.constValue)}</strong> ({calcResult.constSqm.toFixed(2)} Sq.m × ₹
                    {inr(calcResult.constRate)}, {calcResult.constStageNum}%,{' '}
                    {billLang === 'gu' ? 'ઘસારો' : 'dep.'} {calcResult.constDepPct}%)
                  </p>
                )}

                {calcResult.parsedExtras.length > 0 && (
                  <div className="mb-3 space-y-0.5 text-xs text-slate-700">
                    {[
                      {
                        area: calcResult.mainSqm,
                        rate: Number(rateInput) || 0,
                        mult: Number(multiplier) || 1,
                        value: Math.round(calcResult.mainSqm * (Number(rateInput) || 0) * (Number(multiplier) || 1)),
                      },
                      ...calcResult.parsedExtras,
                    ].map((e, idx) => (
                      <div key={idx}>
                        {billLang === 'gu' ? 'જંત્રી ભાવ' : 'Jantri rate'} {idx + 1}:{' '}
                        {e.area.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Sq.m × ₹{inr(e.rate)} × {e.mult} ={' '}
                        <strong>₹{inr(e.value)}</strong>
                      </div>
                    ))}
                  </div>
                )}

                {/* 2-Column Financial Table */}
                <table className="mb-4 w-full border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="rounded-tl-lg px-3 py-2 text-left font-semibold">
                        {billLang === 'gu' ? 'વિગત (Particulars)' : 'Particulars'}
                      </th>
                      <th className="w-36 rounded-tr-lg px-3 py-2 text-right font-semibold">
                        {calcResult.L.amt}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 border-x border-b border-slate-200">
                    {calcResult.govItems.map((item, i) => (
                      <tr key={`g-${i}`}>
                        <td className="px-3 py-2">{item.label}</td>
                        <td className="px-3 py-2 text-right font-medium whitespace-nowrap">
                          ₹{inr(item.amount)}
                        </td>
                      </tr>
                    ))}
                    {calcResult.profItems.map((item, i) => (
                      <tr key={`p-${i}`}>
                        <td className="px-3 py-2">{item.label}</td>
                        <td className="px-3 py-2 text-right font-medium whitespace-nowrap">
                          ₹{inr(item.amount)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td className="px-3 py-2">
                        {billLang === 'gu' ? 'કુલ બિલ રકમ' : 'Grand Total'}
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">₹{inr(calcResult.total)}</td>
                    </tr>
                    {calcResult.adv > 0 && (
                      <tr>
                        <td className="px-3 py-2 text-emerald-700">{calcResult.L.adv}</td>
                        <td className="px-3 py-2 text-right font-medium text-emerald-700 whitespace-nowrap">
                          - ₹{inr(calcResult.adv)}
                        </td>
                      </tr>
                    )}
                    <tr className="bg-emerald-50 text-sm font-extrabold text-emerald-900 sm:text-base">
                      <td className="px-3 py-2.5">
                        {calcResult.adv > calcResult.total ? calcResult.L.refund : calcResult.L.due}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        ₹{inr(calcResult.balance)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Amount in Words */}
                <div className="mb-6 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs">
                  <span className="font-semibold text-amber-900">
                    {billLang === 'gu' ? 'અંકે રૂપિયા:' : 'Amount in Words:'}
                  </span>{' '}
                  <span className="italic text-slate-800">{calcResult.wordsText}</span>
                </div>

                {/* Disclaimer & Signature */}
                <div className="sign-block flex items-end justify-between gap-4 border-t border-slate-200 pt-4">
                  <p className="max-w-[62%] text-[10px] leading-relaxed text-slate-500">
                    {calcResult.L.note}
                  </p>
                  <div className="text-center">
                    <div className="h-10" />
                    <div className="border-t border-slate-400 px-4 pt-1 text-xs font-semibold text-slate-900">
                      {calcResult.L.auth}
                    </div>
                  </div>
                </div>
                </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BILL REGISTER */}
      {activeTab === 'register' && (
        <div className="no-print space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <span className="inline-block h-5 w-1.5 rounded-full bg-amber-500" />
                  Bill Register (બિલ રજિસ્ટર અને એક્સેલ)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Saved bills stored locally in your browser. Load any bill back into the calculator or export to Excel.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadXlsx}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 sm:text-[13px]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Download Excel (.xlsx)</span>
                </button>
              </div>
            </div>

            <div className="mb-4">
              <input
                type="text"
                value={registerSearch}
                onChange={(e) => setRegisterSearch(e.target.value)}
                placeholder="Search by Bill No., Buyer, Seller, Village, Survey No., or Vigat..."
                className={`${inputCls} sm:max-w-md`}
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                    <th className="px-4 py-3 font-semibold">Bill No. &amp; Date</th>
                    <th className="px-4 py-3 font-semibold">Buyer / Seller</th>
                    <th className="px-4 py-3 font-semibold">Village &amp; Survey</th>
                    <th className="px-4 py-3 font-semibold">Vigat</th>
                    <th className="px-4 py-3 text-right font-semibold">Total ₹</th>
                    <th className="px-4 py-3 text-right font-semibold">Balance ₹</th>
                    <th className="px-4 py-3 text-center font-semibold">Type</th>
                    <th className="px-4 py-3 text-center font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredBills.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-xs text-slate-500">
                        No saved bills found. Create a bill in the Calculator tab and click{' '}
                        <strong>Save to Register</strong>.
                      </td>
                    </tr>
                  ) : (
                    filteredBills.map((b) => (
                      <tr key={b.billNo} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-bold text-emerald-800 dark:text-emerald-400">{b.billNo}</div>
                          <div className="text-[11px] text-slate-400">{b.billDate}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-white">{b.buyer}</div>
                          <div className="text-[11px] text-slate-500">Seller: {b.seller}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-800 dark:text-slate-200">{b.village}</div>
                          <div className="text-[11px] text-slate-500">Survey: {b.survey}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {b.vigat}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                          ₹{inr(b.grandTotal)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-amber-700 whitespace-nowrap dark:text-amber-400">
                          ₹{inr(b.netBalance)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              b.billType === 'final'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                          >
                            {b.billType === 'final' ? 'Final' : 'Temp'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleLoadBillFromRegister(b)}
                            className="mr-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBill(b.billNo)}
                            className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* NA ORDER DUTY & TAXES CALCULATOR */}
      {activeTab === 'na' && (
        <div className="no-print grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(280px,2fr)]">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                NA Order Duty &amp; Taxes (NA હુકમ ડ્યુટી અને કર ગણતરી)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Conversion tax, special cess, local fund, education cess, measurement fee &amp; pending stamp duty.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelCls}>Area Type (વિસ્તારનો પ્રકાર)</label>
                <select
                  className={inputCls}
                  value={naType}
                  onChange={(e) => applyNaRatePreset(e.target.value as NaAreaType, naLand)}
                >
                  <option value="gramya">ગ્રામ્ય અને નગરપાલિકા B, C, D / Rural &amp; B,C,D-Class</option>
                  <option value="nagar">નગરપાલિકા A / Nagarpalika A-Class</option>
                  <option value="auda">ઔડા ગામ / AUDA Village</option>
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelCls}>Land Use (જમીનનો હેતુ)</label>
                <select
                  className={inputCls}
                  value={naLand}
                  onChange={(e) => applyNaRatePreset(naType, e.target.value as NaLandUse)}
                >
                  {NA_LAND_USES.map((lu) => (
                    <option key={lu.value} value={lu.value}>
                      {lu.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Area (ક્ષેત્રફળ, ચો.મી.)</label>
                <input type="number" min="0" step="any" className={inputCls} value={naArea} onChange={(e) => setNaArea(e.target.value)} placeholder="Enter sq.m" />
              </div>
              <div>
                <label className={labelCls}>Conversion Tax Rate (₹/sq.m)</label>
                <input type="number" min="0" step="any" className={inputCls} value={naConv} onChange={(e) => updateNaRate(0, e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Special Cess (વિશેષ ધારો દર)</label>
                <input type="number" min="0" step="any" className={inputCls} value={naSpl} onChange={(e) => updateNaRate(1, e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Local Fund (લોકલ ફંડ દર)</label>
                <input type="number" min="0" step="any" className={inputCls} value={naLocal} onChange={(e) => updateNaRate(2, e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Education Cess (શિક્ષણ ઉપકર દર)</label>
                <input type="number" min="0" step="any" className={inputCls} value={naEdu} onChange={(e) => updateNaRate(3, e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Measurement Fee (માપણી ફી ₹)</label>
                <input type="number" min="0" step="any" className={inputCls} value={naMeas} onChange={(e) => updateNaRate(4, e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Pending Stamp Duty (₹)</label>
                <input type="number" min="0" step="any" className={inputCls} value={naArr} onChange={(e) => setNaArr(e.target.value)} />
              </div>
              {naType === 'auda' && (
                <>
                  <div>
                    <label className={labelCls}>AUDA Jantri Rate (₹/sq.m)</label>
                    <input type="number" min="0" step="any" className={inputCls} value={prJantri} onChange={(e) => setPrJantri(e.target.value)} placeholder="e.g. 5000" />
                  </div>
                  <div>
                    <label className={labelCls}>Conversion Premium (%)</label>
                    <input type="number" min="0" step="any" className={inputCls} value={prPct} onChange={(e) => setPrPct(e.target.value)} />
                  </div>
                </>
              )}
            </div>

            {!naCalc.valid ? (
              <div className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-slate-700 dark:bg-emerald-950/40 dark:text-emerald-200">
                Enter area in sq.m (ક્ષેત્રફળ લખો)
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-900 text-amber-300">
                        <th className="border border-slate-700 p-2.5">Details (વિગત)</th>
                        <th className="border border-slate-700 p-2.5">Type (પ્રકાર)</th>
                        <th className="border border-slate-700 p-2.5">Calculation (ગણતરી)</th>
                        <th className="border border-slate-700 p-2.5 text-right">Amount (રકમ ₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700 dark:divide-slate-700 dark:text-slate-200">
                      {[...naCalc.rows, ...naCalc.fixedRows].map((r) => (
                        <tr key={r.name}>
                          <td className="border border-slate-200 p-2.5 font-medium dark:border-slate-700">{r.name}</td>
                          <td className="border border-slate-200 p-2.5 dark:border-slate-700">{r.type}</td>
                          <td className="border border-slate-200 p-2.5 dark:border-slate-700">{r.calc}</td>
                          <td className="border border-slate-200 p-2.5 text-right font-bold dark:border-slate-700">₹{inr(r.amt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {naType === 'auda' && naCalc.premium > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    Conversion Premium (હેતુફેર પ્રીમિયમ — separate): ₹{inr(naCalc.premValue)} × {prPct}% = <strong>₹{inr(naCalc.premium)}</strong>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Live Sticky Summary Card — NA Duty */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-white shadow-md lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Live NA Duty Summary
              </span>
              <span className="rounded-full bg-emerald-900/90 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                {naType === 'auda' ? 'AUDA' : naType === 'nagar' ? 'Nagarpalika A' : 'Rural/BCD'} &bull;{' '}
                {NA_LAND_USES.find((lu) => lu.value === naLand)?.label.split('/')[1]?.trim() || 'Residential'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Conversion Tax</div>
                <div className="mt-0.5 text-sm font-bold text-white">₹{naCalc.valid ? inr(naCalc.convAmt) : '0'}</div>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Annual Taxes</div>
                <div className="mt-0.5 text-sm font-bold text-emerald-300">₹{naCalc.valid ? inr(naCalc.yearly) : '0'}</div>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Fixed Fees</div>
                <div className="mt-0.5 text-sm font-bold text-white">₹{naCalc.valid ? inr(naCalc.fixedAmt) : '0'}</div>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">AUDA Premium</div>
                <div className="mt-0.5 text-sm font-bold text-white">₹{naCalc.valid ? inr(naCalc.premium) : '0'}</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/80 pt-3">
              <div className="text-xs">
                <span className="text-slate-400">First-Year NA Total:</span>
                <span className="ml-1 font-bold text-white">₹{naCalc.valid ? inr(naCalc.total) : '0'}</span>
              </div>
              <div className="text-right">
                <span className="block text-[11px] text-amber-300">Total incl. Premium</span>
                <span className="text-lg font-extrabold text-amber-400">
                  ₹{naCalc.valid ? inr(naCalc.grandTotal) : '0'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MORTGAGE / LOAN CALCULATOR */}
      {activeTab === 'loan' && (
        <div className="no-print grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(280px,2fr)]">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Mortgage / Loan Stamp Duty (ગીરોખત / મોર્ગેજ ગણતરી)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Article 6(a), 27(b)(2), 36(b) · Gujarat Stamp Amendment Act, 2025
              </p>
            </div>

            <div className="max-w-md">
              <label className={labelCls}>Loan Amount (લોનની રકમ ₹)</label>
              <input
                type="number"
                min="0"
                step="any"
                className={inputCls}
                value={loanAmt}
                onChange={(e) => setLoanAmt(e.target.value)}
                placeholder="e.g. 5000000"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full min-w-[540px] border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr className="bg-slate-900 text-amber-300">
                    <th className="border border-slate-700 p-2.5 text-left">Loan Amount (લોનની રકમ)</th>
                    <th className="border border-slate-700 p-2.5 text-left">Stamp Duty (સ્ટેમ્પ ડ્યુટી)</th>
                    <th className="border border-slate-700 p-2.5 text-left">Registration Fee (નોંધણી ફી)</th>
                  </tr>
                </thead>
                <tbody className="text-slate-700 dark:text-slate-200">
                  <tr>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">Up to ₹1 Crore (૧ કરોડ સુધી)</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">0.35% (0.25% + 40% surcharge), max ₹7,000</td>
                    <td rowSpan={3} className="border border-slate-200 p-2.5 align-middle dark:border-slate-700">
                      1% of loan amount, max ₹5,000
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">₹1 Cr to ₹10 Cr (૧ થી ૧૦ કરોડ)</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">0.35% (0.25% + 40% surcharge)</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">Above ₹10 Cr (૧૦ કરોડથી વધુ)</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">0.70% (0.50% + 40% surcharge), max ₹21,00,000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Sticky Summary Card — Mortgage / Loan */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-white shadow-md lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Live Mortgage / Loan Summary
              </span>
              <span className="rounded-full bg-emerald-900/90 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                Act 2025
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="col-span-2 rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Loan Amount</div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  ₹{inr(Math.max(0, parseFloat(loanAmt) || 0))}
                </div>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Stamp Duty</div>
                <div className="mt-0.5 text-sm font-bold text-emerald-300">
                  ₹{loanCalc.valid ? inr(loanCalc.duty) : '0'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Reg. Fee</div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  ₹{loanCalc.valid ? inr(loanCalc.reg) : '0'}
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-700/80 pt-3">
              <span className="text-xs text-amber-300">Total Payable</span>
              <span className="text-lg font-extrabold text-amber-400">
                ₹{loanCalc.valid ? inr(loanCalc.total) : '0'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* LEASE CALCULATOR (v41 / GARVI 2.0) & GUJARAT STAMP ACT 2025 REFERENCE */}
      {activeTab === 'lease' && (
        <div className="no-print grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(280px,2fr)]">
          <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Easy Lease Calculator (ભાડાપટ્ટો — GARVI 2.0)
            </h2>

            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label className={labelCls}>1. Property Type (મિલકત)</label>
                <select
                  className={inputCls}
                  value={lsType}
                  onChange={(e) => setLsType(e.target.value as 'res' | 'com')}
                >
                  <option value="res">Residential (રહેણાંક)</option>
                  <option value="com">Commercial (વાણીજ્ય)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>2. Initial Monthly Rent (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={lsRent}
                  onChange={(e) => setLsRent(e.target.value)}
                  placeholder="e.g. 93800"
                />
              </div>
              <div>
                <label className={labelCls}>Years (વર્ષ)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={lsYears}
                  onChange={(e) => setLsYears(e.target.value)}
                  placeholder="e.g. 9"
                />
              </div>
              <div>
                <label className={labelCls}>Months (મહિના)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={lsMonths}
                  onChange={(e) => setLsMonths(e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Hike % (વધારો)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={lsHike}
                  onChange={(e) => setLsHike(e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Every (વર્ષે)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={lsEvery}
                  onChange={(e) => setLsEvery(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>GST on Rent (વાણીજ્ય માટે)</label>
                <select
                  className={inputCls}
                  value={lsGst}
                  onChange={(e) => setLsGst(e.target.value)}
                >
                  <option value="0">No GST (GST નથી)</option>
                  <option value="18">Add 18% GST (18% GST ઉમેરો)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>
                  Market Value / Consideration (₹) {leaseCalc.showMarketValue ? '*' : '(optional 4.9% cap)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={lsValue}
                  onChange={(e) => setLsValue(e.target.value)}
                  placeholder="Optional up to 30 yrs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Advance Rent (એડવાન્સ ભાડું)</label>
                <div className="flex gap-2">
                  <select
                    aria-label="Advance rent unit"
                    className={`${inputBaseCls} w-24 shrink-0`}
                    value={lsAdvUnit}
                    onChange={(e) => setLsAdvUnit(e.target.value)}
                  >
                    <option value="0">₹</option>
                    <option value="1">Months</option>
                    <option value="12">Years</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label="Advance rent value"
                    className={`${inputBaseCls} min-w-0 flex-1`}
                    value={lsAdvQty}
                    onChange={(e) => setLsAdvQty(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Security Deposit (ડિપોઝિટ)</label>
                <div className="flex gap-2">
                  <select
                    aria-label="Deposit unit"
                    className={`${inputBaseCls} w-24 shrink-0`}
                    value={lsDepUnit}
                    onChange={(e) => setLsDepUnit(e.target.value)}
                  >
                    <option value="0">₹</option>
                    <option value="1">Months</option>
                    <option value="12">Years</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label="Deposit value"
                    className={`${inputBaseCls} min-w-0 flex-1`}
                    value={lsDepQty}
                    onChange={(e) => setLsDepQty(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Service / Documentation Fee (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={lsFee}
                  onChange={(e) => setLsFee(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Other Charges (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={lsOther}
                  onChange={(e) => setLsOther(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50 p-4 text-sm font-bold text-slate-900 dark:bg-emerald-950/40 dark:text-emerald-100">
              {!leaseCalc.valid ? (
                <p>{leaseCalc.message}</p>
              ) : (
                <div className="space-y-1.5">
                  {leaseCalc.y >= 1 && (
                    <p>
                      Avg. Annual Rent (સરેરાશ વાર્ષિક ભાડું): ₹{inr(leaseCalc.avgBeforeGst)}
                      {leaseCalc.gstPct > 0 && ` → +${leaseCalc.gstPct}% GST = ₹${inr(leaseCalc.avg)}`}
                    </p>
                  )}
                  <p>
                    Stamp Duty (સ્ટેમ્પ ડ્યુટી): ₹{inr(leaseCalc.duty)}
                    {leaseCalc.extra > 0 && leaseCalc.depDuty > 0 && ` (Deposit 4.9% = ₹${inr(leaseCalc.depDuty)} incl.)`}
                    {leaseCalc.extra > 0 && leaseCalc.advDuty > 0 && ` (Advance 4.9% = ₹${inr(leaseCalc.advDuty)} incl.)`}
                    {leaseCalc.capped && ' (Max 4.9% cap applied)'}
                  </p>
                  <p>
                    Registration Fee (નોંધણી ફી): ({leaseCalc.y < 1 ? 'Total Rent' : 'Avg. Annual Rent'} ₹{inr(leaseCalc.base)} × {leaseCalc.times}
                    {leaseCalc.dep + leaseCalc.adv > 0 && ` + Adv/Dep ₹${inr(leaseCalc.dep + leaseCalc.adv)}`}) × 1% = ₹{inr(leaseCalc.reg)}
                  </p>
                  {leaseCalc.fee > 0 && <p>Service / Documentation Fee: ₹{inr(leaseCalc.fee)}</p>}
                  {leaseCalc.other > 0 && <p>Other Charges: ₹{inr(leaseCalc.other)}</p>}
                  <p className="text-base text-emerald-800 dark:text-emerald-300">
                    Grand Total (કુલ): ₹{inr(leaseCalc.total)}
                  </p>
                </div>
              )}
            </div>

            {leaseCalc.valid && leaseCalc.yearlyRows.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full min-w-[480px] border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="bg-slate-900 text-amber-300">
                      <th className="border border-slate-700 p-2 text-left">Year (વર્ષ)</th>
                      <th className="border border-slate-700 p-2 text-right">Months (મહિના)</th>
                      <th className="border border-slate-700 p-2 text-right">Monthly Rent (₹)</th>
                      <th className="border border-slate-700 p-2 text-right">Annual Rent (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700 dark:divide-slate-700 dark:text-slate-200">
                    {leaseCalc.yearlyRows.map((row) => (
                      <tr key={row.year}>
                        <td className="border border-slate-200 p-2 dark:border-slate-700">Year {row.year}</td>
                        <td className="border border-slate-200 p-2 text-right dark:border-slate-700">{Number(row.months.toFixed(2))}</td>
                        <td className="border border-slate-200 p-2 text-right dark:border-slate-700">₹{inr(Math.round(row.monthlyRent))}</td>
                        <td className="border border-slate-200 p-2 text-right font-semibold dark:border-slate-700">₹{inr(Math.round(row.annualRent))}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-100 font-bold text-slate-900 dark:bg-slate-800 dark:text-white">
                      <td className="border border-slate-200 p-2 dark:border-slate-700">Total (કુલ)</td>
                      <td className="border border-slate-200 p-2 text-right dark:border-slate-700">{Number(leaseCalc.months.toFixed(2))}</td>
                      <td className="border border-slate-200 p-2 text-right dark:border-slate-700">—</td>
                      <td className="border border-slate-200 p-2 text-right dark:border-slate-700">₹{inr(leaseCalc.rawTotalRent)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <button
              type="button"
              onClick={handleAddLeaseToBill}
              className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
            >
              Add Lease to Bill (બિલમાં ઉમેરો)
            </button>
          </div>
          </div>

          {/* Live Sticky Summary Card — Lease */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-white shadow-md lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Live Lease Summary
              </span>
              <span className="rounded-full bg-emerald-900/90 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                {`${Math.max(0, parseFloat(lsYears) || 0)} yrs ${Math.max(0, parseFloat(lsMonths) || 0)} mo`}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Total Rent</div>
                <div className="mt-0.5 text-sm font-bold text-white">₹{leaseCalc.valid ? inr(leaseCalc.rawTotalRent) : '0'}</div>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Avg. Annual (incl. GST)</div>
                <div className="mt-0.5 text-sm font-bold text-emerald-300">₹{leaseCalc.valid ? inr(leaseCalc.avg) : '0'}</div>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Stamp Duty</div>
                <div className="mt-0.5 text-sm font-bold text-white">₹{leaseCalc.valid ? inr(leaseCalc.duty) : '0'}</div>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3">
                <div className="text-[11px] text-slate-400">Reg. Fee</div>
                <div className="mt-0.5 text-sm font-bold text-white">₹{leaseCalc.valid ? inr(leaseCalc.reg) : '0'}</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/80 pt-3">
              <div className="text-xs">
                <span className="text-slate-400">Total Bill:</span>
                <span className="ml-1 font-bold text-white">₹{leaseCalc.valid ? inr(leaseCalc.total) : '0'}</span>
                <span className="ml-3 text-slate-400">Advance:</span>
                <span className="ml-1 font-semibold text-emerald-300">₹{inr(Math.max(0, parseFloat(advance) || 0))}</span>
              </div>
              <div className="text-right">
                <span className="block text-[11px] text-amber-300">Net Balance Payable</span>
                <span className="text-lg font-extrabold text-amber-400">
                  ₹{leaseCalc.valid ? inr(leaseCalc.total - Math.max(0, parseFloat(advance) || 0)) : '0'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleAddLeaseToBill}
              className="mt-4 w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
            >
              View Bill (બિલ જુઓ) →
            </button>
          </div>

          {/* Gujarat Stamp Amendment Act 2025 Reference Table */}
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-center text-xs font-bold text-emerald-950 sm:text-sm dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200">
              Gujarat Stamp Amendment Act 2025 — Lease Duty Rates (ગુજરાત સ્ટેમ્પ સુધારા અધિનિયમ, ૨૦૨૫)
            </h3>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full min-w-[680px] border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr>
                    <th
                      colSpan={4}
                      className="border-b border-slate-200 bg-slate-900 p-2.5 text-center font-bold text-amber-300 dark:border-slate-700"
                    >
                      Article 30 — Lease (આર્ટીકલ-૩૦ · ભાડાપટ્ટો)
                    </th>
                  </tr>
                  <tr className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    <th className="border border-slate-200 p-2.5 dark:border-slate-700">ભાડાપટ્ટાની મુદ્દત</th>
                    <th className="border border-slate-200 p-2.5 dark:border-slate-700">સ્ટેમ્પ ડ્યુટી</th>
                    <th className="border border-slate-200 p-2.5 dark:border-slate-700">નોંધણી ફી મુદ્દત</th>
                    <th className="border border-slate-200 p-2.5 dark:border-slate-700">નોંધણી ફી</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700 dark:divide-slate-700 dark:text-slate-200">
                  <tr>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૧ વર્ષથી ઓછી</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">રહેણાંક: ₹૭૦૦/- ફિક્સ · વાણીજ્ય: ₹૧૪૦૦/- ફિક્સ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૧ વર્ષથી ઓછી</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">કુલ ભાડાની રકમ ઉપર ૧%</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૧ થી ૫ વર્ષ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">સરેરાશ વાર્ષિક ભાડાના ૧.૪% (રહેણાંક ઓછામાં ઓછા ₹૧૪૦૦, વાણીજ્ય ₹૭૦૦૦)</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૧ થી ૧૦ વર્ષ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">સરેરાશ વાર્ષિક ભાડાના ૧%</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૫ થી ૧૫ વર્ષ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">સરેરાશ વાર્ષિક ભાડાના ૨.૮% (ઓછામાં ઓછા ₹૧૪,૦૦૦/-)</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૧૦ થી ૩૦ વર્ષ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">સરેરાશ વાર્ષિક ભાડાના ૨ ગણી રકમ ઉપર ૧%</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૧૫ થી ૩૦ વર્ષ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">સરેરાશ વાર્ષિક ભાડાના ૪.૨% (ઓછામાં ઓછા ₹૨૮,૦૦૦/-)</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૩૦ થી ૯૮ વર્ષ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">સરેરાશ વાર્ષિક ભાડાના ૩ ગણી રકમ ઉપર ૧%</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૩૦ થી ૯૯ વર્ષ / ૯૯+ વર્ષ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">અવેજ/બજાર કીમતના ૩.૫% (૯૯+ વર્ષ માટે ૪.૯%)</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">૯૮ વર્ષથી વધુ</td>
                    <td className="border border-slate-200 p-2.5 dark:border-slate-700">સરેરાશ વાર્ષિક ભાડાના ૫ ગણી રકમ ઉપર ૧%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Official Gujarat Revenue Dept Footer Notice */}
      <p className="no-print text-center text-[11px] text-slate-500 dark:text-slate-400">
        તા. ૧૮/૦૪/૨૦૧૧ ના સરકારશ્રીના મહેસુલ વિભાગના ઠરાવ અન્વયે અમલમાં આવેલ જંત્રી (Superintendent of Stamps, Gandhinagar, Gujarat State)
      </p>

      {/* Inline Source PDF Modal */}
      {pdfModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2 truncate">
                <FileText className="h-4 w-4 shrink-0 text-rose-500" />
                <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {pdfModal.title}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={pdfModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open Full PDF in New Tab</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPdfModal(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src={pdfModal.url}
              title={pdfModal.title}
              className="h-full w-full flex-1 border-0 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
