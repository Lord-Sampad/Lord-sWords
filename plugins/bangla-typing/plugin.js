/**
 * Signet Word Plugin: Bangla Studio & Typing (v1.0.0)
 * Complete Unicode Bangla input engine (Avro Phonetic, Probhat, National/Jatiya,
 * Bijoy Unicode), interactive keyboard matrix, Bijoy ANSI <-> Unicode converter,
 * conjunct builder data, and calibrated Bangla font catalog.
 */

export const PLUGIN_META = {
  id: 'bangla-typing',
  name: 'Bangla Studio & Typing',
  version: '1.0.0',
};

export const BANGLA_FONTS = [
  {
    name: 'Noto Sans Bengali',
    style: 'Sans-Serif',
    sample: 'আমার সোনার বাংলা',
    recommendedLineHeight: 1.35,
    description: 'Neutral, highly legible modern OpenType Bangla body typeface.',
  },
  {
    name: 'Noto Serif Bengali',
    style: 'Serif',
    sample: 'সাহিত্য ও প্রকাশনা',
    recommendedLineHeight: 1.38,
    description: 'Traditional high-contrast serif face for books and official letters.',
  },
  {
    name: 'Hind Siliguri',
    style: 'Sans-Serif',
    sample: 'আধুনিক প্রতিবেদন',
    recommendedLineHeight: 1.34,
    description: 'Crisp geometric sans optimized for headings, forms, and reports.',
  },
  {
    name: 'Tiro Bangla',
    style: 'Editorial Serif',
    sample: 'বাংলার মুখ আমি দেখিয়াছি',
    recommendedLineHeight: 1.4,
    description: 'Scholarly literary Bangla serif with classical calligraphic proportions.',
  },
  {
    name: 'Anek Bangla',
    style: 'Contemporary Sans',
    sample: 'স্বাধীনতা ও সংস্কৃতি',
    recommendedLineHeight: 1.36,
    description: 'Balanced contemporary typeface pairing Bangla cleanly with Latin text.',
  },
  {
    name: 'Baloo Da 2',
    style: 'Rounded Display',
    sample: 'শুভ নববর্ষ ১৪৩৩',
    recommendedLineHeight: 1.35,
    description: 'Warm, friendly rounded face ideal for invitations and banners.',
  },
  {
    name: 'Galada',
    style: 'Brush Script',
    sample: 'একুশের চেতনা',
    recommendedLineHeight: 1.45,
    description: 'Expressive calligraphic brush display script for titles and covers.',
  },
  {
    name: 'Mina',
    style: 'Geometric',
    sample: 'প্রযুক্তি ও ভবিষ্যৎ',
    recommendedLineHeight: 1.35,
    description: 'Minimalist monoline sans tailored for clean tables and badges.',
  },
  {
    name: 'Kalpurush',
    style: 'System Fallback',
    sample: 'নথি ও দলিলপত্র',
    recommendedLineHeight: 1.35,
    description: 'Classic Bangla standard family (falls back to OS/Noto when absent).',
  },
];

export const BANGLA_CONJUNCTS = [
  { glyph: 'ক্ষ', formula: 'ক + ্ + ষ', avro: 'ksh / x', label: 'Kha-Sha (ক্ষ)' },
  { glyph: 'জ্ঞ', formula: 'জ + ্ + ঞ', avro: 'gg / jn', label: 'Ja-Nyo (জ্ঞ)' },
  { glyph: 'ত্র', formula: 'ত + ্ + র', avro: 'tr', label: 'Ta-Ra (ত্র)' },
  { glyph: 'শ্র', formula: 'শ + ্ + র', avro: 'shr', label: 'Sha-Ra (শ্র)' },
  { glyph: 'প্র', formula: 'প + ্ + র', avro: 'pr', label: 'Pa-Ra (প্র)' },
  { glyph: 'ক্র', formula: 'ক + ্ + র', avro: 'kr', label: 'Ka-Ra (ক্র)' },
  { glyph: 'গ্র', formula: 'গ + ্ + র', avro: 'gr', label: 'Ga-Ra (গ্র)' },
  { glyph: 'দ্র', formula: 'দ + ্ + র', avro: 'dr', label: 'Da-Ra (দ্র)' },
  { glyph: 'ব্র', formula: 'ব + ্ + র', avro: 'br', label: 'Ba-Ra (ব্র)' },
  { glyph: 'ক্ত', formula: 'ক + ্ + ত', avro: 'kt', label: 'Ka-Ta (ক্ত)' },
  { glyph: 'ন্ত', formula: 'ন + ্ + ত', avro: 'nt', label: 'Na-Ta (ন্ত)' },
  { glyph: 'ন্দ', formula: 'ন + ্ + দ', avro: 'nd', label: 'Na-Da (ন্দ)' },
  { glyph: 'ন্ধ', formula: 'ন + ্ + ধ', avro: 'ndh', label: 'Na-Dha (ন্ধ)' },
  { glyph: 'ঞ্চ', formula: 'ঞ + ্ + চ', avro: 'nch', label: 'Nyo-Cha (ঞ্চ)' },
  { glyph: 'ঞ্জ', formula: 'ঞ + ্ + জ', avro: 'nj', label: 'Nyo-Ja (ঞ্জ)' },
  { glyph: 'ঙ্ক', formula: 'ঙ + ্ + ক', avro: 'nk', label: 'Umo-Ka (ঙ্ক)' },
  { glyph: 'ঙ্গ', formula: 'ঙ + ্ + গ', avro: 'ngg', label: 'Umo-Ga (ঙ্গ)' },
  { glyph: 'ষ্ট', formula: 'ষ + ্ + ট', avro: 'ShT', label: 'Sha-Ta (ষ্ট)' },
  { glyph: 'ষ্ঠ', formula: 'ষ + ্ + ঠ', avro: 'ShTh', label: 'Sha-Tha (ষ্ঠ)' },
  { glyph: 'ষ্ণ', formula: 'ষ + ্ + ণ', avro: 'ShN', label: 'Sha-Na (ষ্ণ)' },
  { glyph: 'স্ত', formula: 'স + ্ + ত', avro: 'st', label: 'Sa-Ta (স্ত)' },
  { glyph: 'স্থ', formula: 'স + ্ + থ', avro: 'sth', label: 'Sa-Tha (স্থ)' },
  { glyph: 'স্ব', formula: 'স + ্ + ব', avro: 'sw', label: 'Sa-Ba (স্ব)' },
  { glyph: 'স্ম', formula: 'স + ্ + ম', avro: 'sm', label: 'Sa-Ma (স্ম)' },
  { glyph: 'হ্ম', formula: 'হ + ্ + ম', avro: 'hm', label: 'Ha-Ma (হ্ম)' },
  { glyph: 'হ্ণ', formula: 'হ + ্ + ণ', avro: 'hN', label: 'Ha-Na (হ্ণ)' },
  { glyph: 'ত্ত্ব', formula: 'ত + ্ + ত + ্ + ব', avro: 'ttw', label: 'Ta-Ta-Ba (ত্ত্ব)' },
  { glyph: 'ক্ষ্ম', formula: 'ক + ্ + ষ + ্ + ম', avro: 'kshm', label: 'Ksha-Ma (ক্ষ্ম)' },
  { glyph: '্য', formula: '্ + য', avro: 'y (Jophola)', label: 'Jophola (্য)' },
  { glyph: '্র', formula: '্ + র', avro: 'r (Rophola)', label: 'Rophola (্র)' },
  { glyph: 'র‍্য', formula: 'র + ZWJ + ্ + য', avro: 'r``y', label: 'Ra-Jophola (র‍্য)' },
];

export const BANGLA_VOWELS_AND_SIGNS = [
  { glyph: 'অ', name: 'Shore O', kar: '', keyHint: 'o' },
  { glyph: 'আ', name: 'Shore Aa', kar: 'া', keyHint: 'a' },
  { glyph: 'ই', name: 'Hrosho I', kar: 'ি', keyHint: 'i' },
  { glyph: 'ঈ', name: 'Dirgho II', kar: 'ী', keyHint: 'I' },
  { glyph: 'উ', name: 'Hrosho U', kar: 'ু', keyHint: 'u' },
  { glyph: 'ঊ', name: 'Dirgho UU', kar: 'ূ', keyHint: 'U' },
  { glyph: 'ঋ', name: 'Rri', kar: 'ৃ', keyHint: 'rri' },
  { glyph: 'এ', name: 'E', kar: 'ে', keyHint: 'e' },
  { glyph: 'ঐ', name: 'OI', kar: 'ৈ', keyHint: 'OI' },
  { glyph: 'ও', name: 'O', kar: 'ো', keyHint: 'O' },
  { glyph: 'ঔ', name: 'OU', kar: 'ৌ', keyHint: 'OU' },
];

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(text) {
  return String(text ?? '').replace(/[0-9]/g, (d) => BANGLA_DIGITS[Number(d)]);
}

export function toEnglishDigits(text) {
  return String(text ?? '').replace(/[০-৯]/g, (ch) => String(BANGLA_DIGITS.indexOf(ch)));
}

export function formatBanglaDate(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const monthsBn = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ];
  const day = toBanglaDigits(d.getDate());
  const month = monthsBn[d.getMonth()] || 'জানুয়ারি';
  const year = toBanglaDigits(d.getFullYear());
  return `${day} ${month} ${year}`;
}

export function isBanglaChar(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (code >= 0x0980 && code <= 0x09ff) || code === 0x0964 || code === 0x0965;
}

export function isBanglaConsonant(ch) {
  if (!ch) return false;
  const c = ch.charCodeAt(0);
  return (c >= 0x0995 && c <= 0x09b9) || (c >= 0x09dc && c <= 0x09df) || c === 0x09ce;
}

// High-frequency Bangla & Banglish lexicon with top-3 similar-pronunciation spellings
const PHONETIC_LEXICON = {
  // Pronouns & Core Grammar
  ami: ['আমি', 'আমী', 'আমিই'],
  amra: ['আমরা', 'আমড়া', 'আম্রা'],
  amar: ['আমার', 'আমর', 'আমারই'],
  amader: ['আমাদের', 'আমাদেরই', 'আমাদেরকে'],
  amake: ['আমাকে', 'আমকে', 'আমাকেই'],
  tumi: ['তুমি', 'তুমী', 'টুমি'],
  tomra: ['তোমরা', 'তোমড়া', 'তমরা'],
  tomar: ['তোমার', 'তোমারই', 'টমার'],
  tomader: ['তোমাদের', 'তোমাদেরই', 'টমাদের'],
  tomake: ['তোমাকে', 'তোমাকেও', 'টমাকে'],
  tui: ['তুই', 'তুঈ', 'টুই'],
  tor: ['তোর', 'তোরই', 'টোর'],
  apni: ['আপনি', 'আপনী', 'আপণি'],
  apnara: ['আপনারা', 'আপণারা', 'আপনারাও'],
  apnar: ['আপনার', 'আপণার', 'আপনারই'],
  apnake: ['আপনাকে', 'আপনাকেও', 'আপণাকে'],
  she: ['সে', 'শে', 'সেই'],
  shey: ['সে', 'সেই', 'শে'],
  se: ['সে', 'সেই', 'শে'],
  tar: ['তার', 'তাঁর', 'তাড়'],
  tara: ['তারা', 'তাড়া', 'তাঁরা'],
  tader: ['তাদের', 'তাঁদের', 'তাদেরই'],
  take: ['তাকে', 'তাঁকে', 'থাকে'],
  uni: ['উনি', 'উনী', 'উনিই'],
  ini: ['ইনি', 'ইনী', 'ইনিই'],
  eta: ['এটা', 'এটাও', 'এতা'],
  ota: ['ওটা', 'ওটাও', 'ওতা'],
  seta: ['সেটা', 'সেটাও', 'শেটা'],
  sheta: ['সেটা', 'সেটাও', 'শেটা'],
  egulo: ['এগুলো', 'এগুলি', 'এগুলা'],
  segulo: ['সেগুলো', 'সেগুলি', 'সেগুলা'],
  kichu: ['কিছু', 'কিচু', 'কীছু'],
  keu: ['কেউ', 'কেও', 'কেউই'],
  kew: ['কেউ', 'কেও', 'কেউই'],
  sob: ['সব', 'শব', 'সবই'],
  shob: ['সব', 'শব', 'সবই'],
  shobai: ['সবাই', 'সবায়', 'সবাঈ'],
  sobai: ['সবাই', 'সবায়', 'সবাঈ'],
  sobcheye: ['সবচেয়ে', 'সবচাইতে', 'সবচে'],
  ke: ['কে', 'কেউ', 'কেঁ'],
  ki: ['কি', 'কী', 'কিই'],
  keno: ['কেন', 'কেনো', 'ক্যানো'],
  kothay: ['কোথায়', 'কোথাই', 'কথায়'],
  kothai: ['কোথায়', 'কোথাই', 'কথায়'],
  kokhon: ['কখন', 'কখোন', 'কখনো'],
  kivabe: ['কীভাবে', 'কিভাবে', 'কীভাভে'],
  kibhabe: ['কীভাবে', 'কিভাবে', 'কীভাভে'],
  kemon: ['কেমন', 'কেমোন', 'ক্যামন'],
  koto: ['কত', 'কতো', 'কতই'],
  kon: ['কোন', 'কোন্', 'কৌন'],
  konta: ['কোনটা', 'কোনটি', 'কোনটাও'],

  // Verbs & Auxiliary Tenses
  achen: ['আছেন', 'আছো', 'আছেনই'],
  achi: ['আছি', 'আছিই', 'আচি'],
  acchi: ['আছি', 'আচ্ছি', 'আছিই'],
  acho: ['আছো', 'আছ', 'আচো'],
  ache: ['আছে', 'আছেই', 'আচে'],
  chilo: ['ছিল', 'ছিলো', 'ছীল'],
  chhilo: ['ছিল', 'ছিলো', 'ছীল'],
  chilam: ['ছিলাম', 'ছীলাম', 'চিলাম'],
  korbo: ['করব', 'করবো', 'করবোই'],
  korbe: ['করবে', 'করবেই', 'করভে'],
  korben: ['করবেন', 'করবেনই', 'করভেন'],
  korchi: ['করছি', 'কোরছি', 'করচি'],
  korche: ['করছে', 'করচে', 'করছেন'],
  korchilo: ['করছিল', 'করছিলো', 'করচিল'],
  korechi: ['করেছি', 'করেচি', 'করেছিই'],
  koreche: ['করেছে', 'করেচে', 'করেছেন'],
  korlam: ['করলাম', 'করলুম', 'করলামই'],
  kori: ['করি', 'করিই', 'কড়ি'],
  koro: ['করো', 'কর', 'কড়ো'],
  kore: ['করে', 'কড়ে', 'করেই'],
  kora: ['করা', 'কড়া', 'করাও'],
  korte: ['করতে', 'করতেই', 'করতেও'],
  korle: ['করলে', 'করলেই', 'করলেহ'],
  khai: ['খাই', 'খায়', 'খায়ী'],
  khao: ['খাও', 'খাঁও', 'খাওও'],
  khay: ['খায়', 'খাই', 'খাঁয়'],
  khabo: ['খাব', 'খাবো', 'খাঁবো'],
  khabe: ['খাবে', 'খাবেই', 'খাভে'],
  khacchi: ['খাচ্ছি', 'খাচ্চি', 'খাঁচ্ছি'],
  khacche: ['খাচ্ছে', 'খাচ্চে', 'খাচ্ছেন'],
  khelam: ['খেলাম', 'খেলুম', 'খেয়েছি'],
  kheyechi: ['খেয়েছি', 'খেয়েচি', 'খাইছি'],
  khete: ['খেতে', 'খেতেই', 'খেতেও'],
  khawa: ['খাওয়া', 'খাঁওয়া', 'খাওআ'],
  khaoa: ['খাওয়া', 'খাঁওয়া', 'খাওআ'],
  jai: ['যাই', 'যায়', 'জাই'],
  jao: ['যাও', 'জাও', 'যাঁও'],
  jay: ['যায়', 'যাই', 'জায়'],
  jabo: ['যাব', 'যাবো', 'জাবো'],
  jabe: ['যাবে', 'জাবে', 'যাবেই'],
  jaben: ['যাবেন', 'জাবেন', 'যাবেনই'],
  jacchi: ['যাচ্ছি', 'জাচ্ছি', 'যাচ্চি'],
  jacche: ['যাচ্ছে', 'জাচ্ছে', 'যাচ্ছেন'],
  gelam: ['গেলাম', 'গেলুম', 'গিয়েছি'],
  giyechi: ['গিয়েছি', 'গিয়েচি', 'গেছি'],
  giyeche: ['গিয়েছে', 'গিয়েচে', 'গেছে'],
  jaoa: ['যাওয়া', 'জাওয়া', 'যাওআ'],
  jawa: ['যাওয়া', 'জাওয়া', 'যাওআ'],
  jete: ['যেতে', 'জেতে', 'যেতেই'],
  ashi: ['আসি', 'আশী', 'আসিই'],
  asi: ['আসি', 'আছি', 'আশী'],
  asho: ['আসো', 'এসো', 'আস'],
  ashe: ['আসে', 'আশে', 'আসেই'],
  ashbo: ['আসব', 'আসবো', 'আশবো'],
  ashbe: ['আসবে', 'আশবে', 'আসবেই'],
  ashchi: ['আসছি', 'আশছি', 'আসচি'],
  ashche: ['আসছে', 'আশছে', 'আসছেন'],
  elam: ['এলাম', 'এলুম', 'এসেছি'],
  eshechi: ['এসেছি', 'এসেচি', 'আসছি'],
  esheche: ['এসেছে', 'এসেচে', 'আসছে'],
  asha: ['আসা', 'আশা', 'আসাও'],
  aste: ['আসতে', 'আশতে', 'আসতেই'],
  thaki: ['থাকি', 'থাকী', 'টাকি'],
  thako: ['থাকো', 'থাক', 'থাকোও'],
  thake: ['থাকে', 'থেকে', 'থাকেই'],
  thakbo: ['থাকব', 'থাকবো', 'থাকবই'],
  thakbe: ['থাকবে', 'থাকবেই', 'টাকবে'],
  thakchi: ['থাকছি', 'থাকচি', 'থাকছিই'],
  thaka: ['থাকা', 'টাকা', 'থাকাও'],
  thakte: ['থাকতে', 'থাকতেই', 'টাকতে'],
  dekhi: ['দেখি', 'দেখী', 'দেখিই'],
  dekho: ['দেখো', 'দেখ', 'দেখোও'],
  dekhe: ['দেখে', 'দেখেই', 'ডেকে'],
  dekhbo: ['দেখব', 'দেখবো', 'দেখবই'],
  dekhbe: ['দেখবে', 'দেখবেই', 'ডেখবে'],
  dekhchi: ['দেখছি', 'দেখচি', 'দেখছিই'],
  dekhechi: ['দেখেছি', 'দেখেচি', 'দেখছি'],
  dekhlam: ['দেখলাম', 'দেখলুম', 'দেখেছি'],
  dekha: ['দেখা', 'দেখাও', 'ডেখা'],
  dekhte: ['দেখতে', 'দেখতেই', 'দেখতেও'],
  shuni: ['শুনি', 'সুণি', 'শুনিই'],
  shono: ['শোনো', 'শোন', 'সোনো'],
  shone: ['শোনে', 'সোনে', 'শোনেই'],
  shunbo: ['শুনব', 'শুনবো', 'সুনবো'],
  shunchi: ['শুনছি', 'শুনচি', 'সুনছি'],
  shunlam: ['শুনলাম', 'শুনলুম', 'শুনেছি'],
  shona: ['শোনা', 'সোনা', 'শোণা'],
  boli: ['বলি', 'বলী', 'বলিই'],
  bolo: ['বলো', 'বল', 'বোলো'],
  bolen: ['বলেন', 'বলুন', 'বোলেন'],
  bolun: ['বলুন', 'বোলুন', 'বলোন'],
  bole: ['বলে', 'বলেই', 'বোল'],
  bolbo: ['বলব', 'বলবো', 'বোলবো'],
  bolbe: ['বলবে', 'বলবেই', 'বোলবে'],
  bolchi: ['বলছি', 'বোলছি', 'বলচি'],
  bollam: ['বললাম', 'বললুম', 'বলেছি'],
  bolechi: ['বলেছি', 'বলেচি', 'বলছি'],
  bola: ['বলা', 'বোল', 'বলাও'],
  bolte: ['বলতে', 'বলতেই', 'বোলতে'],
  likhi: ['লিখি', 'লিখী', 'লীখি'],
  likho: ['লিখো', 'লিখ', 'লেখো'],
  likhe: ['লিখে', 'লেখে', 'লিখেই'],
  likhbo: ['লিখব', 'লিখবো', 'লীখবো'],
  likhchi: ['লিখছি', 'লিখচি', 'লেখছি'],
  lekha: ['লেখা', 'লিখা', 'লেখাও'],
  pori: ['পড়ি', 'পরি', 'পরী'],
  poro: ['পড়ো', 'পরো', 'পড়'],
  pore: ['পরে', 'পড়ে', 'পোড়ে'],
  porbo: ['পড়ব', 'পড়বো', 'পরবো'],
  porchi: ['পড়ছি', 'পরছি', 'পড়চি'],
  porchhi: ['পড়ছি', 'পড়চ্ছি', 'পরছি'],
  pora: ['পড়া', 'পরা', 'পোড়া'],
  porte: ['পড়তে', 'পরতে', 'পড়তেই'],
  pai: ['পাই', 'পায়', 'পায়ী'],
  pao: ['পাও', 'পাওয়াও', 'পাঁও'],
  pay: ['পায়', 'পাই', 'পাঁয়'],
  pabo: ['পাব', 'পাবো', 'পাঁবো'],
  pabe: ['পাবে', 'পাবেই', 'পাভে'],
  pacchi: ['পাচ্ছি', 'পাচ্চি', 'পাচ্ছিই'],
  pelam: ['পেলাম', 'পেলুম', 'পেয়েছি'],
  peyechi: ['পেয়েছি', 'পেয়েচি', 'পাইছি'],
  dei: ['দেই', 'দিই', 'দই'],
  dao: ['দাও', 'ঢাও', 'দাঁও'],
  dey: ['দেয়', 'দিয়ে', 'দেই'],
  debo: ['দেব', 'দেবো', 'দিব'],
  dibo: ['দিব', 'দেব', 'দিবো'],
  debe: ['দেবে', 'দিবে', 'দেবেই'],
  dicchi: ['দিচ্ছি', 'দিচ্চি', 'দিচ্ছিই'],
  dilam: ['দিলাম', 'দিলুম', 'দিয়েছি'],
  diyechi: ['দিয়েছি', 'দিয়েচি', 'দিছি'],
  nei: ['নেই', 'নিই', 'নাই'],
  nao: ['নাও', 'নিয়ে', 'নাওও'],
  ney: ['নেয়', 'নিয়ে', 'নেই'],
  nebo: ['নেব', 'নিব', 'নেবো'],
  nibo: ['নিব', 'নেব', 'নিবো'],
  nicchi: ['নিচ্ছি', 'নিচ্চি', 'নিচ্ছিই'],
  nilam: ['নিলাম', 'নিলুম', 'নিয়েছি'],
  jani: ['জানি', 'জানী', 'জানিই'],
  jano: ['জানো', 'জান', 'জানোও'],
  jane: ['জানে', 'জানেই', 'যানে'],
  janbo: ['জানব', 'জানবো', 'যানবো'],
  jana: ['জানা', 'জানাও', 'যানা'],
  pari: ['পারি', 'পারী', 'পাড়ি'],
  paro: ['পারো', 'পার', 'পাড়ো'],
  pare: ['পারে', 'পাড়ে', 'পারেই'],
  parbo: ['পারব', 'পারবো', 'পাড়বো'],
  parchi: ['পারছি', 'পারচি', 'পাড়ছি'],
  chai: ['চাই', 'চায়', 'চায়ী'],
  chao: ['চাও', 'চাওও', 'ছাঁও'],
  chay: ['চায়', 'চাই', 'ছায়'],
  chaibo: ['চাইব', 'চাইবো', 'চায়বো'],
  bhalobashi: ['ভালোবাসি', 'ভালবাসি', 'ভালোবাসী'],
  valobashi: ['ভালোবাসি', 'ভালবাসি', 'ভালোবাসী'],
  bujhi: ['বুঝি', 'বুঝী', 'বুজহি'],
  bujho: ['বুঝো', 'বোঝো', 'বুঝ'],
  bujhechi: ['বুঝেছি', 'বুজহেছি', 'বুঝছি'],
  ghumai: ['ঘুমাই', 'ঘুমায়', 'ঘুমায়ী'],
  ghumabo: ['ঘুমাব', 'ঘুমাবো', 'ঘুমাভ'],
  hobe: ['হবে', 'হবেই', 'হোবে'],
  hoy: ['হয়', 'হই', 'হয়তো'],
  hoye: ['হয়ে', 'হয়েই', 'হোয়ে'],
  hoyeche: ['হয়েছে', 'হয়েচে', 'হয়েছিল'],
  hocche: ['হচ্ছে', 'হচ্চে', 'হচ্ছেই'],

  // Connectors, Adverbs, Numerals
  ekhon: ['এখন', 'এখোন', 'এখনই'],
  tokhon: ['তখন', 'তখোন', 'তখনই'],
  age: ['আগে', 'আগেই', 'আগেও'],
  pore: ['পরে', 'পড়ে', 'পোড়ে'],
  sathe: ['সাথে', 'শাথে', 'সাথেই'],
  shathe: ['সাথে', 'শাথে', 'সাথেই'],
  jonno: ['জন্য', 'যন্য', 'জন্যে'],
  jonne: ['জন্যে', 'জন্য', 'যন্যে'],
  theke: ['থেকে', 'থেঁকে', 'থেকেই'],
  diye: ['দিয়ে', 'দিয়েই', 'ডিয়ে'],
  niye: ['নিয়ে', 'নিয়েই', 'ণীয়ে'],
  chara: ['ছাড়া', 'চারা', 'ছারা'],
  moddhe: ['মধ্যে', 'মদ্ধ্যে', 'মধে'],
  opore: ['ওপরে', 'উপরে', 'ওপড়ে'],
  upore: ['উপরে', 'ওপরে', 'উপড়ে'],
  niche: ['নিচে', 'নীচে', 'নিছে'],
  samne: ['সামনে', 'শামনে', 'সামণে'],
  piche: ['পিছে', 'পিছনে', 'পীছে'],
  pashe: ['পাশে', 'পাসে', 'পাষ'],
  kache: ['কাছে', 'কাচে', 'কাছেই'],
  dure: ['দূরে', 'দুরে', 'ডূরে'],
  bhetore: ['ভেতরে', 'ভিতরে', 'ভেতোরে'],
  vitore: ['ভিতরে', 'ভেতরে', 'ভীতোরে'],
  baire: ['বাইরে', 'বাহিরে', 'বাইড়ে'],
  ebong: ['এবং', 'এবংই', 'এভং'],
  ar: ['আর', 'আড়', 'আরও'],
  aro: ['আরও', 'আরো', 'আড়ো'],
  othoba: ['অথবা', 'অথভা', 'অতবা'],
  jodi: ['যদি', 'যদী', 'জদি'],
  tobe: ['তবে', 'তবেই', 'তভে'],
  kintu: ['কিন্তু', 'কিনতু', 'কীন্তু'],
  tai: ['তাই', 'তায়', 'তাইতো'],
  onek: ['অনেক', 'অণেক', 'অনেকই'],
  khub: ['খুব', 'খূব', 'খুবই'],
  beshi: ['বেশি', 'বেশী', 'বেসি'],
  kom: ['কম', 'কোম', 'কমই'],
  shudhu: ['শুধু', 'সুধু', 'শুধূ'],
  sudhu: ['শুধু', 'সুধু', 'শুধূ'],
  abar: ['আবার', 'আভাড়', 'আবারও'],
  hoyto: ['হয়তো', 'হয়ত', 'হইতো'],
  oboshshoi: ['অবশ্যই', 'অবস্যই', 'অভশ্যই'],
  obosshoi: ['অবশ্যই', 'অবস্যই', 'অভশ্যই'],
  na: ['না', 'ণা', 'নাও'],
  nai: ['নাই', 'নেই', 'নায়'],
  noy: ['নয়', 'নই', 'নয়তো'],
  ha: ['হ্যাঁ', 'হা', 'হাঁ'],
  hyan: ['হ্যাঁ', 'হ্যান', 'হাঁ'],
  ek: ['এক', 'এঁক', 'একটি'],
  dui: ['দুই', 'দুঁই', 'দুইটি'],
  tin: ['তিন', 'টিন', 'তীন'],
  char: ['চার', 'চাড়', 'ছার'],
  pach: ['পাঁচ', 'পাচ', 'পাছ'],
  choy: ['ছয়', 'ছই', 'ছোয়'],
  shat: ['সাত', 'শাট', 'সাতটি'],
  aat: ['আট', 'আত', 'আটটি'],
  noyta: ['নয়টা', 'নয়টি', 'নইটা'],
  dosh: ['দশ', 'দস', 'দষ'],

  // Food, Daily Life, Greetings, Literature
  bhaat: ['ভাত', 'ভাট', 'ভাত্'],
  bhat: ['ভাত', 'ভাট', 'ভাত্'],
  vaat: ['ভাত', 'ভাট', 'ভাত্'],
  vat: ['ভাত', 'ভাট', 'ভাত্'],
  mach: ['মাছ', 'মাস', 'মাচ'],
  maach: ['মাছ', 'মাস', 'মাচ'],
  dal: ['ডাল', 'দাল', 'ঢাল'],
  daal: ['ডাল', 'দাল', 'ঢাল'],
  dim: ['ডিম', 'দিম', 'ডীম'],
  deem: ['ডিম', 'ডীম', 'দিম'],
  ruti: ['রুটি', 'রুঠি', 'রুটী'],
  mangsho: ['মাংস', 'মাংশ', 'মাঙস'],
  torkari: ['তরকারি', 'তরকারী', 'টরকারি'],
  alu: ['আলু', 'আলূ', 'আলো'],
  peyaj: ['পেঁয়াজ', 'পেয়াজ', 'পিয়াজ'],
  morich: ['মরিচ', 'মরিছ', 'মরীচ'],
  chini: ['চিনি', 'চিনী', 'ছিনি'],
  lobon: ['লবণ', 'লবন', 'লোবণ'],
  mishti: ['মিষ্টি', 'মিস্টি', 'মিশটি'],
  doi: ['দই', 'দৈ', 'দোই'],
  pani: ['পানি', 'পাণি', 'পানী'],
  jol: ['জল', 'জ্বল', 'যল'],
  dudh: ['দুধ', 'দূধ', 'দুদ'],
  doodh: ['দুধ', 'দূধ', 'দুদ'],
  cha: ['চা', 'ছা', 'চাঁ'],
  chaa: ['চা', 'চাঁ', 'ছা'],
  khabar: ['খাবার', 'খবর', 'খাঁবার'],
  nasta: ['নাস্তা', 'নাশতা', 'নাসতা'],
  fol: ['ফল', 'ফোল', 'ভল'],
  aam: ['আম', 'আঁম', 'আমই'],
  kola: ['কলা', 'কোলা', 'কলাও'],
  bangla: ['বাংলা', 'বাঙলা', 'বাঙ্গালা'],
  bangladesh: ['বাংলাদেশ', 'বাঙ্গালাদেশ', 'বঙ্গদেশ'],
  bangladeshi: ['বাংলাদেশি', 'বাংলাদেশী', 'বাঙ্গালী'],
  bangali: ['বাঙালি', 'বাঙ্গালী', 'বাঙালী'],
  sonar: ['সোনার', 'শোনার', 'সোনা'],
  sona: ['সোনা', 'শোনা', 'শোণা'],
  shona: ['শোনা', 'সোনা', 'শোণা'],
  bhalo: ['ভালো', 'ভাল', 'ভালোও'],
  valo: ['ভালো', 'ভাল', 'ভালোও'],
  kharab: ['খারাপ', 'খারাব', 'খাড়াপ'],
  kharap: ['খারাপ', 'খারাব', 'খাড়াপ'],
  sundor: ['সুন্দর', 'শুন্দর', 'সুন্দোর'],
  shundor: ['সুন্দর', 'শুন্দর', 'সুন্দোর'],
  dhonnobad: ['ধন্যবাদ', 'ধন্যবাধ', 'ধন্নবাদ'],
  shuvo: ['শুভ', 'শুভো', 'সুভ'],
  ekushey: ['একুশে', 'একুশ', 'একুশেও'],
  ekattor: ['একাত্তর', 'একাত্তোর', 'একাত্তরই'],
  bhasha: ['ভাষা', 'ভাসা', 'ভাষাও'],
  vasa: ['ভাষা', 'ভাসা', 'ভাষাও'],
  shikkha: ['শিক্ষা', 'শিখা', 'সিক্ষা'],
  shikkhok: ['শিক্ষক', 'শিকখক', 'সিক্ষক'],
  chhatro: ['ছাত্র', 'চাত্র', 'ছাত্রো'],
  chhatri: ['ছাত্রী', 'ছাত্রি', 'চাত্রী'],
  shikkharthi: ['শিক্ষার্থী', 'শিক্ষার্থি', 'ছাত্র'],
  bhalobasha: ['ভালোবাসা', 'ভালবাসা', 'প্রেম'],
  valobasha: ['ভালোবাসা', 'ভালবাসা', 'প্রেম'],
  kothopokothon: ['কথোপকথন', 'কথপকথন', 'আলাপ'],
  bondhutto: ['বন্ধুত্ব', 'বন্ধুত্বের', 'সখ্য'],
  rokkha: ['রক্ষা', 'রক্খা', 'বাঁচানো'],
  lokkho: ['লক্ষ্য', 'লক্ষ', 'উদ্দেশ্য'],
  pokkho: ['পক্ষ', 'পক্খ', 'দিক'],
  brikkho: ['বৃক্ষ', 'গাছ', 'তরু'],
  notebook: ['নোটবুক', 'নোটবই', 'খাতা'],
  pencil: ['পেন্সিল', 'পেনসিল', 'পেন্সীল'],
  biscuit: ['বিস্কুট', 'বিস্কিট', 'বিস্কুইট'],
  track: ['ট্র্যাক', 'ট্রাক', 'পথ'],
  truck: ['ট্রাক', 'ট্রাক্টর', 'গাড়ি'],
  match: ['ম্যাচ', 'খেলা', 'মিল'],
  bridge: ['ব্রিজ', 'সেতু', 'পুল'],
  chocolate: ['চকলেট', 'চকোলেট', 'চকলেটই'],
  prothom: ['প্রথম', 'প্রথোম', 'প্রথমত'],
  cholo: ['চলো', 'চল', 'চোলো'],
  jibon: ['জীবন', 'জিবন', 'জী্বন'],
  manush: ['মানুষ', 'মানুস', 'মানুশ'],
  desh: ['দেশ', 'দেস', 'দেষ'],
  dhaka: ['ঢাকা', 'ডাকা', 'ধাকা'],
  chattogram: ['চট্টগ্রাম', 'চট্রগ্রাম', 'চট্টগ্রামই'],
  sylhet: ['সিলেট', 'সিলেত', 'শীলেট'],
  rajshahi: ['রাজশাহী', 'রাজশাহি', 'রাজসাহী'],
  khulna: ['খুলনা', 'খূলনা', 'খুলণা'],
  barishal: ['বরিশাল', 'বরিসাল', 'বড়িশাল'],
  rangpur: ['রংপুর', 'রঙপুর', 'রঙ্গপুর'],
  kotha: ['কথা', 'কোথা', 'কথাও'],
  gaan: ['গান', 'গাঁন', 'গানের'],
  gan: ['গান', 'গণ', 'গাঁন'],
  kobita: ['কবিতা', 'কবীতা', 'কবিতাও'],
  boi: ['বই', 'বৈ', 'বইটি'],
  khata: ['খাতা', 'খাটা', 'খাঁতা'],
  kagoj: ['কাগজ', 'কাগয', 'কাগোয'],
  kolom: ['কলম', 'কলোম', 'কলমই'],
  brishti: ['বৃষ্টি', 'ব্রিশটি', 'ব্রিষ্টি'],
  akashe: ['আকাশে', 'আকাসে', 'আকাশেই'],
  akash: ['আকাশ', 'আকাস', 'আকাষ'],
  nodi: ['নদী', 'নদি', 'নদির'],
  nodir: ['নদীর', 'নদির', 'নদীরে'],
  phul: ['ফুল', 'ফূল', 'ভুল'],
  ful: ['ফুল', 'ফূল', 'ভুল'],
  shondha: ['সন্ধ্যা', 'সন্ধা', 'সন্দ্যা'],
  probhat: ['প্রভাত', 'প্রভাট', 'প্রবাত'],
  priyo: ['প্রিয়', 'প্রীয়', 'প্ৰিয়'],
  shomoy: ['সময়', 'সমই', 'শময়'],
  somoy: ['সময়', 'সমই', 'শময়'],
  nam: ['নাম', 'নামেই', 'ণাম'],
  naam: ['নাম', 'নামেই', 'ণাম'],
  thik: ['ঠিক', 'ঠীক', 'থিক'],
  thak: ['থাক', 'থাক্', 'টাক'],
  chithi: ['চিঠি', 'চিটি', 'চীঠি'],
  protibedon: ['প্রতিবেদন', 'প্রতিবেদণ', 'প্রতীবেদন'],
  swadhinota: ['স্বাধীনতা', 'স্বাধিনতা', 'সাধীনতা'],
  noboborsho: ['নববর্ষ', 'নববর্শ', 'নববর্স'],
  baisakh: ['বৈশাখ', 'বইশাখ', 'বৈসাখ'],
  boishakh: ['বৈশাখ', 'বইশাখ', 'বৈসাখ'],
  bari: ['বাড়ি', 'বারি', 'ভারী'],
  basha: ['বাসা', 'ভাষা', 'বাশা'],
  bashay: ['বাসায়', 'বাসাই', 'ভাষায়'],
  ghor: ['ঘর', 'ঘোর', 'গর'],
  din: ['দিন', 'দীন', 'ডিন'],
  mon: ['মন', 'মণ', 'মৌন'],
  rat: ['রাত', 'রাট', 'রাত্'],
  raat: ['রাত', 'রাট', 'রাত্'],
  shokal: ['সকাল', 'শকাল', 'সকালই'],
  dupur: ['দুপুর', 'দুপূর', 'দূপুর'],
  bikal: ['বিকাল', 'বিকেল', 'বীকাল'],
  bikel: ['বিকেল', 'বিকাল', 'বীকেল'],
  aj: ['আজ', 'আয', 'আজই'],
  ajke: ['আজকে', 'আজকেই', 'আযকে'],
  kal: ['কাল', 'কালকে', 'কালো'],
  kalke: ['কালকে', 'কালকেই', 'কাল'],
  bondhu: ['বন্ধু', 'বন্দু', 'বন্ধূ'],
  baba: ['বাবা', 'ভাবা', 'বাবাই'],
  ma: ['মা', 'মাঁ', 'মাও'],
  maa: ['মা', 'মাঁ', 'মাও'],
  bhai: ['ভাই', 'ভায়', 'ভাঈ'],
  bon: ['বোন', 'বন', 'বোণ'],
  dada: ['দাদা', 'ডাডা', 'দাদাও'],
  didi: ['দিদি', 'দীদি', 'ডিডি'],
  chele: ['ছেলে', 'চেলে', 'ছেলেই'],
  meye: ['মেয়ে', 'মেয়েই', 'ম্যে'],
  taka: ['টাকা', 'থাকা', 'টাকাও'],
  kaj: ['কাজ', 'কায', 'কাজই'],
  chaad: ['চাঁদ', 'চাদ', 'চাড'],
  chad: ['চাঁদ', 'চাদ', 'চাড'],
  bhul: ['ভুল', 'ভূল', 'ফুল'],
  shukh: ['সুখ', 'শুখ', 'সূখ'],
  dukkho: ['দুঃখ', 'দুক্ষ', 'দুখ'],
  shotti: ['সত্যি', 'শত্তি', 'সত্তি'],
  gram: ['গ্রাম', 'গ্র্যাম', 'গ্ৰাম'],
  shohor: ['শহর', 'সহর', 'শোহর'],
  bazar: ['বাজার', 'ভাজার', 'বাজাড়'],
  rasta: ['রাস্তা', 'রাশতা', 'রাসতা'],
  math: ['মাঠ', 'মাত', 'ম্যাথ'],
  hat: ['হাত', 'হাট', 'হাত্'],
  haat: ['হাত', 'হাট', 'হাত্'],
  chokh: ['চোখ', 'চখ', 'ছোখ'],
  matha: ['মাথা', 'মাতা', 'মাঠা'],
  hridoy: ['হৃদয়', 'হৃদই', 'হ্রিদয়'],

  // Institutions, Tech, Transport & Everyday English Loanwords in Bengali
  school: ['স্কুল', 'স্কূল', 'ইশকুল'],
  college: ['কলেজ', 'কলিজ', 'মহাবিদ্যালয়'],
  university: ['ইউনিভার্সিটি', 'বিশ্ববিদ্যালয়', 'ভার্সিটি'],
  office: ['অফিস', 'অফীস', 'কার্যালয়'],
  hospital: ['হাসপাতাল', 'হসপিটাল', 'চিকিৎসালয়'],
  doctor: ['ডাক্তার', 'ডক্টর', 'চিকিৎসক'],
  daktar: ['ডাক্তার', 'ডাক্টার', 'ডক্টর'],
  teacher: ['টিচার', 'শিক্ষক', 'স্যার'],
  student: ['স্টুডেন্ট', 'ছাত্র', 'শিক্ষার্থী'],
  class: ['ক্লাস', 'ক্লাশ', 'শ্রেণি'],
  exam: ['এক্সাম', 'পরীক্ষা', 'এগজাম'],
  test: ['টেস্ট', 'পরীক্ষা', 'টেষ্ট'],
  station: ['স্টেশন', 'স্টেশান', 'ইস্টেশন'],
  bus: ['বাস', 'বাশ', 'গাড়ি'],
  train: ['ট্রেন', 'ট্রেইন', 'রেলগাড়ি'],
  ticket: ['টিকেট', 'টিকিট', 'টিকেত'],
  market: ['মার্কেট', 'বাজার', 'হাট'],
  bank: ['ব্যাংক', 'ব্যাঙ্ক', 'ব্যাংকার'],
  hotel: ['হোটেল', 'হটেল', 'আবাসিক'],
  restaurant: ['রেস্টুরেন্ট', 'রেস্তোরাঁ', 'হোটেল'],
  room: ['রুম', 'রূম', 'কক্ষ'],
  table: ['টেবিল', 'টেবল', 'মেজ'],
  chair: ['চেয়ার', 'কেদারা', 'আসন'],
  road: ['রোড', 'রাস্তা', 'সড়ক'],
  city: ['সিটি', 'শহর', 'নগর'],
  village: ['ভিলেজ', 'গ্রাম', 'গাঁও'],
  computer: ['কম্পিউটার', 'কম্পুটার', 'গণকযন্ত্র'],
  laptop: ['ল্যাপটপ', 'ল্যাপটব', 'কম্পিউটার'],
  mobile: ['মোবাইল', 'মোবাইলফোন', 'ফোন'],
  phone: ['ফোন', 'ফৌন', 'টেলিফোন'],
  internet: ['ইন্টারনেট', 'নেট', 'ইণ্টারনেট'],
  email: ['ইমেইল', 'ই-মেইল', 'মেইল'],
  mail: ['মেইল', 'ইমেইল', 'চিঠি'],
  message: ['মেসেজ', 'বার্তা', 'ম্যাসেজ'],
  document: ['ডকুমেন্ট', 'নথি', 'দলিল'],
  file: ['ফাইল', 'নথি', 'দলিল'],
  page: ['পেজ', 'পৃষ্ঠা', 'পাতা'],
  paper: ['পেপার', 'কাগজ', 'পত্রিকা'],
  pen: ['পেন', 'কলম', 'লেখনী'],
  book: ['বুক', 'বই', 'পুস্তক'],
  print: ['প্রিন্ট', 'মুদ্রণ', 'প্রিন্টআউট'],
  report: ['রিপোর্ট', 'প্রতিবেদন', 'বিবরণী'],
  letter: ['লেটার', 'চিঠি', 'অক্ষর'],
  meeting: ['মিটিং', 'সভা', 'বৈঠক'],
  project: ['প্রজেক্ট', 'প্রকল্প', 'প্রোজেক্ট'],
  work: ['ওয়ার্ক', 'কাজ', 'কর্ম'],
  data: ['ডেটা', 'তথ্য', 'উপাত্ত'],
  name: ['নেম', 'নাম', 'নেইম'],
  number: ['নাম্বার', 'নম্বর', 'সংখ্যা'],
  problem: ['প্রবলেম', 'সমস্যা', 'প্রব্লেম'],
  time: ['টাইম', 'সময়', 'ক্ষণ'],
  morning: ['মর্নিং', 'সকাল', 'প্রভাত'],
  night: ['নাইট', 'রাত', 'রাত্রি'],
  evening: ['ইভনিং', 'সন্ধ্যা', 'সাঁঝ'],
  cricket: ['ক্রিকেট', 'ক্রিকেটীয়', 'ক্রীড়া'],
  football: ['ফুটবল', 'ফূটবল', 'খেলা'],
  game: ['গেম', 'খেলা', 'গেইম'],
  cinema: ['সিনেমা', 'ছায়াছবি', 'চলচ্চিত্র'],
  movie: ['মুভি', 'সিনেমা', 'চলচ্চিত্র'],
  music: ['মিউজিক', 'সংগীত', 'গান'],
  science: ['সায়েন্স', 'বিজ্ঞান', 'সাইন্স'],
  center: ['সেন্টার', 'কেন্দ্র', 'মাঝ'],
  centre: ['সেন্টার', 'কেন্দ্র', 'মাঝ'],
  english: ['ইংলিশ', 'ইংরেজি', 'এংলিশ'],
  banglish: ['বাংলিশ', 'বাংলা', 'ইংলিশ'],
  samsung: ['স্যামসাং', 'সামসাং', 'স্যামসং'],
  keyboard: ['কিবোর্ড', 'কীবোর্ড', 'লিপিবোর্ড'],
  hello: ['হ্যালো', 'নমস্কার', 'সালাম'],
  hi: ['হাই', 'হ্যালো', 'ওহে'],
  thanks: ['থ্যাংকস', 'ধন্যবাদ', 'কৃতজ্ঞতা'],
  thank: ['থ্যাংক', 'ধন্যবাদ', 'কৃতজ্ঞ'],
  sorry: ['সরি', 'দুঃখিত', 'ক্ষমা'],
  please: ['প্লিজ', 'দয়া করে', 'অনুগ্রহ'],
  ok: ['ওকে', 'ঠিক আছে', 'আচ্ছা'],
  okay: ['ওকে', 'ঠিক আছে', 'আচ্ছা'],
  welcome: ['ওয়েলকাম', 'স্বাগতম', 'সুস্বাগতম'],
  good: ['গুড', 'ভালো', 'উত্তম'],
  happy: ['হ্যাপি', 'খুশি', 'সুখী'],
  busy: ['বিজি', 'ব্যস্ত', 'বিজী'],
  ready: ['রেডি', 'তৈরি', 'প্রস্তুত'],
  yes: ['ইয়েস', 'হ্যাঁ', 'জি'],
  no: ['নো', 'না', 'নয়'],
  sir: ['স্যার', 'জনাব', 'মহাশয়'],
  madam: ['ম্যাডাম', 'ম্যাডম', 'বেগম'],
  friend: ['ফ্রেন্ড', 'বন্ধু', 'মিত্র'],
  family: ['ফ্যামিলি', 'পরিবার', 'পরিজনের'],
  home: ['হোম', 'বাড়ি', 'ঘর'],
  house: ['হাউস', 'বাড়ি', 'ভবন'],
  rice: ['রাইস', 'ভাত', 'চাল'],
  water: ['ওয়াটার', 'পানি', 'জল'],
  eat: ['ইট', 'খাই', 'খাওয়া'],
  food: ['ফুড', 'খাবার', 'খাদ্য'],
  love: ['লাভ', 'ভালোবাসা', 'প্রেম'],
  coffee: ['কফি', 'কফী', 'চা'],
  tea: ['টি', 'চা', 'চাঁ'],
};

const NON_DISTINCT_UPPER_TO_LOWER = new Set([
  'A', 'B', 'C', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'P', 'Q', 'V', 'W', 'X', 'Z',
]);

function normalizeBanglishCase(raw) {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (i === 0 && ch >= 'A' && ch <= 'Z') {
      out += ch.toLowerCase();
    } else if (NON_DISTINCT_UPPER_TO_LOWER.has(ch)) {
      out += ch.toLowerCase();
    } else {
      out += ch;
    }
  }
  return out;
}

const BANGLA_SUFFIX_RULES = [
  ['gulo', 'গুলো', false],
  ['guli', 'গুলি', false],
  ['derke', 'দেরকে', false],
  ['dera', 'দের', false],
  ['era', 'েরা', true],
  ['der', 'দের', false],
  ['khana', 'খানা', false],
  ['er', 'ের', true],
  ['te', 'তে', false],
  ['ke', 'কে', false],
  ['ra', 'রা', false],
  ['ta', 'টা', false],
  ['ti', 'টি', false],
  ['ey', 'ে', true],
  ['ei', 'েই', true],
  ['e', 'ে', true],
  ['y', 'য়', false],
  ['r', 'র', false],
  ['i', 'ই', false],
  ['o', 'ও', false],
];

const BANGLA_END_VOWEL_KARS = new Set(['া', 'ি', 'ী', 'ু', 'ূ', 'ৃ', 'ে', 'ৈ', 'ো', 'ৌ', 'য়', 'অ', 'আ', 'ই', 'ঈ', 'উ', 'ঊ', 'এ', 'ঐ', 'ও', 'ঔ']);

function attachBanglaSuffix(banglaStem, banglaSuffix, isKarCapable) {
  const cleanStem = String(banglaStem || '').normalize('NFC');
  if (!cleanStem) return '';
  const lastCh = cleanStem[cleanStem.length - 1];
  const endsWithVowel = BANGLA_END_VOWEL_KARS.has(lastCh);

  if (isKarCapable) {
    if (lastCh === '্') {
      const bare = cleanStem.slice(0, -1);
      return (bare + banglaSuffix).normalize('NFC');
    }
    if (endsWithVowel) {
      if (banglaSuffix === 'ে') return (cleanStem + 'য়ে').normalize('NFC');
      if (banglaSuffix === 'ের') return (cleanStem + 'র').normalize('NFC');
      if (banglaSuffix === 'েরা') return (cleanStem + 'রা').normalize('NFC');
      if (banglaSuffix === 'েই') return (cleanStem + 'ই').normalize('NFC');
    }
  }
  return (cleanStem + banglaSuffix).normalize('NFC');
}

function matchRootWithBanglishSuffix(lowerWord) {
  if (!lowerWord || lowerWord.length < 4) return null;
  for (const [latSuffix, bnSuffix, isKar] of BANGLA_SUFFIX_RULES) {
    if (!lowerWord.endsWith(latSuffix)) continue;
    const stem = lowerWord.slice(0, lowerWord.length - latSuffix.length);
    if (stem.length < 2) continue;
    // Exact stem match (e.g. "school" + "e" -> "স্কুলে", "office" + "e" -> "অফিসে")
    let baseList = PHONETIC_LEXICON[stem];
    // Handle English silent-e stems like "offic" + "er" -> "office", "colleg" + "e"
    if (!baseList && PHONETIC_LEXICON[stem + 'e']) {
      baseList = PHONETIC_LEXICON[stem + 'e'];
    }
    if (baseList && baseList.length > 0) {
      return baseList.map((bStem) => attachBanglaSuffix(bStem, bnSuffix, isKar));
    }
  }
  return null;
}

// Consonants sorted longest-first during greedy matching (hybrid Avro + English/Banglish clusters)
const AVRO_CONSONANTS = [
  ['kshm', 'ক্ষ্ম', ['ক্ষ্ম']],
  ['ksh', 'ক্ষ', ['ক্ষ']],
  ['kSh', 'ক্ষ', ['ক্ষ']],
  ['kkh', 'ক্ষ', ['ক্ষ', 'ক্খ']],
  ['sch', 'স্ক', ['স্ক', 'শ', 'স্চ']],
  ['chh', 'ছ', ['ছ']],
  ['tch', 'চ', ['চ']],
  ['dge', 'জ', ['জ']],
  ['ngg', 'ঙ্গ', ['ঙ্গ']],
  ['ngk', 'ঙ্ক', ['ঙ্ক']],
  ['nch', 'ঞ্চ', ['ঞ্চ']],
  ['ndh', 'ন্ধ', ['ন্ধ']],
  ['shT', 'ষ্ট', ['ষ্ট']],
  ['ShT', 'ষ্ট', ['ষ্ট']],
  ['shTh', 'ষ্ঠ', ['ষ্ঠ']],
  ['ShTh', 'ষ্ঠ', ['ষ্ঠ']],
  ['sth', 'স্থ', ['স্থ']],
  ['ck', 'ক', ['ক', 'ক্ক']],
  ['dg', 'জ', ['জ']],
  ['kh', 'খ', ['খ']],
  ['gh', 'ঘ', ['ঘ']],
  ['ng', 'ং', ['ং', 'ঙ', 'ঙ্গ']],
  ['ch', 'চ', ['চ']],
  ['jh', 'ঝ', ['ঝ']],
  ['ny', 'ঞ', ['ঞ']],
  ['Th', 'ঠ', ['ঠ']],
  ['Dh', 'ঢ', ['ঢ']],
  ['th', 'থ', ['থ']],
  ['dh', 'ধ', ['ধ']],
  ['ph', 'ফ', ['ফ']],
  ['bh', 'ভ', ['ভ']],
  ['sh', 'শ', ['শ', 'ষ', 'স']],
  ['Sh', 'ষ', ['ষ', 'শ']],
  ['Rh', 'ঢ়', ['ঢ়']],
  ['k', 'ক', ['ক']],
  ['g', 'গ', ['গ']],
  ['c', 'ক', ['ক', 'স', 'চ']],
  ['j', 'জ', ['জ', 'য']],
  ['T', 'ট', ['ট']],
  ['D', 'ড', ['ড']],
  ['N', 'ণ', ['ণ', 'ন']],
  ['t', 'ত', ['ত', 'ট', 'ৎ']],
  ['d', 'দ', ['দ', 'ড']],
  ['n', 'ন', ['ন', 'ণ']],
  ['p', 'প', ['প']],
  ['f', 'ফ', ['ফ']],
  ['b', 'ব', ['ব']],
  ['v', 'ভ', ['ভ']],
  ['m', 'ম', ['ম']],
  ['z', 'য', ['য', 'জ']],
  ['r', 'র', ['র', 'ড়']],
  ['l', 'ল', ['ল']],
  ['S', 'স', ['স', 'শ']],
  ['s', 'স', ['স', 'শ']],
  ['h', 'হ', ['হ']],
  ['R', 'ড়', ['ড়']],
  ['y', 'য়', ['য়', 'য']],
  ['Y', 'য', ['য', 'য়']],
  ['w', 'ব', ['ব', 'ও']],
  ['x', 'ক্স', ['ক্স', 'ক্ষ']],
  ['q', 'ক', ['ক']],
];

// Vowels with independent glyph and dependent kar glyph
const AVRO_VOWELS = [
  ['rri', 'ঋ', 'ৃ'],
  ['OI', 'ঐ', 'ৈ'],
  ['oi', 'ঐ', 'ৈ'],
  ['OU', 'ঔ', 'ৌ'],
  ['ou', 'ঔ', 'ৌ'],
  ['au', 'ঔ', 'ৌ'],
  ['oo', 'উ', 'ু'],
  ['ee', 'ঈ', 'ী'],
  ['ea', 'ই', 'ি'],
  ['aa', 'আ', 'া'],
  ['a', 'আ', 'া'],
  ['i', 'ই', 'ি'],
  ['I', 'ঈ', 'ী'],
  ['u', 'উ', 'ু'],
  ['U', 'ঊ', 'ূ'],
  ['e', 'এ', 'ে'],
  ['E', 'এ', 'ে'],
  ['O', 'ও', 'ো'],
  ['o', 'অ', ''],
];

const AVRO_MISC = [
  ['t``', 'ৎ'],
  ['T``', 'ৎ'],
  ['||', '॥'],
  ['|', '।'],
  ['NG', 'ঞ'],
  ['Ng', 'ঙ'],
  [',,', '্'],
  ['..', '.'],
  ['.', '।'],
  ['$', '৳'],
  [':', 'ঃ'],
  ['^', 'ঁ'],
  ['~', 'ঁ'],
];

function convertByPhoneticRules(rawInput, options = {}) {
  const useBanglaNumerals = options.useBanglaNumerals !== false;
  const raw = normalizeBanglishCase(String(rawInput || ''));
  if (!raw) return '';

  const isVowelChar = (ch) => !!ch && 'aeiouAEIOU'.includes(ch);
  const appendConsonant = (curOut, prevType, glyph, joinConjunct = true) => {
    if (joinConjunct && prevType === 'consonant' && glyph !== 'ং') {
      return curOut + '্' + glyph;
    }
    return curOut + glyph;
  };

  let out = '';
  let i = 0;
  let prevType = 'start'; // 'start' | 'consonant' | 'vowel' | 'kar' | 'hasanta' | 'other'

  while (i < raw.length) {
    if (raw[i] === '`') {
      prevType = 'vowel';
      i += 1;
      continue;
    }

    if (raw[i] >= '0' && raw[i] <= '9') {
      out += useBanglaNumerals ? BANGLA_DIGITS[Number(raw[i])] : raw[i];
      prevType = 'other';
      i += 1;
      continue;
    }

    // Check misc punctuation/diacritics first
    let matchedMisc = false;
    for (const [token, glyph] of AVRO_MISC) {
      if (raw.startsWith(token, i)) {
        out += glyph;
        prevType = glyph === '্' ? 'hasanta' : 'other';
        i += token.length;
        matchedMisc = true;
        break;
      }
    }
    if (matchedMisc) continue;

    // English silent / cluster rules at natural boundaries
    if (i === 0 && raw.startsWith('kn', i) && raw.length > 2) {
      out += 'ন';
      prevType = 'consonant';
      i += 2;
      continue;
    }
    if (i === 0 && raw.startsWith('wr', i) && raw.length > 2) {
      out += 'র';
      prevType = 'consonant';
      i += 2;
      continue;
    }
    if (raw.startsWith('tion', i)) {
      out = appendConsonant(out, prevType, 'শ');
      out += 'ন';
      prevType = 'consonant';
      i += 4;
      continue;
    }
    if (raw.startsWith('sion', i)) {
      out = appendConsonant(out, prevType, 'শ');
      out += 'ন';
      prevType = 'consonant';
      i += 4;
      continue;
    }
    if (raw.startsWith('qu', i)) {
      out = appendConsonant(out, prevType, 'ক');
      out += 'ু';
      prevType = 'kar';
      i += 2;
      continue;
    }
    if (raw.startsWith('sc', i) && !raw.startsWith('sch', i)) {
      const afterSc = raw[i + 2];
      if (afterSc && 'eiyEIY'.includes(afterSc)) {
        out = appendConsonant(out, prevType, 'স');
        prevType = 'consonant';
        i += 2;
        continue;
      } else {
        out = appendConsonant(out, prevType, 'স্ক');
        prevType = 'consonant';
        i += 2;
        continue;
      }
    }

    // Contextual post-consonant 'y' (English -y/-system 'ি' vs C+y+vowel jophola '্য')
    if (raw[i] === 'y' && prevType === 'consonant') {
      const nextCh = raw[i + 1];
      if (isVowelChar(nextCh)) {
        out += '্' + 'য';
        prevType = 'consonant';
      } else {
        out += 'ি';
        prevType = 'kar';
      }
      i += 1;
      continue;
    }

    // Single 'x' vs word-initial 'ex-' / medial '-ks-'
    if (raw[i] === 'x') {
      if (raw.length === 1) {
        out += 'ক্ষ';
        prevType = 'consonant';
      } else if (i === 0) {
        out += 'এক্স';
        prevType = 'consonant';
      } else {
        out = appendConsonant(out, prevType, 'ক');
        out += '্স';
        prevType = 'consonant';
      }
      i += 1;
      continue;
    }

    // Check vowels
    let matchedVowel = false;
    for (const [token, indep, kar] of AVRO_VOWELS) {
      if (raw.startsWith(token, i)) {
        if (prevType === 'consonant') {
          if (kar) {
            out += kar;
            prevType = 'kar';
          } else {
            prevType = 'vowel';
          }
        } else {
          out += indep;
          prevType = 'vowel';
        }
        i += token.length;
        matchedVowel = true;
        break;
      }
    }
    if (matchedVowel) continue;

    // Contextual bare 'c' before e/i/y -> 'স', else 'ক' (while 'ch'/'chh'/'ck'/'sch' match in AVRO_CONSONANTS)
    if (
      raw[i] === 'c' &&
      !raw.startsWith('ch', i) &&
      !raw.startsWith('ck', i)
    ) {
      const nextCh = raw[i + 1];
      const glyph = nextCh && 'eiyEIY'.includes(nextCh) ? 'স' : 'ক';
      out = appendConsonant(out, prevType, glyph);
      prevType = 'consonant';
      i += 1;
      continue;
    }

    // Check consonants (longest-first)
    let matchedConsonant = false;
    for (const [token, glyph] of AVRO_CONSONANTS) {
      if (raw.startsWith(token, i)) {
        if (prevType === 'consonant' && glyph !== 'ং' && token !== 'ng') {
          out += '্' + glyph;
          prevType = 'consonant';
        } else {
          out += glyph;
          prevType = glyph === 'ং' ? 'other' : 'consonant';
        }
        i += token.length;
        matchedConsonant = true;
        break;
      }
    }
    if (matchedConsonant) continue;

    out += raw[i];
    prevType = 'other';
    i += 1;
  }

  return out.normalize('NFC');
}

function convertSinglePhoneticToken(input, options = {}) {
  const rawInput = String(input || '');
  if (!rawInput) return '';

  const lower = rawInput.toLowerCase();
  const lexMatch = PHONETIC_LEXICON[lower];
  if (lexMatch && lexMatch.length > 0) {
    return lexMatch[0].normalize('NFC');
  }

  const inflected = matchRootWithBanglishSuffix(lower);
  if (inflected && inflected.length > 0) {
    return inflected[0].normalize('NFC');
  }

  return convertByPhoneticRules(rawInput, options);
}

/**
 * Algorithmic Avro Phonetic / English-to-Bangla converter supporting both single words
 * and full sentences like "ami bhaat khai | " -> "আমি ভাত খাই । ".
 */
export function convertAvroPhonetic(input, options = {}) {
  const raw = String(input || '');
  if (!raw) return '';
  if (/\s/.test(raw)) {
    return convertEnglishToBanglaSentence(raw, options);
  }
  return convertSinglePhoneticToken(raw, options);
}

/**
 * Produces ranked similar-pronunciation Bengali spelling choices (default 3, Samsung-keyboard style).
 */
export function getPhoneticSuggestions(latinToken, options = {}) {
  const clean = String(latinToken || '').trim();
  if (!clean) return [];
  const limit = Math.max(1, Number(options.limit || 3));
  const results = [];
  const pushUnique = (w) => {
    const nfc = String(w || '').normalize('NFC').trim();
    if (nfc && !results.includes(nfc)) results.push(nfc);
  };

  const lower = clean.toLowerCase();
  const lex = PHONETIC_LEXICON[lower];
  if (lex) {
    for (const item of lex) pushUnique(item);
  }

  const inflected = matchRootWithBanglishSuffix(lower);
  if (inflected) {
    for (const item of inflected) pushUnique(item);
  }

  const rulePrimary = convertByPhoneticRules(clean, options);
  pushUnique(rulePrimary);

  const primary = results[0] || rulePrimary;
  const normalizedLatin = normalizeBanglishCase(clean);

  // Double-consonant simplification for English loanwords (e.g. class -> ক্লাস, hall -> হল)
  if (/([bcdfgklmnprst])\1/i.test(normalizedLatin)) {
    const collapsed = normalizedLatin.replace(/([bcdfgklmnprst])\1/gi, '$1');
    pushUnique(convertByPhoneticRules(collapsed, options));
  }

  // Phonetic Latin disambiguation variants
  if (normalizedLatin.endsWith('o') && primary && !primary.endsWith('ো') && isBanglaConsonant(primary[primary.length - 1])) {
    pushUnique(primary + 'ো');
  }
  if (/sh/i.test(normalizedLatin)) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/sh/gi, 'Sh'), options));
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/sh/gi, 'S'), options));
  }
  if (normalizedLatin.includes('s') && !normalizedLatin.includes('S')) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/s/g, 'Sh'), options));
  }
  if (normalizedLatin.includes('t') && !normalizedLatin.includes('T')) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/t/g, 'T'), options));
  }
  if (normalizedLatin.includes('d') && !normalizedLatin.includes('D')) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/d/g, 'D'), options));
  }
  if (normalizedLatin.includes('n') && !normalizedLatin.includes('N')) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/n/g, 'N'), options));
  }
  if (normalizedLatin.includes('r') && !normalizedLatin.includes('R')) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/r(?=[aeiou]|$)/g, 'R'), options));
  }
  if (normalizedLatin.includes('j')) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/j/g, 'z'), options));
  }
  if (normalizedLatin.includes('z')) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/z/g, 'j'), options));
  }
  if (normalizedLatin.includes('v')) {
    pushUnique(convertByPhoneticRules(normalizedLatin.replace(/v/g, 'bh'), options));
  }

  // Output-level phonological swaps (long/short vowels, sibilants, nasalization, virama/kar)
  // so every Banglish word reliably surfaces 3 natural pronunciation-similar options.
  const glyphSwaps = [
    ['ি', 'ী'],
    ['ী', 'ি'],
    ['ু', 'ূ'],
    ['ূ', 'ু'],
    ['শ', 'স'],
    ['স', 'শ'],
    ['ষ', 'শ'],
    ['ত', 'ট'],
    ['ট', 'ত'],
    ['দ', 'ড'],
    ['ড', 'দ'],
    ['ন', 'ণ'],
    ['ণ', 'ন'],
    ['য', 'জ'],
    ['জ', 'য'],
    ['ভ', 'ব'],
    ['ক', 'চ'],
    ['র', 'ড়'],
    ['য়', 'ই'],
    ['ো', 'ৌ'],
    ['ে', 'ৈ'],
  ];
  // Prioritize Latin phonetic swaps before glyphSwaps only if we still need variants,
  // and push retroflex/sibilant swaps cleanly
  for (const [fromG, toG] of glyphSwaps) {
    if (results.length >= Math.max(limit, 3)) break;
    if (primary.includes(fromG)) {
      pushUnique(primary.replace(fromG, toG));
    }
  }

  if (results.length < limit && primary && isBanglaConsonant(primary[primary.length - 1])) {
    pushUnique(primary + 'ো');
    pushUnique(primary + '্');
  }
  if (results.length < limit && primary) {
    if (/[ািীুূেো]/.test(primary) && !primary.includes('ঁ')) {
      pushUnique(primary.replace(/([ািীুূেো])/, '$1ঁ'));
    }
    if (!primary.endsWith('ই')) {
      pushUnique(primary + 'ই');
    }
    if (!primary.endsWith('ও')) {
      pushUnique(primary + 'ও');
    }
  }

  return results.slice(0, limit);
}

/**
 * Tokenizes an English/Banglish sentence into word & punctuation tokens with top-3 pronunciation candidates.
 */
export function tokenizeEnglishToBangla(input, options = {}) {
  const src = String(input || '');
  if (!src) return [];
  const useBanglaNumerals = options.useBanglaNumerals !== false;
  const limit = Math.max(1, Number(options.limit || 3));
  const tokens = [];
  // Match decimal numbers, Banglish letter words, pipe dari markers, digits, whitespace, or single punctuation
  const re = /(\d+\.\d+|\|\||\||\.{2,}|[A-Za-z`^~]+|\d+|\s+|[^\sA-Za-z0-9|]+)/g;
  let match;

  while ((match = re.exec(src)) !== null) {
    const part = match[0];
    if (/^\s+$/.test(part)) {
      tokens.push({ source: part, selected: part, candidates: [part], isWord: false });
    } else if (part === '||') {
      tokens.push({ source: part, selected: '॥', candidates: ['॥', '||'], isWord: false });
    } else if (part === '|') {
      tokens.push({ source: part, selected: '।', candidates: ['।', '|'], isWord: false });
    } else if (/^\.\.+$/.test(part)) {
      tokens.push({ source: part, selected: '.', candidates: ['.'], isWord: false });
    } else if (part === '.') {
      tokens.push({ source: part, selected: '।', candidates: ['।', '.'], isWord: false });
    } else if (/^\d+\.\d+$/.test(part)) {
      const convertedNum = useBanglaNumerals ? toBanglaDigits(part) : part;
      tokens.push({ source: part, selected: convertedNum, candidates: [convertedNum], isWord: false });
    } else if (/^\d+$/.test(part)) {
      const convertedNum = useBanglaNumerals ? toBanglaDigits(part) : part;
      tokens.push({ source: part, selected: convertedNum, candidates: [convertedNum], isWord: false });
    } else if (/^[A-Za-z`^~]+$/.test(part)) {
      const cands = getPhoneticSuggestions(part, { ...options, limit });
      const primary = cands[0] || convertSinglePhoneticToken(part, options);
      tokens.push({
        source: part,
        selected: primary,
        candidates: cands.length > 0 ? cands : [primary],
        isWord: true,
      });
    } else {
      const convertedMisc = part === '$' ? '৳' : part;
      tokens.push({ source: part, selected: convertedMisc, candidates: [convertedMisc], isWord: false });
    }
  }
  return tokens;
}

/**
 * Converts a full English/Banglish sentence (e.g. "ami bhaat khai | ") into NFC Unicode Bangla.
 */
export function convertEnglishToBanglaSentence(input, options = {}) {
  const tokens = tokenizeEnglishToBangla(input, options);
  return tokens.map((t) => t.selected).join('').normalize('NFC');
}

// =========================================================================
// Fixed Keyboard Layouts (Probhat, National / Jatiya, Bijoy Unicode)
// Format: [keyCodeOrChar, normalGlyph, shiftGlyph, keyLabel]
// =========================================================================
const PROBHAT_ROWS = [
  [
    ['`', '~', '‌', '`'],
    ['1', '১', '!', '1'],
    ['2', '২', '@', '2'],
    ['3', '৩', '#', '3'],
    ['4', '৪', '৳', '4'],
    ['5', '৫', '%', '5'],
    ['6', '৬', '^', '6'],
    ['7', '৭', 'ঞ', '7'],
    ['8', '৮', '*', '8'],
    ['9', '৯', '(', '9'],
    ['0', '০', ')', '0'],
    ['-', '-', '_', '-'],
    ['=', '=', '+', '='],
  ],
  [
    ['q', 'দ', 'ধ', 'Q'],
    ['w', 'ূ', 'ঊ', 'W'],
    ['e', 'ী', 'ঈ', 'E'],
    ['r', 'র', 'ড়', 'R'],
    ['t', 'ট', 'ঠ', 'T'],
    ['y', 'এ', 'ঐ', 'Y'],
    ['u', 'ু', 'উ', 'U'],
    ['i', 'ি', 'ই', 'I'],
    ['o', 'ও', 'ঔ', 'O'],
    ['p', 'প', 'ফ', 'P'],
    ['[', 'ে', 'ৈ', '['],
    [']', 'ো', 'ৌ', ']'],
    ['\\', 'ং', 'ঃ', '\\'],
  ],
  [
    ['a', 'া', 'অ', 'A'],
    ['s', 'স', 'শ', 'S'],
    ['d', 'ড', 'ঢ', 'D'],
    ['f', 'ত', 'থ', 'F'],
    ['g', 'গ', 'ঘ', 'G'],
    ['h', 'হ', 'ঃ', 'H'],
    ['j', 'জ', 'ঝ', 'J'],
    ['k', 'ক', 'খ', 'K'],
    ['l', 'ল', 'ং', 'L'],
    [';', ';', ':', ';'],
    ["'", "'", '"', "'"],
  ],
  [
    ['z', 'য়', 'য', 'Z'],
    ['x', 'ষ', 'ঢ়', 'X'],
    ['c', 'চ', 'ছ', 'C'],
    ['v', 'আ', 'ল', 'V'],
    ['b', 'ব', 'ভ', 'B'],
    ['n', 'ন', 'ণ', 'N'],
    ['m', 'ম', 'ঙ', 'M'],
    [',', ',', 'ৃ', ','],
    ['.', '।', 'ঁ', '.'],
    ['/', '্', '?', '/'],
  ],
];

const NATIONAL_ROWS = [
  [
    ['`', '`', '~', '`'],
    ['1', '১', '!', '1'],
    ['2', '২', '@', '2'],
    ['3', '৩', '#', '3'],
    ['4', '৪', '৳', '4'],
    ['5', '৫', '%', '5'],
    ['6', '৬', '^', '6'],
    ['7', '৭', 'ঁ', '7'],
    ['8', '৮', '*', '8'],
    ['9', '৯', '(', '9'],
    ['0', '০', ')', '0'],
    ['-', '-', '_', '-'],
    ['=', '=', '+', '='],
  ],
  [
    ['q', 'ঙ', 'ং', 'Q'],
    ['w', 'য', 'য়', 'W'],
    ['e', 'ড', 'ঢ', 'E'],
    ['r', 'প', 'ফ', 'R'],
    ['t', 'ট', 'ঠ', 'T'],
    ['y', 'চ', 'ছ', 'Y'],
    ['u', 'জ', 'ঝ', 'U'],
    ['i', 'হ', 'ঞ', 'I'],
    ['o', 'গ', 'ঘ', 'O'],
    ['p', 'ড়', 'ঢ়', 'P'],
    ['[', 'ে', 'ৈ', '['],
    [']', 'ো', 'ৌ', ']'],
    ['\\', 'ৎ', 'ঃ', '\\'],
  ],
  [
    ['a', 'ৃ', 'ঋ', 'A'],
    ['s', 'ু', 'উ', 'S'],
    ['d', 'ি', 'ই', 'D'],
    ['f', 'া', 'অ', 'F'],
    ['g', '্', '।', 'G'],
    ['h', 'ব', 'ভ', 'H'],
    ['j', 'ক', 'খ', 'J'],
    ['k', 'ত', 'থ', 'K'],
    ['l', 'দ', 'ধ', 'L'],
    [';', ';', ':', ';'],
    ["'", 'ূ', 'ঊ', "'"],
  ],
  [
    ['z', '্র', '্যা', 'Z'],
    ['x', 'ও', 'ঔ', 'X'],
    ['c', 'ে', 'এ', 'C'],
    ['v', 'র', 'ল', 'V'],
    ['b', 'ন', 'ণ', 'B'],
    ['n', 'স', 'ষ', 'N'],
    ['m', 'ম', 'শ', 'M'],
    [',', ',', 'ী', ','],
    ['.', '।', 'ঈ', '.'],
    ['/', 'ঃ', '?', '/'],
  ],
];

const BIJOY_UNICODE_ROWS = [
  [
    ['`', '`', '~', '`'],
    ['1', '১', '!', '1'],
    ['2', '২', '@', '2'],
    ['3', '৩', '#', '3'],
    ['4', '৪', '৳', '4'],
    ['5', '৫', '%', '5'],
    ['6', '৬', '^', '6'],
    ['7', '৭', 'ঁ', '7'],
    ['8', '৮', '*', '8'],
    ['9', '৯', '(', '9'],
    ['0', '০', ')', '0'],
    ['-', '-', '_', '-'],
    ['=', '=', '+', '='],
  ],
  [
    ['q', 'ঙ', 'ং', 'Q'],
    ['w', 'য', 'য়', 'W'],
    ['e', 'ড', 'ঢ', 'E'],
    ['r', 'প', 'ফ', 'R'],
    ['t', 'ট', 'ঠ', 'T'],
    ['y', 'চ', 'ছ', 'Y'],
    ['u', 'জ', 'ঝ', 'U'],
    ['i', 'হ', 'ঞ', 'I'],
    ['o', 'গ', 'ঘ', 'O'],
    ['p', 'ড়', 'ঢ়', 'P'],
    ['[', 'ে', 'ৈ', '['],
    [']', 'ো', 'ৌ', ']'],
    ['\\', 'ৎ', 'ঃ', '\\'],
  ],
  [
    ['a', 'ৃ', 'র্', 'A'],
    ['s', 'ু', 'ূ', 'S'],
    ['d', 'ি', 'ী', 'D'],
    ['f', 'া', 'অ', 'F'],
    ['g', '্', '।', 'G'],
    ['h', 'ব', 'ভ', 'H'],
    ['j', 'ক', 'খ', 'J'],
    ['k', 'ত', 'থ', 'K'],
    ['l', 'দ', 'ধ', 'L'],
    [';', ';', ':', ';'],
    ["'", "'", '"', "'"],
  ],
  [
    ['z', '্র', '্য', 'Z'],
    ['x', 'ও', 'ঔ', 'X'],
    ['c', 'ে', 'ৈ', 'C'],
    ['v', 'র', 'ল', 'V'],
    ['b', 'ন', 'ণ', 'B'],
    ['n', 'স', 'ষ', 'N'],
    ['m', 'ম', 'শ', 'M'],
    [',', ',', 'আ', ','],
    ['.', '।', 'ই', '.'],
    ['/', 'ঃ', '?', '/'],
  ],
];

const AVRO_KEYCAP_ROWS = [
  [
    ['`', '` (esc)', '~ (ঁ)', '`'],
    ['1', '১', '!', '1'],
    ['2', '২', '@', '2'],
    ['3', '৩', '#', '3'],
    ['4', '৪', '৳ ($)', '4'],
    ['5', '৫', '%', '5'],
    ['6', '৬', '^ (ঁ)', '6'],
    ['7', '৭', '&', '7'],
    ['8', '৮', '*', '8'],
    ['9', '৯', '(', '9'],
    ['0', '০', ')', '0'],
    ['-', '-', '_', '-'],
    ['=', '=', '+', '='],
  ],
  [
    ['q', 'ক', 'ক', 'Q'],
    ['w', 'ব / ও', 'ব', 'W'],
    ['e', 'এ / ে', 'এ', 'E'],
    ['r', 'র / ঋ', 'ড় (R)', 'R'],
    ['t', 'ত / থ', 'ট / ঠ', 'T'],
    ['y', 'য় / ্য', 'য (Y)', 'Y'],
    ['u', 'উ / ু', 'ঊ / ূ', 'U'],
    ['i', 'ই / ি', 'ঈ / ী', 'I'],
    ['o', 'অ / ো', 'ও / ো', 'O'],
    ['p', 'প / ফ', 'প', 'P'],
    ['[', '[', '{', '['],
    [']', ']', '}', ']'],
    ['\\', '\\', '|', '\\'],
  ],
  [
    ['a', 'আ / া', 'আ', 'A'],
    ['s', 'স / শ', 'স / ষ', 'S'],
    ['d', 'দ / ধ', 'ড / ঢ', 'D'],
    ['f', 'ফ', 'ফ', 'F'],
    ['g', 'গ / ঘ', 'গ', 'G'],
    ['h', 'হ', 'হ', 'H'],
    ['j', 'জ / ঝ', 'জ', 'J'],
    ['k', 'ক / খ', 'ক্ষ (x)', 'K'],
    ['l', 'ল', 'ল', 'L'],
    [';', ';', ':', ';'],
    ["'", "'", '"', "'"],
  ],
  [
    ['z', 'য', 'য', 'Z'],
    ['x', 'ক্ষ', 'ক্ষ', 'X'],
    ['c', 'চ / ছ', 'চ', 'C'],
    ['v', 'ভ', 'ভ', 'V'],
    ['b', 'ব / ভ', 'ব', 'B'],
    ['n', 'ন / ঙ', 'ণ (N)', 'N'],
    ['m', 'ম', 'ম', 'M'],
    [',', ', / ্', '<', ','],
    ['.', '। / .', '>', '.'],
    ['/', '/', '?', '/'],
  ],
];

function buildLookupFromRows(rows) {
  const map = new Map();
  for (const row of rows) {
    for (const [key, normal, shift] of row) {
      map.set(key.toLowerCase(), { normal, shift });
    }
  }
  return map;
}

const FIXED_LAYOUT_MAPS = {
  probhat: buildLookupFromRows(PROBHAT_ROWS),
  national: buildLookupFromRows(NATIONAL_ROWS),
  bijoy_unicode: buildLookupFromRows(BIJOY_UNICODE_ROWS),
};

const BIJOY_KAR_TO_VOWEL = {
  'া': 'আ',
  'ি': 'ই',
  'ী': 'ঈ',
  'ু': 'উ',
  'ূ': 'ঊ',
  'ৃ': 'ঋ',
  'ে': 'এ',
  'ৈ': 'ঐ',
  'ো': 'ও',
  'ৌ': 'ঔ',
};

export function translateFixedKey(layoutId, key, options = {}) {
  const map = FIXED_LAYOUT_MAPS[layoutId];
  if (!map || !key || key.length !== 1) return key;

  if (options.useBanglaNumerals === false && key >= '0' && key <= '9') {
    return key;
  }

  const entry = map.get(key.toLowerCase());
  if (!entry) return key;

  const isUpper = key >= 'A' && key <= 'Z';
  const useShift = Boolean(options.shiftKey || isUpper);
  const rawGlyph = useShift ? entry.shift : entry.normal;

  // In Bijoy Unicode, typing a kar right after Hasanta '্' produces independent vowel (classic Bijoy 'g' + kar behavior)
  if (layoutId === 'bijoy_unicode' && options.prevChar === '্' && BIJOY_KAR_TO_VOWEL[rawGlyph]) {
    return { text: BIJOY_KAR_TO_VOWEL[rawGlyph], replacePrevCount: 1 };
  }
  return rawGlyph;
}

export function getKeyboardLayoutMatrix(layoutId) {
  const rows =
    layoutId === 'probhat'
      ? PROBHAT_ROWS
      : layoutId === 'national'
      ? NATIONAL_ROWS
      : layoutId === 'bijoy_unicode'
      ? BIJOY_UNICODE_ROWS
      : AVRO_KEYCAP_ROWS;

  return rows.map((row) =>
    row.map(([key, normal, shift, label]) => ({
      key,
      label,
      normal,
      shift,
    }))
  );
}

// =========================================================================
// Legacy Bijoy ANSI (SutonnyMJ) <-> Unicode Bidirectional Converter
// =========================================================================
const BIJOY_ANSI_CONJUNCTS_AND_CHARS = [
  ['¶', 'ক্ষ'],
  ['Á', 'জ্ঞ'],
  ['Î', 'ত্র'],
  ['ë', 'ত্ত'],
  ['šÍ', 'ন্ত'],
  ['›', 'ন'],
  ['K', 'ক'],
  ['L', 'খ'],
  ['M', 'গ'],
  ['N', 'ঘ'],
  ['O', 'ঙ'],
  ['P', 'চ'],
  ['Q', 'ছ'],
  ['R', 'জ'],
  ['S', 'ঝ'],
  ['T', 'ঞ'],
  ['U', 'ট'],
  ['V', 'ঠ'],
  ['W', 'ড'],
  ['X', 'ঢ'],
  ['Y', 'ণ'],
  ['Z', 'ত'],
  ['_', 'থ'],
  ['`', 'দ'],
  ['a', 'ধ'],
  ['b', 'ন'],
  ['c', 'প'],
  ['d', 'ফ'],
  ['e', 'ব'],
  ['f', 'ভ'],
  ['g', 'ম'],
  ['h', 'য'],
  ['i', 'র'],
  ['j', 'ল'],
  ['k', 'শ'],
  ['l', 'ষ'],
  ['m', 'স'],
  ['n', 'হ'],
  ['o', 'ড়'],
  ['p', 'ঢ়'],
  ['q', 'য়'],
  ['r', 'ৎ'],
  ['s', 'ং'],
  ['t', 'ঃ'],
  ['u', 'ঁ'],
  ['Av', 'আ'],
  ['A', 'অ'],
  ['B', 'ই'],
  ['C', 'ঈ'],
  ['D', 'উ'],
  ['E', 'ঊ'],
  ['F', 'ঋ'],
  ['G', 'এ'],
  ['H', 'ঐ'],
  ['I', 'ও'],
  ['J', 'ঔ'],
  ['v', 'া'],
  ['x', 'ী'],
  ['y', 'ু'],
  ['~', 'ূ'],
  ['…', 'ৃ'],
  ['„', 'ৃ'],
  ['&', '্'],
  ['¨', '্য'],
  ['ª', '্র'],
  ['©', 'র্'],
  ['|', '।'],
  ['0', '০'],
  ['1', '১'],
  ['2', '২'],
  ['3', '৩'],
  ['4', '৪'],
  ['5', '৫'],
  ['6', '৬'],
  ['7', '৭'],
  ['8', '৮'],
  ['9', '৯'],
];

const BIJOY_PRE_KARS = {
  w: 'ি',
  '‡': 'ে',
  '†': 'ে',
  '‰': 'ৈ',
};

export function bijoyAnsiToUnicode(ansiText) {
  const src = String(ansiText || '');
  if (!src) return '';

  // Step 1: Replace multi-char and single-char Bijoy ANSI codes while keeping visual pre-kars intact
  let res = '';
  let i = 0;
  while (i < src.length) {
    if (BIJOY_PRE_KARS[src[i]]) {
      res += src[i];
      i += 1;
      continue;
    }
    let matched = false;
    for (const [ansiSeq, uni] of BIJOY_ANSI_CONJUNCTS_AND_CHARS) {
      if (src.startsWith(ansiSeq, i)) {
        res += uni;
        i += ansiSeq.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      res += src[i];
      i += 1;
    }
  }

  // Step 2: Reorder pre-base visual kars (w=ি, †/‡=ে, ‰=ৈ) after the full consonant/conjunct cluster (including rophola/jophola)
  res = res.replace(
    /([w‡†‰])((?:[\u0995-\u09B9\u09DC-\u09DF](?:্[\u0995-\u09B9\u09DC-\u09DF])*))/g,
    (_, preKar, cluster) => {
      const uniKar = BIJOY_PRE_KARS[preKar] || '';
      return cluster + uniKar;
    }
  );

  // Step 2b: Move Bijoy post-base reph ('©') before the preceding consonant cluster ('র্' + cluster)
  res = res.replace(
    /([\u0995-\u09B9\u09DC-\u09DF](?:্[\u0995-\u09B9\u09DC-\u09DF])*)([া-ৌ]?)©/g,
    (_, cluster, kar) => `র্${cluster}${kar || ''}`
  );
  res = res.replace(/©/g, 'র্');

  // Step 3: Handle split o-kar / ou-kar / aa-vowel combinations (ে + া = ো, ে + ৗ = ৌ, অ + া = আ)
  res = res.replace(/অা/g, 'আ').replace(/ো/g, 'ো').replace(/ৌ/g, 'ৌ').replace(/েৌ/g, 'ৌ');
  return res;
}

const UNICODE_TO_BIJOY_MAP = [
  ['ক্ষ', '¶'],
  ['জ্ঞ', 'Á'],
  ['ত্র', 'Î'],
  ['ত্ত', 'ë'],
  ['আ', 'Av'],
  ['অ', 'A'],
  ['ই', 'B'],
  ['ঈ', 'C'],
  ['উ', 'D'],
  ['ঊ', 'E'],
  ['ঋ', 'F'],
  ['এ', 'G'],
  ['ঐ', 'H'],
  ['ও', 'I'],
  ['ঔ', 'J'],
  ['ক', 'K'],
  ['খ', 'L'],
  ['গ', 'M'],
  ['ঘ', 'N'],
  ['ঙ', 'O'],
  ['চ', 'P'],
  ['ছ', 'Q'],
  ['জ', 'R'],
  ['ঝ', 'S'],
  ['ঞ', 'T'],
  ['ট', 'U'],
  ['ঠ', 'V'],
  ['ড', 'W'],
  ['ঢ', 'X'],
  ['ণ', 'Y'],
  ['ত', 'Z'],
  ['থ', '_'],
  ['দ', '`'],
  ['ধ', 'a'],
  ['ন', 'b'],
  ['প', 'c'],
  ['ফ', 'd'],
  ['ব', 'e'],
  ['ভ', 'f'],
  ['ম', 'g'],
  ['য', 'h'],
  ['র', 'i'],
  ['ল', 'j'],
  ['শ', 'k'],
  ['ষ', 'l'],
  ['স', 'm'],
  ['হ', 'n'],
  ['ড়', 'o'],
  ['ঢ়', 'p'],
  ['য়', 'q'],
  ['ৎ', 'r'],
  ['ং', 's'],
  ['ঃ', 't'],
  ['ঁ', 'u'],
  ['া', 'v'],
  ['ী', 'x'],
  ['ু', 'y'],
  ['ূ', '~'],
  ['ৃ', '…'],
  ['্য', '¨'],
  ['্র', 'ª'],
  ['্', '&'],
  ['।', '|'],
  ['০', '0'],
  ['১', '1'],
  ['২', '2'],
  ['৩', '3'],
  ['৪', '4'],
  ['৫', '5'],
  ['৬', '6'],
  ['৭', '7'],
  ['৮', '8'],
  ['৯', '9'],
];

export function unicodeToBijoyAnsi(uniText) {
  let src = String(uniText || '');
  if (!src) return '';

  // Reorder Unicode post-base pre-kars (ি, ে, ৈ, ো, ৌ) to visual ANSI positions before consonant cluster
  src = src.replace(
    /([\u0995-\u09B9\u09DC-\u09DF](?:্[\u0995-\u09B9\u09DC-\u09DF])*)([িেৈোৌ])/g,
    (_, cluster, kar) => {
      if (kar === 'ি') return 'w' + cluster;
      if (kar === 'ে') return '‡' + cluster;
      if (kar === 'ৈ') return '‰' + cluster;
      if (kar === 'ো') return '‡' + cluster + 'v';
      if (kar === 'ৌ') return '‡' + cluster + 'ৗ';
      return cluster + kar;
    }
  );

  let out = '';
  let i = 0;
  while (i < src.length) {
    let matched = false;
    for (const [uniSeq, ansiSeq] of UNICODE_TO_BIJOY_MAP) {
      if (src.startsWith(uniSeq, i)) {
        out += ansiSeq;
        i += uniSeq.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += src[i];
      i += 1;
    }
  }
  return out;
}

export function activate(_context = {}) {
  return {
    id: PLUGIN_META.id,
    name: PLUGIN_META.name,
    version: PLUGIN_META.version,
    BANGLA_FONTS,
    BANGLA_CONJUNCTS,
    BANGLA_VOWELS_AND_SIGNS,
    convertAvroPhonetic,
    getPhoneticSuggestions,
    tokenizeEnglishToBangla,
    convertEnglishToBanglaSentence,
    translateFixedKey,
    getKeyboardLayoutMatrix,
    bijoyAnsiToUnicode,
    unicodeToBijoyAnsi,
    toBanglaDigits,
    toEnglishDigits,
    formatBanglaDate,
    isBanglaChar,
    isBanglaConsonant,
    dispose() {},
  };
}
