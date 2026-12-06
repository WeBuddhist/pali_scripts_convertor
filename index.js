const SCRIPTS = Object.freeze({
  SI: "si",
  HI: "hi",
  RO: "ro",
  THAI: "th",
  LAOS: "lo",
  MY: "my",
  KM: "km",
  BENG: "be",
  ASSE: "as",
  GURM: "gm",
  THAM: "tt",
  GUJA: "gj",
  TELU: "te",
  KANN: "ka",
  MALA: "mm",
  BRAH: "br",
  TIBT: "tb",
  CYRL: "cy",
  // Lossy, one-way targets: pronunciation aids, not scripts.
  VI: "vi",
  FR: "fr",
  PT: "pt",
});

// Targets that cannot be converted back: each respells Pali for readers of one
// language and merges some Pali sounds, so they are valid as toScript only.
const LOSSY_SCRIPTS = Object.freeze([SCRIPTS.VI, SCRIPTS.FR, SCRIPTS.PT]);

// The reading profile each lossy code uses in convertPali.
const LOSSY_PROFILES = Object.freeze({
  [SCRIPTS.VI]: "vi-chant",
  [SCRIPTS.FR]: "fr",
  [SCRIPTS.PT]: "pt",
});

function isLossyScript(script) {
  return LOSSY_SCRIPTS.includes(script);
}

const SCRIPT_RANGES = new Map([
  [SCRIPTS.SI, [[3456, 3583]]],
  [SCRIPTS.HI, [[2304, 2431]]],
  [SCRIPTS.RO, [[0, 383], [7680, 7935]]],
  [SCRIPTS.THAI, [[3584, 3711], 63247, 63232]],
  [SCRIPTS.LAOS, [[3712, 3839]]],
  [SCRIPTS.MY, [[4096, 4223]]],
  [SCRIPTS.KM, [[6016, 6143]]],
  [SCRIPTS.BENG, [[2432, 2559]]],
  [SCRIPTS.ASSE, []],
  [SCRIPTS.GURM, [[2560, 2687]]],
  [SCRIPTS.THAM, [[6688, 6831]]],
  [SCRIPTS.GUJA, [[2688, 2815]]],
  [SCRIPTS.TELU, [[3072, 3199]]],
  [SCRIPTS.KANN, [[3200, 3327]]],
  [SCRIPTS.MALA, [[3328, 3455]]],
  [SCRIPTS.BRAH, [[55300, 55300], [56320, 56447]]],
  [SCRIPTS.TIBT, [[3840, 4095]]],
  [SCRIPTS.CYRL, [[1024, 1279], [768, 879]]],
]);

function detectScriptByCodePoint(codePoint) {
  for (const [script, ranges] of SCRIPT_RANGES) {
    for (const range of ranges) {
      if (Array.isArray(range) && codePoint >= range[0] && codePoint <= range[1]) {
        return script;
      }
      if (Number.isInteger(range) && codePoint === range) {
        return script;
      }
    }
  }
  return -1;
}

const scriptIndex = {
  [SCRIPTS.SI]: 0,
  [SCRIPTS.HI]: 1,
  [SCRIPTS.RO]: 2,
  [SCRIPTS.THAI]: 3,
  [SCRIPTS.LAOS]: 4,
  [SCRIPTS.MY]: 5,
  [SCRIPTS.KM]: 6,
  [SCRIPTS.BENG]: 7,
  [SCRIPTS.ASSE]: 7,
  [SCRIPTS.GURM]: 8,
  [SCRIPTS.THAM]: 9,
  [SCRIPTS.GUJA]: 10,
  [SCRIPTS.TELU]: 11,
  [SCRIPTS.KANN]: 12,
  [SCRIPTS.MALA]: 13,
  [SCRIPTS.BRAH]: 14,
  [SCRIPTS.TIBT]: 15,
  [SCRIPTS.CYRL]: 16,
};

const vowels = [["අ", "अ", "a", "อ", "ອ", "အ", "អ", "অ", "ਅ", "ᩋ", "અ", "అ", "ಅ", "അ", "𑀅", "ཨ", "а"], ["ආ", "आ", "ā", "อา", "ອາ", "အာ", "អា", "আ", "ਆ", "ᩌ", "આ", "ఆ", "ಆ", "ആ", "𑀆", "ཨཱ", "а̄"], ["ඉ", "इ", "i", "อิ", "ອິ", "ဣ", "ឥ", "ই", "ਇ", "ᩍ", "ઇ", "ఇ", "ಇ", "ഇ", "𑀇", "ཨི", "и"], ["ඊ", "ई", "ī", "อี", "ອີ", "ဤ", "ឦ", "ঈ", "ਈ", "ᩎ", "ઈ", "ఈ", "ಈ", "ഈ", "𑀈", "ཨཱི", "ӣ"], ["උ", "उ", "u", "อุ", "ອຸ", "ဥ", "ឧ", "উ", "ਉ", "ᩏ", "ઉ", "ఉ", "ಉ", "ഉ", "𑀉", "ཨུ", "у"], ["ඌ", "ऊ", "ū", "อู", "ອູ", "ဦ", "ឩ", "ঊ", "ਊ", "ᩐ", "ઊ", "ఊ", "ಊ", "ഊ", "𑀊", "ཨཱུ", "ӯ"], ["එ", "ए", "e", "อเ", "ອເ", "ဧ", "ឯ", "এ", "ਏ", "ᩑ", "એ", "ఏ", "ಏ", "ഏ", "𑀏", "ཨེ", "е"], ["ඔ", "ओ", "o", "อโ", "ອໂ", "ဩ", "ឱ", "ও", "ਓ", "ᩒ", "ઓ", "ఓ", "ಓ", "ഓ", "𑀑", "ཨོ", "о"], ["ං", "ं", "ṃ", "ํ", "ໍ", "ံ", "ំ", "ং", "ਂ", "ᩴ", "ં", "ం", "ಂ", "ം", "𑀁", "ཾ", "м̣"], ["ඃ", "ः", "ḥ", "ะ", "ະ", "း", "ះ", "ঃ", "ਃ", "ᩡ", "ઃ", "ః", "ಃ", "ഃ", "𑀂", "ཿ", "х̣"], ["්", "्", "", "ฺ", "຺", "္", "្", "্", "੍", "᩠", "્", "్", "್", "്", "𑁆", "྄", ""], ["0", "०", "0", "๐", "໐", "၀", "០", "০", "੦", "᪐", "૦", "౦", "೦", "൦", "𑁦", "༠", "0"], ["1", "१", "1", "๑", "໑", "၁", "១", "১", "੧", "᪑", "૧", "౧", "೧", "൧", "𑁧", "༡", "1"], ["2", "२", "2", "๒", "໒", "၂", "២", "২", "੨", "᪒", "૨", "౨", "೨", "൨", "𑁨", "༢", "2"], ["3", "३", "3", "๓", "໓", "၃", "៣", "৩", "੩", "᪓", "૩", "౩", "೩", "൩", "𑁩", "༣", "3"], ["4", "४", "4", "๔", "໔", "၄", "៤", "৪", "੪", "᪔", "૪", "౪", "೪", "൪", "𑁪", "༤", "4"], ["5", "५", "5", "๕", "໕", "၅", "៥", "৫", "੫", "᪕", "૫", "౫", "೫", "൫", "𑁫", "༥", "5"], ["6", "६", "6", "๖", "໖", "၆", "៦", "৬", "੬", "᪖", "૬", "౬", "೬", "൬", "𑁬", "༦", "6"], ["7", "७", "7", "๗", "໗", "၇", "៧", "৭", "੭", "᪗", "૭", "౭", "೭", "൭", "𑁭", "༧", "7"], ["8", "८", "8", "๘", "໘", "၈", "៨", "৮", "੮", "᪘", "૮", "౮", "೮", "൮", "𑁮", "༨", "8"], ["9", "९", "9", "๙", "໙", "၉", "៩", "৯", "੯", "᪙", "૯", "౯", "೯", "൯", "𑁯", "༩", "9"], ["ඓ", "ऐ", "ai"], ["ඖ", "औ", "au"], ["ඍ", "ऋ", "ṛ"], ["ඎ", "ॠ", "ṝ"], ["ඏ", "ऌ", "l̥"], ["ඐ", "ॡ", "ḹ"]];
const consonants = [["ක", "क", "k", "ก", "ກ", "က", "ក", "ক", "ਕ", "ᨠ", "ક", "క", "ಕ", "ക", "𑀓", "ཀ", "к"], ["ඛ", "ख", "kh", "ข", "ຂ", "ခ", "ខ", "খ", "ਖ", "ᨡ", "ખ", "ఖ", "ಖ", "ഖ", "𑀔", "ཁ", "кх"], ["ග", "ग", "g", "ค", "ຄ", "ဂ", "គ", "গ", "ਗ", "ᨣ", "ગ", "గ", "ಗ", "ഗ", "𑀕", "ག", "г"], ["ඝ", "घ", "gh", "ฆ", "ຆ", "ဃ", "ឃ", "ঘ", "ਘ", "ᨥ", "ઘ", "ఘ", "ಘ", "ഘ", "𑀖", "གྷ", "гх"], ["ඞ", "ङ", "ṅ", "ง", "ງ", "င", "ង", "ঙ", "ਙ", "ᨦ", "ઙ", "ఙ", "ಙ", "ങ", "𑀗", "ང", "н̇"], ["ච", "च", "c", "จ", "ຈ", "စ", "ច", "চ", "ਚ", "ᨧ", "ચ", "చ", "ಚ", "ച", "𑀘", "ཙ", "ч"], ["ඡ", "छ", "ch", "ฉ", "ຉ", "ဆ", "ឆ", "ছ", "ਛ", "ᨨ", "છ", "ఛ", "ಛ", "ഛ", "𑀙", "ཚ", "чх"], ["ජ", "ज", "j", "ช", "ຊ", "ဇ", "ជ", "জ", "ਜ", "ᨩ", "જ", "జ", "ಜ", "ജ", "𑀚", "ཛ", "дж"], ["ඣ", "झ", "jh", "ฌ", "ຌ", "ဈ", "ឈ", "ঝ", "ਝ", "ᨫ", "ઝ", "ఝ", "ಝ", "ഝ", "𑀛", "ཛྷ", "джх"], ["ඤ", "ञ", "ñ", "ญ", "ຎ", "ဉ", "ញ", "ঞ", "ਞ", "ᨬ", "ઞ", "ఞ", "ಞ", "ഞ", "𑀜", "ཉ", "н̃"], ["ට", "ट", "ṭ", "ฏ", "ຏ", "ဋ", "ដ", "ট", "ਟ", "ᨭ", "ટ", "ట", "ಟ", "ട", "𑀝", "ཊ", "т̣"], ["ඨ", "ठ", "ṭh", "ฐ", "ຐ", "ဌ", "ឋ", "ঠ", "ਠ", "ᨮ", "ઠ", "ఠ", "ಠ", "ഠ", "𑀞", "ཋ", "т̣х"], ["ඩ", "ड", "ḍ", "ฑ", "ຑ", "ဍ", "ឌ", "ড", "ਡ", "ᨯ", "ડ", "డ", "ಡ", "ഡ", "𑀟", "ཌ", "д̣"], ["ඪ", "ढ", "ḍh", "ฒ", "ຒ", "ဎ", "ឍ", "ঢ", "ਢ", "ᨰ", "ઢ", "ఢ", "ಢ", "ഢ", "𑀠", "ཌྷ", "д̣х"], ["ණ", "ण", "ṇ", "ณ", "ຓ", "ဏ", "ណ", "ণ", "ਣ", "ᨱ", "ણ", "ణ", "ಣ", "ണ", "𑀡", "ཎ", "н̣"], ["ත", "त", "t", "ต", "ຕ", "တ", "ត", "ত", "ਤ", "ᨲ", "ત", "త", "ತ", "ത", "𑀢", "ཏ", "т"], ["ථ", "थ", "th", "ถ", "ຖ", "ထ", "ថ", "থ", "ਥ", "ᨳ", "થ", "థ", "ಥ", "ഥ", "𑀣", "ཐ", "тх"], ["ද", "द", "d", "ท", "ທ", "ဒ", "ទ", "দ", "ਦ", "ᨴ", "દ", "ద", "ದ", "ദ", "𑀤", "ད", "д"], ["ධ", "ध", "dh", "ธ", "ຘ", "ဓ", "ធ", "ধ", "ਧ", "ᨵ", "ધ", "ధ", "ಧ", "ധ", "𑀥", "དྷ", "дх"], ["න", "न", "n", "น", "ນ", "န", "ន", "ন", "ਨ", "ᨶ", "ન", "న", "ನ", "ന", "𑀦", "ན", "н"], ["ප", "प", "p", "ป", "ປ", "ပ", "ប", "প", "ਪ", "ᨸ", "પ", "ప", "ಪ", "പ", "𑀧", "པ", "п"], ["ඵ", "फ", "ph", "ผ", "ຜ", "ဖ", "ផ", "ফ", "ਫ", "ᨹ", "ફ", "ఫ", "ಫ", "ഫ", "𑀨", "ཕ", "пх"], ["බ", "ब", "b", "พ", "ພ", "ဗ", "ព", "ব", "ਬ", "ᨻ", "બ", "బ", "ಬ", "ബ", "𑀩", "བ", "б"], ["භ", "भ", "bh", "ภ", "ຠ", "ဘ", "ភ", "ভ", "ਭ", "ᨽ", "ભ", "భ", "ಭ", "ഭ", "𑀪", "བྷ", "бх"], ["ම", "म", "m", "ม", "ມ", "မ", "ម", "ম", "ਮ", "ᨾ", "મ", "మ", "ಮ", "മ", "𑀫", "མ", "м"], ["ය", "य", "y", "ย", "ຍ", "ယ", "យ", "য", "ਯ", "ᨿ", "ય", "య", "ಯ", "യ", "𑀬", "ཡ", "й"], ["ර", "र", "r", "ร", "ຣ", "ရ", "រ", "র", "ਰ", "ᩁ", "ર", "ర", "ರ", "ര", "𑀭", "ར", "р"], ["ල", "ल", "l", "ล", "ລ", "လ", "ល", "ল", "ਲ", "ᩃ", "લ", "ల", "ಲ", "ല", "𑀮", "ལ", "л"], ["ළ", "ळ", "ḷ", "ฬ", "ຬ", "ဠ", "ឡ", "ল়", "ਲ਼", "ᩊ", "ળ", "ళ", "ಳ", "ള", "𑀴", "ལ༹", "л̣"], ["ව", "व", "v", "ว", "ວ", "ဝ", "វ", "ৰ", "ਵ", "ᩅ", "વ", "వ", "ವ", "വ", "𑀯", "ཝ", "в"], ["ස", "स", "s", "ส", "ສ", "သ", "ស", "স", "ਸ", "ᩈ", "સ", "స", "ಸ", "സ", "𑀲", "ས", "с"], ["හ", "ह", "h", "ห", "ຫ", "ဟ", "ហ", "হ", "ਹ", "ᩉ", "હ", "హ", "ಹ", "ഹ", "𑀳", "ཧ", "х"], ["ශ", "श", "ś"], ["ෂ", "ष", "ş"]];
const vowelMarks = [["ා", "ा", "ā", "า", "າ", "ာ", "ា", "া", "ਾ", "ᩣ", "ા", "ా", "ಾ", "ാ", "𑀸", "ཱ", "а̄"], ["ි", "ि", "i", "ิ", "ິ", "ိ", "ិ", "ি", "ਿ", "ᩥ", "િ", "ి", "ಿ", "ി", "𑀺", "ི", "и"], ["ී", "ी", "ī", "ี", "ີ", "ီ", "ី", "ী", "ੀ", "ᩦ", "ી", "ీ", "ೀ", "ീ", "𑀻", "ཱི", "ӣ"], ["ු", "ु", "u", "ุ", "ຸ", "ု", "ុ", "ু", "ੁ", "ᩩ", "ુ", "ు", "ು", "ു", "𑀼", "ུ", "у"], ["ූ", "ू", "ū", "ู", "ູ", "ူ", "ូ", "ূ", "ੂ", "ᩪ", "ૂ", "ూ", "ೂ", "ൂ", "𑀽", "ཱུ", "ӯ"], ["ෙ", "े", "e", "เ", "ເ", "ေ", "េ", "ে", "ੇ", "ᩮ", "ે", "ే", "ೇ", "േ", "𑁂", "ེ", "е"], ["ො", "ो", "o", "โ", "ໂ", "ော", "ោ", "ো", "ੋ", "ᩮᩣ", "ો", "ో", "ೋ", "ോ", "𑁄", "ོ", "о"], ["ෛ", "ै", "ai"], ["ෞ", "ौ", "au"], ["ෘ", "ृ", "ṛ"], ["ෲ", "ॄ", "ṝ"], ["ෟ", "ॢ", "l̥"], ["ෳ", "ॣ", "ḹ"]];

function normalizePunctuation(text, script, style = "") {
  if (style === "cen") {
    text = text.replace(/॥/g, "");
  } else if (style.startsWith("ga")) {
    text = text.replace(/।/g, ";").replace(/॥/g, ".");
  }
  return text
    .replace(/॰…/g, "…")
    .replace(/॰/g, "·")
    .replace(/[।॥]/g, ".")
    .replace(/\s([\s,!;\?\.])/g, "$1");
}

function swapEO(text, script) {
  if (script === SCRIPTS.THAI) {
    return text.replace(/([ก-ฮ])([เโ])/g, "$2$1");
  }
  if (script === SCRIPTS.LAOS) {
    return text.replace(/([ກ-ຮ])([ເໂ])/g, "$2$1");
  }
  throw new Error(`Unsupported script ${script} for swap_e_o method.`);
}

function unswapEO(text, script) {
  if (script === SCRIPTS.THAI) {
    return text.replace(/([เโ])([ก-ฮ])/g, "$2$1");
  }
  if (script === SCRIPTS.LAOS) {
    return text.replace(/([ເໂ])([ກ-ຮ])/g, "$2$1");
  }
  throw new Error(`Unsupported script ${script} for un_swap_e_o method.`);
}

function stripZeroWidth(text) {
  return text.replace(/\u200C|\u200D/g, "");
}

const toBeautifyRules = {
  [SCRIPTS.SI]: [
    (text) => text.replace(/\u0DCA([\u0DBA\u0DBB])/g, "්‍$1"),
    normalizePunctuation,
  ],
  [SCRIPTS.RO]: [
    normalizePunctuation,
    (text) =>
      text
        .replace(/^((?:<w>)?\S)/g, (_, g1) => g1.toUpperCase())
        .replace(/([\.\?]\s(?:<w>)?)(\S)/g, (_, g1, g2) => `${g1}${g2.toUpperCase()}`)
        .replace(/([\u201C‘](?:<w>)?)(\S)/g, (_, g1, g2) => `${g1}${g2.toUpperCase()}`),
  ],
  [SCRIPTS.THAI]: [
    swapEO,
    (text) => text.replace(/\u0E34\u0E4D/g, "ึ").replace(/ญ/g, "").replace(/ฐ/g, ""),
    normalizePunctuation,
  ],
  [SCRIPTS.LAOS]: [swapEO, normalizePunctuation],
  [SCRIPTS.MY]: [
    (text) =>
      text
        .replace(/[,;]/g, "၊")
        .replace(/[\u2026\u0964\u0965]+/g, "။")
        .replace(/ဉ\u1039ဉ/g, "ည")
        .replace(/သ\u1039သ/g, "ဿ")
        .replace(/င္([က-ဠ])/g, "င်္$1")
        .replace(/္ယ/g, "ျ")
        .replace(/္ရ/g, "ြ")
        .replace(/္ဝ/g, "ွ")
        .replace(/္ဟ/g, "ှ")
        .replace(/([ခဂငဒပဝ]ေ?)\u102c/g, "$1ါ")
        .replace(/(က္ခ|န္ဒ|ပ္ပ|မ္ပ)(ေ?)\u102b/g, "$1$2ာ")
        .replace(/(ဒ္ဓ|ဒွ)(ေ?)\u102c/g, "$1$2ါ"),
    normalizePunctuation,
  ],
  [SCRIPTS.KM]: [normalizePunctuation],
  [SCRIPTS.THAM]: [
    (text) => text.replace(/\u1A60\u1A41/g, "ᩕ").replace(/\u1A48\u1A60\u1A48/g, "ᩔ").replace(/।/g, "᪨").replace(/॥/g, "᪩"),
  ],
  [SCRIPTS.GUJA]: [normalizePunctuation],
  [SCRIPTS.TELU]: [normalizePunctuation],
  [SCRIPTS.MALA]: [normalizePunctuation],
  [SCRIPTS.BRAH]: [(text) => text.replace(/।/g, "𑁇").replace(/॥/g, "𑁈").replace(/–/g, "𑁋"), normalizePunctuation],
  [SCRIPTS.TIBT]: [
    (text) => {
      let out = text.replace(/।/g, "།").replace(/॥/g, "༎");
      for (let i = 0; i <= 39; i += 1) {
        out = out.replace(new RegExp(String.fromCharCode(3972, 3904 + i), "g"), String.fromCharCode(3984 + i));
      }
      return out
        .replace(/\u0F61\u0FB1/g, "ཡྻ")
        .replace(/\u0F5D\u0FAD/g, "ཝྺ")
        .replace(/\u0F5B\u0FAC/g, "ཛ྄ཛྷ")
        .replace(/\u0F61\u0FB7/g, "ཡ྄ཧ")
        .replace(/\u0F5D\u0FB7/g, "ཝ྄ཧ");
    },
  ],
  [SCRIPTS.CYRL]: [normalizePunctuation],
  [SCRIPTS.ASSE]: [(text) => text.replace(/ৰ/g, "ৱ").replace(/র/g, "ৰ").replace(/ল়/g, "ড়")],
};

const fromPreRules = {
  [SCRIPTS.SI]: [stripZeroWidth, (text) => text.replace(/ඒ/g, "එ").replace(/ඕ/g, "ඔ").replace(/ේ/g, "ෙ").replace(/ෝ/g, "ො")],
  [SCRIPTS.HI]: [stripZeroWidth],
  [SCRIPTS.RO]: [(text) => text.toLowerCase()],
  [SCRIPTS.THAI]: [(text) => text.replace(/ฎ/g, "ฏ").replace(/\u0E36/g, "ิํ").replace(/\uF70F/g, "ญ").replace(/\uF700/g, "ฐ"), unswapEO],
  [SCRIPTS.LAOS]: [unswapEO],
  [SCRIPTS.KM]: [(text) => text.replace(/\u17B9/g, "ិំ").replace(/\u17D1/g, "្")],
  [SCRIPTS.MY]: [
    (text) =>
      text
        .replace(/\u102B/g, "ာ")
        .replace(/ှ/g, "္ဟ")
        .replace(/ွ/g, "္ဝ")
        .replace(/ြ/g, "္ရ")
        .replace(/ျ/g, "္ယ")
        .replace(/\u103A/g, "")
        .replace(/ဿ/g, "သ္သ")
        .replace(/ည/g, "ဉ္ဉ")
        .replace(/သံဃ/g, "သင္ဃ")
        .replace(/၊/g, ",")
        .replace(/။/g, "."),
  ],
  [SCRIPTS.TIBT]: [(text) => text],
};

function buildMap(fromIdx, toIdx, includeVowelMarks = true) {
  const all = consonants.concat(vowels, includeVowelMarks ? vowelMarks : []);
  const grouped = [[], [], []];

  all.forEach((row) => {
    if (row[fromIdx]) {
      grouped[row[fromIdx].length - 1].push([row[fromIdx], row[toIdx]]);
    }
  });

  return grouped
    .filter((group) => group.length)
    .map((group) => [group[0][0].length, new Map(group)])
    .reverse();
}

function translateByMap(text, mapGroups) {
  const out = [];
  let cursor = 0;

  while (cursor < text.length) {
    let matched = false;
    for (const [tokenLen, tokenMap] of mapGroups) {
      const token = text.substr(cursor, tokenLen);
      if (tokenMap.has(token)) {
        out.push(tokenMap.get(token));
        matched = true;
        cursor += tokenLen;
        break;
      }
    }
    if (!matched) {
      out.push(text.charAt(cursor));
      cursor += 1;
    }
  }

  return out.join("");
}

function addRomanInherentA(text, targetScript) {
  const aChar = targetScript === SCRIPTS.CYRL ? "а" : "a";
  return text
    .replace(new RegExp(`([ක-ෆ])([^ා-ෟ්${aChar}])`, "g"), `$1${aChar}$2`)
    .replace(new RegExp(`([ක-ෆ])([^ා-ෟ්${aChar}])`, "g"), `$1${aChar}$2`)
    .replace(/([ක-ෆ])$/g, `$1${aChar}`);
}

const sinhalaVowelMap = { අ: "", ආ: "ා", ඉ: "ි", ඊ: "ී", උ: "ු", ඌ: "ූ", එ: "ෙ", ඔ: "ො" };

function removeRomanInherentA(text) {
  return text
    .replace(/([ක-ෆ])([^අආඉඊඋඌඑඔ\u0DCA])/g, "$1්$2")
    .replace(/([ක-ෆ])([^අආඉඊඋඌඑඔ\u0DCA])/g, "$1්$2")
    .replace(/([ක-ෆ])$/g, "$1්")
    .replace(/([ක-ෆ])([අආඉඊඋඌඑඔ])/g, (_, c, v) => c + sinhalaVowelMap[v]);
}

function toSinhala(text, fromScript) {
  return translateByMap(text, buildMap(scriptIndex[fromScript], scriptIndex[SCRIPTS.SI]));
}

function fromSinhala(text, toScript) {
  return translateByMap(text, buildMap(scriptIndex[SCRIPTS.SI], scriptIndex[toScript]));
}

function fromToSinhalaWithoutMarks(text, fromScript) {
  return translateByMap(text, buildMap(scriptIndex[fromScript], scriptIndex[SCRIPTS.SI], false));
}

class PaliConverter {
  static basicConvert(text, toScript) {
    const pipeline = toScript === SCRIPTS.RO || toScript === SCRIPTS.CYRL ? [addRomanInherentA, fromSinhala] : [fromSinhala];
    let out = text;
    pipeline.forEach((fn) => {
      out = fn(out, toScript);
    });
    return out;
  }

  static basicConvertFrom(text, fromScript) {
    const pipeline =
      fromScript === SCRIPTS.RO || fromScript === SCRIPTS.CYRL ? [fromToSinhalaWithoutMarks, (t) => t.replace(/ṁ/g, "ං"), removeRomanInherentA] : [toSinhala];
    let out = text;
    pipeline.forEach((fn) => {
      out = fn(out, fromScript);
    });
    return out;
  }

  static beautify(text, toScript, style = "") {
    const rules = toBeautifyRules[toScript] || [];
    let out = text;
    rules.forEach((rule) => {
      out = rule(out, toScript, style);
    });
    return out;
  }

  static convert(text, toScript, style = "") {
    return this.beautify(this.basicConvert(text, toScript), toScript, style);
  }

  static convertFrom(text, fromScript) {
    const rules = fromPreRules[fromScript] || [];
    let out = text;
    rules.forEach((rule) => {
      out = rule(out, fromScript);
    });
    return this.basicConvertFrom(out, fromScript);
  }

  static convertFromMixed(text) {
    const input = `${stripZeroWidth(text)} `;
    let prevScript = -1;
    let buffer = "";
    let out = "";

    for (let i = 0; i < input.length; i += 1) {
      const currScript = detectScriptByCodePoint(input.charCodeAt(i));
      if (currScript !== prevScript || i === input.length - 1) {
        out += this.convertFrom(buffer, prevScript);
        prevScript = currScript;
        buffer = input.charAt(i);
      } else {
        buffer += input.charAt(i);
      }
    }

    return out;
  }
}

function convertPali(text, toScript, fromScript = null) {
  if (typeof text !== "string") {
    throw new TypeError("text must be a string");
  }
  if (isLossyScript(fromScript)) {
    throw new Error(`${fromScript} is a lossy, one-way target and cannot be used as the source script`);
  }
  if (isLossyScript(toScript)) {
    if (fromScript !== null && !(fromScript in scriptIndex)) {
      throw new Error(`Unsupported source script: ${fromScript}`);
    }
    return pronunciationText(text, toScript, fromScript);
  }
  if (!toScript || !(toScript in scriptIndex)) {
    throw new Error(`Unsupported target script: ${toScript}`);
  }
  if (fromScript !== null && !(fromScript in scriptIndex)) {
    throw new Error(`Unsupported source script: ${fromScript}`);
  }

  const normalized = fromScript ? PaliConverter.convertFrom(text, fromScript) : PaliConverter.convertFromMixed(text);
  return PaliConverter.convert(normalized, toScript);
}

const vietnameseEngine = require("./vietnamese/dist/engine.cjs");

// Only letters and vowel signs of another script count. Roman text often carries
// a stray danda (॥3॥) or foreign digit, and must not be sent through the script
// converter, which would rewrite its punctuation and capitals.
const LETTER_OR_MARK = /[\p{L}\p{M}]/u;

function containsNonRomanScript(text) {
  for (const char of text) {
    const script = detectScriptByCodePoint(char.charCodeAt(0));
    if (script !== -1 && script !== SCRIPTS.RO && LETTER_OR_MARK.test(char)) {
      return true;
    }
  }
  return false;
}

/**
 * Convert Pali in any supported script into a Vietnamese pronunciation aid.
 *
 * Text in another script is first converted to Roman with convertPali; Roman
 * input is used exactly as given. The result is the pronunciation engine's
 * result object (phoneticText, previewText, issues, alignment, ...) with two
 * extra fields: inputText (what was passed in) and romanText (what was read).
 * Alignment offsets refer to romanText.
 */
function convertPaliToVietnamese(text, options = {}) {
  if (typeof text !== "string") {
    throw new TypeError("text must be a string");
  }
  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("options must be an object");
  }
  const { fromScript = null, ...engineOptions } = options;
  if (fromScript !== null && !(fromScript in scriptIndex)) {
    throw new Error(`Unsupported source script: ${fromScript}`);
  }

  let romanText = text;
  if (fromScript !== null && fromScript !== SCRIPTS.RO) {
    romanText = convertPali(text, SCRIPTS.RO, fromScript);
  } else if (fromScript === null && containsNonRomanScript(text.normalize("NFC"))) {
    romanText = convertPali(text, SCRIPTS.RO);
  }

  const result = vietnameseEngine.convertPaliToVietnamese(romanText, engineOptions);
  return { ...result, inputText: text, romanText };
}

// convertPali(text, SCRIPTS.VI | FR | PT): always a string, like every other target.
// Vietnamese uses the traditional chanting profile, written with Vietnamese letters
// only. A word that cannot be read (an unknown letter) is kept as written, the way
// other targets pass unknown characters through. For the profiles, options, warnings
// and alignment, call convertPaliToPronunciation.
function pronunciationText(text, toScript, fromScript) {
  const result = convertPaliToVietnamese(text, { profile: LOSSY_PROFILES[toScript], mode: "preview", fromScript });
  return result.alignment.map((unit) => (unit.kind === "unresolved" ? unit.sourceText : unit.text)).join("");
}

module.exports = {
  convertPali,
  // The same function under a language-neutral name: pass profile "fr", "pt",
  // "vi-chant" or "vi-study".
  convertPaliToPronunciation: convertPaliToVietnamese,
  PRONUNCIATION_PROFILES: vietnameseEngine.PROFILES,
  PRONUNCIATION_ENGINE_VERSION: vietnameseEngine.ENGINE_VERSION,
  LOSSY_SCRIPTS,
  isLossyScript,
  convertPaliToVietnamese,
  VIETNAMESE_PROFILES: vietnameseEngine.PROFILES,
  VIETNAMESE_ENGINE_VERSION: vietnameseEngine.ENGINE_VERSION,
  SCRIPTS,
};