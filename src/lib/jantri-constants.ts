// Auto-extracted Gujarati & English Jantri lookup and Advocate Bill constants

export type DistrictId = 'mh' | 'gn' | 'am' | 'ah' | 'an' | 'rk';
export type LandMode = 'agri' | 'na' | 'town';
export type AreaUnitFactor = '1' | '0.092903' | '0.836127' | '101.17141' | '4046.8564' | '10000';
export type BillLang = 'gu' | 'en';
export type BillType = 'temp' | 'final';

export const DISTRICTS: { id: DistrictId; name: string; label: string }[] = [
  { id: 'mh', name: 'Mahesana', label: 'મહેસાણા · Mahesana' },
  { id: 'gn', name: 'Gandhinagar', label: 'ગાંધીનગર · Gandhinagar' },
  { id: 'am', name: 'Amreli', label: 'અમરેલી · Amreli' },
  { id: 'ah', name: 'Ahmedabad', label: 'અમદાવાદ · Ahmedabad' },
  { id: 'an', name: 'Anand', label: 'આણંદ · Anand' },
  { id: 'rk', name: 'Rajkot', label: 'રાજકોટ · Rajkot' },
];

export const LAND_MODES: { id: LandMode; label: string }[] = [
  { id: 'agri', label: 'ખેતી · Agricultural' },
  { id: 'na', label: 'બિનખેતી · Non-agricultural' },
  { id: 'town', label: 'શહેર ઝોન · Town zones' },
];

export const AREA_UNITS: { value: AreaUnitFactor; label: string }[] = [
  { value: '1', label: 'Sq. Metre (ચો. મીટર)' },
  { value: '0.092903', label: 'Sq. Foot (ચો. ફૂટ)' },
  { value: '0.836127', label: 'Var / Sq. Yard (વાર)' },
  { value: '101.17141', label: 'Guntha (ગુંઠા)' },
  { value: '4046.8564', label: 'Acre (એકર)' },
  { value: '10000', label: 'Hectare (હેક્ટર)' },
];

export const DEED_TYPES: { value: string; label: string }[] = [
  { value: 'VECHAN', label: 'VECHAN (વેચાણ દસ્તાવેજ)' },
  { value: 'VARSHAI', label: 'VARSHAI (વારસાઈ)' },
  { value: 'BAKSHISH', label: 'BAKSHISH (બક્ષિસ)' },
  { value: 'BANAKHAT', label: 'BANAKHAT (બાનાખત)' },
  { value: 'MORTGAGE', label: 'MORTGAGE (ગીરોખત)' },
];

export const MULTIPLIERS: { value: string; label: string }[] = [
  { value: '2', label: '×2 — land and shop (2023)' },
  { value: '1.8', label: '×1.8 — flat (2023)' },
  { value: '1.5', label: '×1.5 — office (2023)' },
  { value: '1', label: '×1 — 2011 rate as typed' },
];

export const ROAD=['સામાન્ય · General','જીલ્લા મુખ્ય / અન્ય જીલ્લા માર્ગ ઉપર · On district road','રાષ્ટ્રીય / રાજય ધોરીમાર્ગ ઉપર · On national / state highway'];
export const COL={agri:['બિનપિયત · Non-irrigated','પિયત · Irrigated','બિનખેડાણપાત્ર ખરાબા · Uncultivable waste','ખનિજ તત્વોવાળી · Mineral-bearing'],
na:['રહેણાંક · Residential','વાણિજય · Commercial','ઔદ્યોગિક · Industrial','ખનિજ તત્વોવાળી · Mineral-bearing'],
town:['ખુલ્લો પ્લોટ · Open plot','ફ્લેટ / એપાર્ટમેન્ટ · Flat','ઓફિસ · Office','દુકાન · Shop','ઔદ્યોગિક · Industrial','ખેતી પિયત · Irrigated farm land','ખેતી બિન પિયત · Non-irrigated farm land']};
export const FOOT={agri:'* Other Survey numbers if any. ** Rs. per sq.mts is the base rate for calculation. Large figure: Rs. per acre; in brackets: Rs. per sq. m.',
na:'* Other Survey numbers if any. ** Rs. per sq.mts is the base rate for calculation. Gamtal = village site.',
town:'Town zone figures come from a text copy without table lines, so column names were reconstructed. Assumed to be Rs. per sq. m. Check important figures against the original PDF.'};
export const TGU: Record<string, string> = {"ANAND":"આણંદ","ANKLAV":"આંકલાવ","BORSAD":"બોરસદ","KHAMBHAT":"ખંભાત","PETLAD":"પેટલાદ","SOJITRA":"સોજીત્રા","TARAPUR":"તારાપુર","UMRETH":"ઉમરેઠ","DHORAJI":"ધોરાજી","GONDAL":"ગોંડલ","JAMKANDORNA":"જામકંડોરણા","JASDAN":"જસદણ","JETPUR":"જેતપુર","KOTADA SANGANI":"કોટડા સાંગાણી","LODHIKA":"લોધીકા","MALIYA":"માળીયા","MORBI":"મોરબી","PADDHARI":"પડધરી","RAJKOT":"રાજકોટ","TANKARA":"ટંકારા","UPLETA":"ઉપલેટા","WANKANER":"વાંકાનેર","DEHGAM":"દહેગામ","GANDHINAGAR":"ગાંધીનગર","KALOL":"કલોલ","MANSA":"માણસા","AMRELI":"અમરેલી","BABRA":"બાબરા","BAGASARA":"બગસરા","DHARI":"ધારી","JAFRABAD":"જાફરાબાદ","KHAMBHA":"ખાંભા","KUNKAVAV VADIA":"કુંકાવાવ વડીયા","LATHI":"લાઠી","LILIA":"લીલીયા","RAJULA":"રાજુલા","SAVAR KUNDLA":"સાવરકુંડલા","BECHARAJI":"બેચરાજી","KADI":"કડી","KHERALU":"ખેરાલુ","MAHESANA":"મહેસાણા","SATLASANA":"સતલાસણા","UNJHA":"ઊંઝા","VADNAGAR":"વડનગર","VIJAPUR":"વિજાપુર","VISNAGAR":"વિસનગર","BARWALA":"બરવાળા","BAVLA":"બાવળા","DASKROI":"દસક્રોઈ","DETROJ-RAMPURA":"દેત્રોજ-રામપુરા","DHANDHUKA":"ધંધુકા","DHOLKA":"ધોળકા","MANDAL":"માંડલ","RANPUR":"રાણપુર","SANAND":"સાણંદ","VIRAMGAM":"વિરમગામ"};
const GU=('શૂન્ય એક બે ત્રણ ચાર પાંચ છ સાત આઠ નવ દસ અગિયાર બાર તેર ચૌદ પંદર સોળ સત્તર અઢાર ઓગણીસ વીસ એકવીસ બાવીસ ત્રેવીસ ચોવીસ પચ્ચીસ છવ્વીસ સત્તાવીસ અઠ્ઠાવીસ ઓગણત્રીસ ત્રીસ એકત્રીસ બત્રીસ તેત્રીસ ચોત્રીસ પાંત્રીસ છત્રીસ સાડત્રીસ આડત્રીસ ઓગણચાલીસ ચાલીસ એકતાલીસ બેતાલીસ તેતાલીસ ચુમ્માલીસ પિસ્તાલીસ છેતાલીસ સુડતાલીસ અડતાલીસ ઓગણપચાસ પચાસ એકાવન બાવન ત્રેપન ચોપન પંચાવન છપ્પન સત્તાવન અઠ્ઠાવન ઓગણસાઠ સાઠ એકસઠ બાસઠ ત્રેસઠ ચોસઠ પાંસઠ છાસઠ સડસઠ અડસઠ અગણોસિત્તેર સિત્તેર એકોતેર બોતેર તોતેર ચુમોતેર પંચોતેર છોતેર સિત્યોતેર ઇઠ્યોતેર ઓગણાએંસી એંસી એક્યાસી બ્યાસી ત્યાસી ચોર્યાસી પંચાસી છ્યાસી સત્યાસી અઠ્યાસી નેવ્યાસી નેવું એકાણું બાણું ત્રાણું ચોરાણું પંચાણું છન્નું સત્તાણું અઠ્ઠાણું નવ્વાણું').split(' ');
export const LANG={
en:{firm:'Firm name',addr:'Office address',mob:'Mobile',temp:'Temporary bill (estimate)',final:'Final bill',no:'Bill No.',date:'Date',to:'To (buyer)',seller:'Seller',subject:'Subject: Sale deed',sn:'Survey / plot no.',vg:'Village / town',tk:'Taluka',ds:'District',dn:'Document no.',nd:'Nondh no.',area:'Area',unit:'Unit',rate:'Rate per sq. m (₹)',jantri:'Jantri value',deal:'Agreed deal price',base:'Amount taken for duty and fee',sr:'Sr.',part:'Particulars',amt:'Amount (₹)',gov:'A. Government charges',prof:'B. Professional fee and other charges',duty:'Stamp duty',reg:'Registration fee',vk:'Professional fee',ot:'Other charges',sub:'Sub-total',total:'Total (A + B)',adv:'Less: advance received',refund:'Refundable to client',due:'Balance payable',tot:'Total',words:'In words',rupees:'Rupees',only:'Only',forf:'For',auth:'Authorised signatory',tempNote:'This is a temporary bill. Amounts may change in the final bill.',note:'Jantri value is worked out from an unofficial copy of the 2011 rates with the multiplier shown in the calculator. Verify the current rate and government charges on GARVI before payment.',units:{'1':'sq. m','0.092903':'sq. ft','0.836127':'var','101.17141':'guntha','4046.8564':'acre','10000':'hectare'}},
gu:{firm:'પેઢીનું નામ',addr:'ઓફિસનું સરનામું',mob:'મોબાઇલ',temp:'હંગામી બિલ (અંદાજ)',final:'ફાઇનલ બિલ',no:'બિલ નં.',date:'તારીખ',to:'પ્રતિ (ખરીદનાર)',seller:'વેચનાર',subject:'વિષય: વેચાણ દસ્તાવેજ',sn:'સર્વે / પ્લોટ નં.',vg:'ગામ / શહેર',tk:'તાલુકો',ds:'જિલ્લો',dn:'દસ્તાવેજ નં.',nd:'નોંધ નં.',area:'ક્ષેત્રફળ',unit:'એકમ',rate:'ભાવ પ્રતિ ચો. મી. (₹)',jantri:'જંત્રી કિંમત',deal:'નક્કી થયેલ સોદા કિંમત',base:'ડ્યુટી અને ફી માટે ગણેલ રકમ',sr:'ક્રમ',part:'વિગત',amt:'રકમ (₹)',gov:'A. સરકારી ખર્ચ',prof:'B. વ્યાવસાયિક ફી અને અન્ય ખર્ચ',duty:'સ્ટેમ્પ ડ્યુટી',reg:'રજિસ્ટ્રેશન ફી',vk:'વ્યાવસાયિક ફી',ot:'અન્ય ખર્ચ',sub:'પેટા સરવાળો',total:'કુલ (A + B)',adv:'બાદ: મળેલ એડવાન્સ',refund:'અસીલને પરત કરવાની રકમ',due:'બાકી લેણી રકમ',tot:'કુલ રકમ',words:'શબ્દોમાં',rupees:'રૂપિયા',only:'પૂરા',forf:'વતી:',auth:'અધિકૃત સહી',tempNote:'આ હંગામી બિલ છે. ફાઇનલ બિલમાં રકમ બદલાઈ શકે છે.',note:'જંત્રી કિંમત 2011ના ભાવની બિનસત્તાવાર નકલ અને કેલ્ક્યુલેટરમાં પસંદ કરેલ ગુણાંકથી ગણેલ છે. ચુકવણી પહેલાં GARVI પોર્ટલ પર હાલના ભાવ અને સરકારી ખર્ચ ચકાસો.',units:{'1':'ચો. મી.','0.092903':'ચો. ફૂટ','0.836127':'વાર','101.17141':'ગુંઠા','4046.8564':'એકર','10000':'હેક્ટર'}}};

export function numberToEnglishWords(n: number): string {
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
