// Gujarat Jantri 2011/2023 (24 Districts) + Construction + Deed Bill constants

export type DistrictId =
  | 'bk'
  | 'br'
  | 'bv'
  | 'mh'
  | 'gn'
  | 'am'
  | 'ah'
  | 'an'
  | 'rk'
  | 'jm'
  | 'dh'
  | 'dg'
  | 'sk'
  | 'sr'
  | 'sn'
  | 'tp'
  | 'vd'
  | 'vl'
  | 'jn'
  | 'nr'
  | 'pt'
  | 'nv'
  | 'pm'
  | 'pb';

export type LandMode = 'agri' | 'na' | 'amc' | 'nagarpalika';
export type AreaUnitFactor = '1' | '0.092903' | '0.836127' | '101.17141' | '4046.8564' | '10000';
export type BillLang = 'gu' | 'en';
export type BillType = 'temp' | 'final';

export const DISTRICTS: { id: DistrictId; name: string; label: string }[] = [
  { id: 'ah', name: 'Ahmedabad (અમદાવાદ)', label: 'Ahmedabad (અમદાવાદ)' },
  { id: 'am', name: 'Amreli (અમરેલી)', label: 'Amreli (અમરેલી)' },
  { id: 'an', name: 'Anand (આણંદ)', label: 'Anand (આણંદ)' },
  { id: 'bk', name: 'Banaskantha (બનાસકાંઠા)', label: 'Banaskantha (બનાસકાંઠા)' },
  { id: 'br', name: 'Bharuch (ભરૂચ)', label: 'Bharuch (ભરૂચ)' },
  { id: 'bv', name: 'Bhavnagar (ભાવનગર)', label: 'Bhavnagar (ભાવનગર)' },
  { id: 'dh', name: 'Dahod (દાહોદ)', label: 'Dahod (દાહોદ)' },
  { id: 'dg', name: 'Dangs (ડાંગ)', label: 'Dangs (ડાંગ)' },
  { id: 'gn', name: 'Gandhinagar (ગાંધીનગર)', label: 'Gandhinagar (ગાંધીનગર)' },
  { id: 'jm', name: 'Jamnagar (જામનગર)', label: 'Jamnagar (જામનગર)' },
  { id: 'jn', name: 'Junagadh (જૂનાગઢ)', label: 'Junagadh (જૂનાગઢ)' },
  { id: 'mh', name: 'Mahesana (મહેસાણા)', label: 'Mahesana (મહેસાણા)' },
  { id: 'nr', name: 'Narmada (નર્મદા)', label: 'Narmada (નર્મદા)' },
  { id: 'nv', name: 'Navsari (નવસારી)', label: 'Navsari (નવસારી)' },
  { id: 'pm', name: 'Panchmahal (પંચમહાલ)', label: 'Panchmahal (પંચમહાલ)' },
  { id: 'pt', name: 'Patan (પાટણ)', label: 'Patan (પાટણ)' },
  { id: 'pb', name: 'Porbandar (પોરબંદર)', label: 'Porbandar (પોરબંદર)' },
  { id: 'rk', name: 'Rajkot (રાજકોટ)', label: 'Rajkot (રાજકોટ)' },
  { id: 'sk', name: 'Sabarkantha (સાબરકાંઠા)', label: 'Sabarkantha (સાબરકાંઠા)' },
  { id: 'sr', name: 'Surat (સુરત)', label: 'Surat (સુરત)' },
  { id: 'sn', name: 'Surendranagar (સુરેન્દ્રનગર)', label: 'Surendranagar (સુરેન્દ્રનગર)' },
  { id: 'tp', name: 'Tapi (તાપી)', label: 'Tapi (તાપી)' },
  { id: 'vd', name: 'Vadodara (વડોદરા)', label: 'Vadodara (વડોદરા)' },
  { id: 'vl', name: 'Valsad (વલસાડ)', label: 'Valsad (વલસાડ)' },
];

export const AMC_NAMES: Partial<Record<DistrictId, string>> = {
  ah: 'AMC-AHMEDABAD',
  bv: 'AMC-BHAVNAGAR',
  jm: 'AMC-JAMNAGAR',
  rk: 'AMC-RAJKOT',
  jn: 'AMC-JUNAGADH',
};

export const LAND_MODES: { id: LandMode; label: string }[] = [
  { id: 'agri', label: 'Agricultural (ખેતી)' },
  { id: 'na', label: 'Non-Agricultural (બિનખેતી)' },
  { id: 'amc', label: 'AMC-AHMEDABAD (AMC ઝોન)' },
  { id: 'nagarpalika', label: 'Nagarpalika (નગરપાલિકા ઝોન)' },
];

export const AREA_UNITS: { value: AreaUnitFactor; label: string }[] = [
  { value: '1', label: 'Sq. Metre (ચો. મીટર)' },
  { value: '0.092903', label: 'Sq. Foot (ચો. ફૂટ)' },
  { value: '0.836127', label: 'Var / Sq. Yard (વાર)' },
  { value: '101.17141', label: 'Guntha (ગુંઠા)' },
  { value: '4046.8564', label: 'Acre (એકર)' },
  { value: '10000', label: 'Hectare (હેક્ટર)' },
];

export const MULTIPLIERS: { value: string; label: string }[] = [
  { value: '2', label: '×2 — Land, Agri, NA & Shop (2023 Jantri)' },
  { value: '1.8', label: '×1.8 — Flat / Apartment (2023 Jantri)' },
  { value: '1.5', label: '×1.5 — Office (2023 Jantri)' },
  { value: '1', label: '×1 — 2011 Base Rate as typed' },
];

export const ROAD = [
  'સામાન્ય (General)',
  'District Road (જિલ્લા રોડ)',
  'National / State Highway (ધોરીમાર્ગ)',
];

export const TGU: Record<string, string> = {
  ANAND: 'આણંદ', ANKLAV: 'આંકલાવ', BORSAD: 'બોરસદ', KHAMBHAT: 'ખંભાત', PETLAD: 'પેટલાદ', SOJITRA: 'સોજીત્રા', TARAPUR: 'તારાપુર', UMRETH: 'ઉમરેઠ',
  DHORAJI: 'ધોરાજી', GONDAL: 'ગોંડલ', JAMKANDORNA: 'જામકંડોરણા', JASDAN: 'જસદણ', JETPUR: 'જેતપુર', 'KOTADA SANGANI': 'કોટડા સાંગાણી', LODHIKA: 'લોધીકા', MALIYA: 'માળીયા', MORBI: 'મોરબી', PADDHARI: 'પડધરી', RAJKOT: 'રાજકોટ', TANKARA: 'ટંકારા', UPLETA: 'ઉપલેટા', WANKANER: 'વાંકાનેર',
  DEHGAM: 'દહેગામ', GANDHINAGAR: 'ગાંધીનગર', KALOL: 'કલોલ', MANSA: 'માણસા',
  AMRELI: 'અમરેલી', BABRA: 'બાબરા', BAGASARA: 'બગસરા', DHARI: 'ધારી', JAFRABAD: 'જાફરાબાદ', KHAMBHA: 'ખાંભા', 'KUNKAVAV VADIA': 'કુંકાવાવ વડીયા', LATHI: 'લાઠી', LILIA: 'લીલીયા', RAJULA: 'રાજુલા', 'SAVAR KUNDLA': 'સાવરકુંડલા',
  BECHARAJI: 'બેચરાજી', KADI: 'કડી', KHERALU: 'ખેરાલુ', MAHESANA: 'મહેસાણા', SATLASANA: 'સતલાસણા', UNJHA: 'ઊંઝા', VADNAGAR: 'વડનગર', VIJAPUR: 'વિજાપુર', VISNAGAR: 'વિસનગર',
  BARWALA: 'બરવાળા', BAVLA: 'બાવળા', DASKROI: 'દસક્રોઈ', 'DETROJ-RAMPURA': 'દેત્રોજ-રામપુરા', DHANDHUKA: 'ધંધુકા', DHOLKA: 'ધોળકા', MANDAL: 'માંડલ', RANPUR: 'રાણપુર', SANAND: 'સાણંદ', VIRAMGAM: 'વિરમગામ',
};

const TOWN_COL = [
  'ખુલ્લો પ્લોટ · Open plot',
  'ફ્લેટ / એપાર્ટમેન્ટ · Flat',
  'ઓફિસ · Office',
  'દુકાન · Shop',
  'ઔદ્યોગિક · Industrial',
  'ખેતી પિયત · Irrigated farm',
  'ખેતી બિનપિયત · Non-irrigated farm',
];

export const COL: Record<LandMode | 'town', string[]> = {
  agri: [
    'બિનપિયત · Non-irrigated',
    'પિયત · Irrigated',
    'ખરાબા · Uncultivable waste',
    'ખનિજ · Mineral-bearing',
  ],
  na: [
    'રહેણાંક · Residential',
    'વાણિજય · Commercial',
    'ઔદ્યોગિક · Industrial',
    'ખનિજ · Mineral-bearing',
  ],
  town: TOWN_COL,
  amc: TOWN_COL,
  nagarpalika: TOWN_COL,
};

const TOWN_MULT = [2, 1.8, 1.5, 2, 2, 2, 2];
export const MULT: Record<LandMode | 'town', number[]> = {
  agri: [2, 2, 2, 2],
  na: [2, 2, 2, 2],
  town: TOWN_MULT,
  amc: TOWN_MULT,
  nagarpalika: TOWN_MULT,
};

export type ConstType = 'rcc' | 'load' | 'semi' | 'indrcc' | 'indsheet';
export type ConstZone = 'urban' | 'rural';

export const CONST_TYPES: { id: ConstType; label: string }[] = [
  { id: 'rcc', label: 'આર.સી.સી. ફ્રેમ સ્ટ્રક્ચર (RCC Frame)' },
  { id: 'load', label: 'લોડ બેરીંગ સ્ટ્રક્ચર (Load Bearing)' },
  { id: 'semi', label: 'સેમી પક્કા સ્ટ્રક્ચર (Semi Pucca)' },
  { id: 'indrcc', label: 'ઔદ્યોગિક આર.સી.સી. શેડ (Industrial RCC Shed)' },
  { id: 'indsheet', label: 'ઔદ્યોગિક પતરાવાળો શેડ (Industrial Sheet Shed)' },
];

export const CONST_RATES: Record<ConstType, Record<ConstZone, number>> = {
  rcc: { urban: 14850, rural: 13650 },
  load: { urban: 12900, rural: 11550 },
  semi: { urban: 9450, rural: 8850 },
  indrcc: { urban: 17250, rural: 16800 },
  indsheet: { urban: 12750, rural: 12300 },
};

export type NaAreaType = 'gramya' | 'nagar' | 'auda';
export type NaLandUse = '0' | '1' | '2' | '3';

export const NA_LAND_USES: { value: NaLandUse; label: string }[] = [
  { value: '0', label: 'રહેણાંક / Residential' },
  { value: '1', label: 'ઔદ્યોગિક / Industrial' },
  { value: '2', label: 'વાણિજ્ય / Commercial' },
  { value: '3', label: 'બહુહેતુક / Multi-Purpose' },
];

// Rates from Land_Area_1_Calculation.xlsx: [conv, spl, local, edu] for res, ind, com, multi
export const NA_RATE_TABLE: Record<NaAreaType, [number, number, number, number][]> = {
  gramya: [
    [2, 0.1, 0.05, 0.03],
    [6, 0.1, 0.05, 0.03],
    [8, 0.15, 0.08, 0.04],
    [8, 0.15, 0.08, 0.04],
  ],
  nagar: [
    [10, 0.3, 0.15, 0.08],
    [30, 0.45, 0.27, 0.14],
    [40, 0.65, 0.33, 0.17],
    [40, 0.65, 0.33, 0.17],
  ],
  auda: [
    [2, 0.3, 0.15, 0.08],
    [6, 0.45, 0.27, 0.14],
    [8, 0.65, 0.33, 0.17],
    [8, 0.65, 0.33, 0.17],
  ],
};

export const DEED_TYPES: { value: string; label: string }[] = [
  { value: 'મિલ્કત ફેરખત/વેચાણ (Conveyance/Sale)', label: '૧. મિલ્કત ફેરખત/વેચાણ (Conveyance/Sale)' },
  { value: 'ગીરો ખત (Mortgage)', label: '૨. ગીરો ખત (Mortgage)' },
  { value: 'બક્ષિસ (Gift)', label: '૩. બક્ષિસ (Gift)' },
  { value: 'ભાડા કરાર/પટ્ટો (Lease)', label: '૪. ભાડા કરાર/પટ્ટો (Lease)' },
  { value: 'રદ્દીકરણ (Cancellation)', label: '૫. રદ્દીકરણ (Cancellation)' },
  { value: 'ભાગીદારી ખત (Partnership Deed)', label: '૬. ભાગીદારી ખત (Partnership Deed)' },
  { value: 'કુલમુખત્યારનામું (Power Of Attorney)', label: '૭. કુલમુખત્યારનામું (Power Of Attorney)' },
  { value: 'કરાર (Agreement)', label: '૧૦. કરાર (Agreement)' },
  { value: 'બોન્ડ (Bond)', label: '૧૧. બોન્ડ (Bond)' },
  { value: 'ફારગતી (Release / Hakk Kami)', label: '૧૨. ફારગતી (Release / Hakk Kami)' },
  { value: 'છૂટાછેડા (Divorce)', label: '૧૪. છૂટાછેડા (Divorce)' },
  { value: 'વસીયત (Will)', label: '૧૫. વસીયત (Will)' },
  { value: 'વહેંચણી (Partition)', label: '૧૬. વહેંચણી (Partition)' },
  { value: 'વારસાઈ (Varsai)', label: 'વારસાઈ (Varsai)' },
  { value: 'બાનાખત (Banakhat)', label: 'બાનાખત (Banakhat)' },
  { value: 'OTHER', label: 'અન્ય (Other - Manual Entry)' },
];

const GU = 'શૂન્ય એક બે ત્રણ ચાર પાંચ છ સાત આઠ નવ દસ અગિયાર બાર તેર ચૌદ પંદર સોળ સત્તર અઢાર ઓગણીસ વીસ એકવીસ બાવીસ ત્રેવીસ ચોવીસ પચ્ચીસ છવ્વીસ સત્તાવીસ અઠ્ઠાવીસ ઓગણત્રીસ ત્રીસ એકત્રીસ બત્રીસ તેત્રીસ ચોત્રીસ પાંત્રીસ છત્રીસ સાડત્રીસ આડત્રીસ ઓગણચાલીસ ચાલીસ એકતાલીસ બેતાલીસ તેતાલીસ ચુમ્માલીસ પિસ્તાલીસ છેતાલીસ સુડતાલીસ અડતાલીસ ઓગણપચાસ પચાસ એકાવન બાવન ત્રેપન ચોપન પંચાવન છપ્પન સત્તાવન અઠ્ઠાવન ઓગણસાઠ સાઠ એકસઠ બાસઠ ત્રેસઠ ચોસઠ પાંસઠ છાસઠ સડસઠ અડસઠ અગણોસિત્તેર સિત્તેર એકોતેર બોતેર તોતેર ચુમોતેર પંચોતેર છોતેર સિત્યોતેર ઇઠ્યોતેર ઓગણાએંસી એંસી એક્યાસી બ્યાસી ત્યાસી ચોર્યાસી પંચાસી છ્યાસી સત્યાસી અઠ્યાસી નેવ્યાસી નેવું એકાણું બાણું ત્રાણું ચોરાણું પંચાણું છન્નું સત્તાણું અઠ્ઠાણું નવ્વાણું'.split(' ');

export const LANG = {
  en: {
    firm: 'Firm name',
    addr: 'Office address',
    mob: 'Mobile',
    temp: 'Temporary bill (estimate)',
    final: 'Final bill',
    no: 'Bill No.',
    date: 'Date',
    to: 'To (buyer)',
    seller: 'Seller',
    subject: 'Subject: Sale deed',
    sn: 'Survey / plot no.',
    vg: 'Village / town',
    tk: 'Taluka',
    ds: 'District',
    dn: 'Document no.',
    nd: 'Nondh no.',
    area: 'Area',
    unit: 'Unit',
    rate: 'Rate per sq. m (₹)',
    jantri: 'Jantri value',
    deal: 'Agreed deal price',
    base: 'Amount taken for duty and fee',
    sr: 'Sr.',
    part: 'Particulars',
    amt: 'Amount (₹)',
    gov: 'A. Government charges',
    prof: 'B. Professional fee and other charges',
    duty: 'Stamp duty',
    reg: 'Registration fee',
    vk: 'Professional fee',
    ot: 'Other charges',
    sub: 'Sub-total',
    total: 'Total (A + B)',
    adv: 'Less: advance received',
    refund: 'Refundable to client',
    due: 'Balance payable',
    tot: 'Total',
    words: 'In words',
    rupees: 'Rupees',
    only: 'Only',
    forf: 'For',
    auth: 'Authorised signatory',
    tempNote: 'This is a temporary bill. Amounts may change in the final bill.',
    note: 'Jantri value is worked out from an unofficial copy of the 2011 rates with the 2023 multiplier shown in the calculator. Verify the current rate and government charges on GARVI before payment.',
    units: {
      '1': 'sq. m',
      '0.092903': 'sq. ft',
      '0.836127': 'var',
      '101.17141': 'guntha',
      '4046.8564': 'acre',
      '10000': 'hectare',
    },
  },
  gu: {
    firm: 'પેઢીનું નામ',
    addr: 'ઓફિસનું સરનામું',
    mob: 'મોબાઇલ',
    temp: 'ખર્ચનું હંગામી બિલ',
    final: 'ખર્ચનું ફાઇનલ બિલ',
    no: 'બિલ નં.',
    date: 'તારીખ',
    to: 'લખી લેનાર',
    seller: 'લખી આપનાર',
    subject: 'વિષય: વેચાણ દસ્તાવેજ',
    sn: 'સર્વે / પ્લોટ નં.',
    vg: 'ગામ / શહેર',
    tk: 'તાલુકો',
    ds: 'જિલ્લો',
    dn: 'દસ્તાવેજ નં.',
    nd: 'નોંધ નં.',
    area: 'ક્ષેત્રફળ',
    unit: 'એકમ',
    rate: 'ભાવ પ્રતિ ચો. મી. (₹)',
    jantri: 'જંત્રી કિંમત',
    deal: 'નક્કી થયેલ સોદા કિંમત',
    base: 'ડ્યુટી અને ફી માટે ગણેલ રકમ',
    sr: 'ક્રમ',
    part: 'વિગત',
    amt: 'રકમ (₹)',
    gov: 'A. સરકારી ખર્ચ',
    prof: 'B. વ્યાવસાયિક ફી અને અન્ય ખર્ચ',
    duty: 'સ્ટેમ્પ ડ્યુટી',
    reg: 'રજિસ્ટ્રેશન ફી',
    vk: 'વ્યાવસાયિક ફી',
    ot: 'અન્ય ખર્ચ',
    sub: 'પેટા સરવાળો',
    total: 'કુલ (A + B)',
    adv: 'બાદ: મળેલ એડવાન્સ',
    refund: 'અસીલને પરત કરવાની રકમ',
    due: 'બાકી લેણી રકમ',
    tot: 'કુલ રકમ',
    words: 'શબ્દોમાં',
    rupees: 'રૂપિયા',
    only: 'પૂરા',
    forf: 'વતી:',
    auth: 'અધિકૃત સહી',
    tempNote: 'આ હંગામી બિલ છે. ફાઇનલ બિલમાં રકમ બદલાઈ શકે છે.',
    note: 'જંત્રી કિંમત 2011ના ભાવની બિનસત્તાવાર નકલ અને કેલ્ક્યુલેટરમાં પસંદ કરેલ ગુણાંકથી ગણેલ છે. ચુકવણી પહેલાં GARVI પોર્ટલ પર હાલના ભાવ અને સરકારી ખર્ચ ચકાસો.',
    units: {
      '1': 'ચો. મી.',
      '0.092903': 'ચો. ફૂટ',
      '0.836127': 'વાર',
      '101.17141': 'ગુંઠા',
      '4046.8564': 'એકર',
      '10000': 'હેક્ટર',
    },
  },
} as const;

export function numberToEnglishWords(n: number): string {
  n = Math.round(n);
  const o = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const t = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const w = (x: number): string =>
    x < 20 ? o[x]
    : x < 100 ? (t[(x / 10) | 0] + ' ' + o[x % 10]).trim()
    : x < 1000 ? (o[(x / 100) | 0] + ' Hundred ' + w(x % 100)).trim()
    : x < 100000 ? (w((x / 1000) | 0) + ' Thousand ' + w(x % 1000)).trim()
    : x < 10000000 ? (w((x / 100000) | 0) + ' Lakh ' + w(x % 100000)).trim()
    : (w((x / 10000000) | 0) + ' Crore ' + w(x % 10000000)).trim();
  return n ? w(n) : 'Zero';
}

export function numberToGujaratiWords(n: number): string {
  n = Math.round(n);
  if (!n) return GU[0];
  const p: string[] = [];
  for (const [d, name] of [[10000000, 'કરોડ'], [100000, 'લાખ'], [1000, 'હજાર'], [100, 'સો']] as const) {
    const q = Math.floor(n / d);
    if (q) {
      p.push(
        d === 100
          ? ['', 'એકસો', 'બસો', 'ત્રણસો', 'ચારસો', 'પાંચસો', 'છસો', 'સાતસો', 'આઠસો', 'નવસો'][q]
          : (q < 100 ? GU[q] : numberToGujaratiWords(q)) + ' ' + name
      );
      n %= d;
    }
  }
  if (n) p.push(GU[n]);
  return p.join(' ');
}
