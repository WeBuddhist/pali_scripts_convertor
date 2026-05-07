!function() {
    const t = document.createElement("link").relList;
    if (!(t && t.supports && t.supports("modulepreload"))) {
        for (const t of document.querySelectorAll('link[rel="modulepreload"]'))
            e(t);
        new MutationObserver(t => {
            for (const a of t)
                if ("childList" === a.type)
                    for (const t of a.addedNodes)
                        "LINK" === t.tagName && "modulepreload" === t.rel && e(t)
        }
        ).observe(document, {
            childList: !0,
            subtree: !0
        })
    }
    function e(t) {
        if (t.ep)
            return;
        t.ep = !0;
        const e = function(t) {
            const e = {};
            return t.integrity && (e.integrity = t.integrity),
            t.referrerPolicy && (e.referrerPolicy = t.referrerPolicy),
            "use-credentials" === t.crossOrigin ? e.credentials = "include" : "anonymous" === t.crossOrigin ? e.credentials = "omit" : e.credentials = "same-origin",
            e
        }(t);
        fetch(t.href, e)
    }
}();
const t = Object.freeze({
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
    CYRL: "cy"
})
  , e = new Map([[t.SI, ["Sinhala", "සිංහල", [[3456, 3583]], {
    f: "lk_flag.png"
}]], [t.HI, ["Devanagari", "देवनागरी", [[2304, 2431]], {
    f: "in_flag.png"
}]], [t.RO, ["Roman", "Roman", [[0, 383], [7680, 7935]], {
    f: "uk_flag.png"
}]], [t.THAI, ["Thai", "ไทย", [[3584, 3711], 63247, 63232], {
    f: "th_flag.png"
}]], [t.LAOS, ["Laos", "ລາວ", [[3712, 3839]], {
    f: "laos_flag.png"
}]], [t.MY, ["Myanmar", "ဗမာစာ", [[4096, 4223]], {
    f: "my_flag.png"
}]], [t.KM, ["Khmer", "ភាសាខ្មែរ", [[6016, 6143]], {
    f: "kh_flag.png"
}]], [t.BENG, ["Bengali", "বাংলা", [[2432, 2559]], {
    f: "bangla_flag.png",
    g: "indian"
}]], [t.ASSE, ["Assamese", "অসমীয়া", [], {
    f: "bangla_flag.png",
    g: "indian"
}]], [t.GURM, ["Gurmukhi", "ਗੁਰਮੁਖੀ", [[2560, 2687]], {
    g: "indian"
}]], [t.GUJA, ["Gujarati", "ગુજરાતી", [[2688, 2815]], {
    g: "indian"
}]], [t.TELU, ["Telugu", "తెలుగు", [[3072, 3199]], {
    g: "indian"
}]], [t.KANN, ["Kannada", "ಕನ್ನಡ", [[3200, 3327]], {
    g: "indian"
}]], [t.MALA, ["Malayalam", "മലയാളം", [[3328, 3455]], {
    g: "indian"
}]], [t.THAM, ["Tai Tham", "Tai Tham LN", [[6688, 6831]], {
    c: "beta-script",
    g: "other"
}]], [t.BRAH, ["Brahmi", "Brāhmī", [[55300, 55300], [56320, 56447]], {
    g: "other"
}]], [t.TIBT, ["Tibetan", "བོད་སྐད།", [[3840, 4095]], {
    f: "tibet_flag.png",
    c: "larger",
    g: "other"
}]], [t.CYRL, ["Cyrillic", "кириллица", [[1024, 1279], [768, 879]], {
    f: "russia_flag.png",
    g: "other"
}]]]);
function a(t) {
    for (let a of e)
        for (let e of a[1][2]) {
            if (Array.isArray(e) && t >= e[0] && t <= e[1])
                return a[0];
            if (Number.isInteger(e) && t == e)
                return a[0]
        }
    return -1
}
const r = {
    [t.SI]: 0,
    [t.HI]: 1,
    [t.RO]: 2,
    [t.THAI]: 3,
    [t.LAOS]: 4,
    [t.MY]: 5,
    [t.KM]: 6,
    [t.BENG]: 7,
    [t.ASSE]: 7,
    [t.GURM]: 8,
    [t.THAM]: 9,
    [t.GUJA]: 10,
    [t.TELU]: 11,
    [t.KANN]: 12,
    [t.MALA]: 13,
    [t.BRAH]: 14,
    [t.TIBT]: 15,
    [t.CYRL]: 16
}
  , n = [["අ", "अ", "a", "อ", "ອ", "အ", "អ", "অ", "ਅ", "ᩋ", "અ", "అ", "ಅ", "അ", "𑀅", "ཨ", "а"], ["ආ", "आ", "ā", "อา", "ອາ", "အာ", "អា", "আ", "ਆ", "ᩌ", "આ", "ఆ", "ಆ", "ആ", "𑀆", "ཨཱ", "а̄"], ["ඉ", "इ", "i", "อิ", "ອິ", "ဣ", "ឥ", "ই", "ਇ", "ᩍ", "ઇ", "ఇ", "ಇ", "ഇ", "𑀇", "ཨི", "и"], ["ඊ", "ई", "ī", "อี", "ອີ", "ဤ", "ឦ", "ঈ", "ਈ", "ᩎ", "ઈ", "ఈ", "ಈ", "ഈ", "𑀈", "ཨཱི", "ӣ"], ["උ", "उ", "u", "อุ", "ອຸ", "ဥ", "ឧ", "উ", "ਉ", "ᩏ", "ઉ", "ఉ", "ಉ", "ഉ", "𑀉", "ཨུ", "у"], ["ඌ", "ऊ", "ū", "อู", "ອູ", "ဦ", "ឩ", "ঊ", "ਊ", "ᩐ", "ઊ", "ఊ", "ಊ", "ഊ", "𑀊", "ཨཱུ", "ӯ"], ["එ", "ए", "e", "อเ", "ອເ", "ဧ", "ឯ", "এ", "ਏ", "ᩑ", "એ", "ఏ", "ಏ", "ഏ", "𑀏", "ཨེ", "е"], ["ඔ", "ओ", "o", "อโ", "ອໂ", "ဩ", "ឱ", "ও", "ਓ", "ᩒ", "ઓ", "ఓ", "ಓ", "ഓ", "𑀑", "ཨོ", "о"], ["ං", "ं", "ṃ", "ํ", "ໍ", "ံ", "ំ", "ং", "ਂ", "ᩴ", "ં", "ం", "ಂ", "ം", "𑀁", "ཾ", "м̣"], ["ඃ", "ः", "ḥ", "ะ", "ະ", "း", "ះ", "ঃ", "ਃ", "ᩡ", "ઃ", "ః", "ಃ", "ഃ", "𑀂", "ཿ", "х̣"], ["්", "्", "", "ฺ", "຺", "္", "្", "্", "੍", "᩠", "્", "్", "್", "്", "𑁆", "྄", ""], ["0", "०", "0", "๐", "໐", "၀", "០", "০", "੦", "᪐", "૦", "౦", "೦", "൦", "𑁦", "༠", "0"], ["1", "१", "1", "๑", "໑", "၁", "១", "১", "੧", "᪑", "૧", "౧", "೧", "൧", "𑁧", "༡", "1"], ["2", "२", "2", "๒", "໒", "၂", "២", "২", "੨", "᪒", "૨", "౨", "೨", "൨", "𑁨", "༢", "2"], ["3", "३", "3", "๓", "໓", "၃", "៣", "৩", "੩", "᪓", "૩", "౩", "೩", "൩", "𑁩", "༣", "3"], ["4", "४", "4", "๔", "໔", "၄", "៤", "৪", "੪", "᪔", "૪", "౪", "೪", "൪", "𑁪", "༤", "4"], ["5", "५", "5", "๕", "໕", "၅", "៥", "৫", "੫", "᪕", "૫", "౫", "೫", "൫", "𑁫", "༥", "5"], ["6", "६", "6", "๖", "໖", "၆", "៦", "৬", "੬", "᪖", "૬", "౬", "೬", "൬", "𑁬", "༦", "6"], ["7", "७", "7", "๗", "໗", "၇", "៧", "৭", "੭", "᪗", "૭", "౭", "೭", "൭", "𑁭", "༧", "7"], ["8", "८", "8", "๘", "໘", "၈", "៨", "৮", "੮", "᪘", "૮", "౮", "೮", "൮", "𑁮", "༨", "8"], ["9", "९", "9", "๙", "໙", "၉", "៩", "৯", "੯", "᪙", "૯", "౯", "೯", "൯", "𑁯", "༩", "9"], ["ඓ", "ऐ", "ai"], ["ඖ", "औ", "au"], ["ඍ", "ऋ", "ṛ"], ["ඎ", "ॠ", "ṝ"], ["ඏ", "ऌ", "l̥"], ["ඐ", "ॡ", "ḹ"]]
  , o = [["ක", "क", "k", "ก", "ກ", "က", "ក", "ক", "ਕ", "ᨠ", "ક", "క", "ಕ", "ക", "𑀓", "ཀ", "к"], ["ඛ", "ख", "kh", "ข", "ຂ", "ခ", "ខ", "খ", "ਖ", "ᨡ", "ખ", "ఖ", "ಖ", "ഖ", "𑀔", "ཁ", "кх"], ["ග", "ग", "g", "ค", "ຄ", "ဂ", "គ", "গ", "ਗ", "ᨣ", "ગ", "గ", "ಗ", "ഗ", "𑀕", "ག", "г"], ["ඝ", "घ", "gh", "ฆ", "ຆ", "ဃ", "ឃ", "ঘ", "ਘ", "ᨥ", "ઘ", "ఘ", "ಘ", "ഘ", "𑀖", "གྷ", "гх"], ["ඞ", "ङ", "ṅ", "ง", "ງ", "င", "ង", "ঙ", "ਙ", "ᨦ", "ઙ", "ఙ", "ಙ", "ങ", "𑀗", "ང", "н̇"], ["ච", "च", "c", "จ", "ຈ", "စ", "ច", "চ", "ਚ", "ᨧ", "ચ", "చ", "ಚ", "ച", "𑀘", "ཙ", "ч"], ["ඡ", "छ", "ch", "ฉ", "ຉ", "ဆ", "ឆ", "ছ", "ਛ", "ᨨ", "છ", "ఛ", "ಛ", "ഛ", "𑀙", "ཚ", "чх"], ["ජ", "ज", "j", "ช", "ຊ", "ဇ", "ជ", "জ", "ਜ", "ᨩ", "જ", "జ", "ಜ", "ജ", "𑀚", "ཛ", "дж"], ["ඣ", "झ", "jh", "ฌ", "ຌ", "ဈ", "ឈ", "ঝ", "ਝ", "ᨫ", "ઝ", "ఝ", "ಝ", "ഝ", "𑀛", "ཛྷ", "джх"], ["ඤ", "ञ", "ñ", "ญ", "ຎ", "ဉ", "ញ", "ঞ", "ਞ", "ᨬ", "ઞ", "ఞ", "ಞ", "ഞ", "𑀜", "ཉ", "н̃"], ["ට", "ट", "ṭ", "ฏ", "ຏ", "ဋ", "ដ", "ট", "ਟ", "ᨭ", "ટ", "ట", "ಟ", "ട", "𑀝", "ཊ", "т̣"], ["ඨ", "ठ", "ṭh", "ฐ", "ຐ", "ဌ", "ឋ", "ঠ", "ਠ", "ᨮ", "ઠ", "ఠ", "ಠ", "ഠ", "𑀞", "ཋ", "т̣х"], ["ඩ", "ड", "ḍ", "ฑ", "ຑ", "ဍ", "ឌ", "ড", "ਡ", "ᨯ", "ડ", "డ", "ಡ", "ഡ", "𑀟", "ཌ", "д̣"], ["ඪ", "ढ", "ḍh", "ฒ", "ຒ", "ဎ", "ឍ", "ঢ", "ਢ", "ᨰ", "ઢ", "ఢ", "ಢ", "ഢ", "𑀠", "ཌྷ", "д̣х"], ["ණ", "ण", "ṇ", "ณ", "ຓ", "ဏ", "ណ", "ণ", "ਣ", "ᨱ", "ણ", "ణ", "ಣ", "ണ", "𑀡", "ཎ", "н̣"], ["ත", "त", "t", "ต", "ຕ", "တ", "ត", "ত", "ਤ", "ᨲ", "ત", "త", "ತ", "ത", "𑀢", "ཏ", "т"], ["ථ", "थ", "th", "ถ", "ຖ", "ထ", "ថ", "থ", "ਥ", "ᨳ", "થ", "థ", "ಥ", "ഥ", "𑀣", "ཐ", "тх"], ["ද", "द", "d", "ท", "ທ", "ဒ", "ទ", "দ", "ਦ", "ᨴ", "દ", "ద", "ದ", "ദ", "𑀤", "ད", "д"], ["ධ", "ध", "dh", "ธ", "ຘ", "ဓ", "ធ", "ধ", "ਧ", "ᨵ", "ધ", "ధ", "ಧ", "ധ", "𑀥", "དྷ", "дх"], ["න", "न", "n", "น", "ນ", "န", "ន", "ন", "ਨ", "ᨶ", "ન", "న", "ನ", "ന", "𑀦", "ན", "н"], ["ප", "प", "p", "ป", "ປ", "ပ", "ប", "প", "ਪ", "ᨸ", "પ", "ప", "ಪ", "പ", "𑀧", "པ", "п"], ["ඵ", "फ", "ph", "ผ", "ຜ", "ဖ", "ផ", "ফ", "ਫ", "ᨹ", "ફ", "ఫ", "ಫ", "ഫ", "𑀨", "ཕ", "пх"], ["බ", "ब", "b", "พ", "ພ", "ဗ", "ព", "ব", "ਬ", "ᨻ", "બ", "బ", "ಬ", "ബ", "𑀩", "བ", "б"], ["භ", "भ", "bh", "ภ", "ຠ", "ဘ", "ភ", "ভ", "ਭ", "ᨽ", "ભ", "భ", "ಭ", "ഭ", "𑀪", "བྷ", "бх"], ["ම", "म", "m", "ม", "ມ", "မ", "ម", "ম", "ਮ", "ᨾ", "મ", "మ", "ಮ", "മ", "𑀫", "མ", "м"], ["ය", "य", "y", "ย", "ຍ", "ယ", "យ", "য", "ਯ", "ᨿ", "ય", "య", "ಯ", "യ", "𑀬", "ཡ", "й"], ["ර", "र", "r", "ร", "ຣ", "ရ", "រ", "র", "ਰ", "ᩁ", "ર", "ర", "ರ", "ര", "𑀭", "ར", "р"], ["ල", "ल", "l", "ล", "ລ", "လ", "ល", "ল", "ਲ", "ᩃ", "લ", "ల", "ಲ", "ല", "𑀮", "ལ", "л"], ["ළ", "ळ", "ḷ", "ฬ", "ຬ", "ဠ", "ឡ", "ল়", "ਲ਼", "ᩊ", "ળ", "ళ", "ಳ", "ള", "𑀴", "ལ༹", "л̣"], ["ව", "व", "v", "ว", "ວ", "ဝ", "វ", "ৰ", "ਵ", "ᩅ", "વ", "వ", "ವ", "വ", "𑀯", "ཝ", "в"], ["ස", "स", "s", "ส", "ສ", "သ", "ស", "স", "ਸ", "ᩈ", "સ", "స", "ಸ", "സ", "𑀲", "ས", "с"], ["හ", "ह", "h", "ห", "ຫ", "ဟ", "ហ", "হ", "ਹ", "ᩉ", "હ", "హ", "ಹ", "ഹ", "𑀳", "ཧ", "х"], ["ශ", "श", "ś"], ["ෂ", "ष", "ş"]]
  , s = [["ා", "ा", "ā", "า", "າ", "ာ", "ា", "া", "ਾ", "ᩣ", "ા", "ా", "ಾ", "ാ", "𑀸", "ཱ", "а̄"], ["ි", "ि", "i", "ิ", "ິ", "ိ", "ិ", "ি", "ਿ", "ᩥ", "િ", "ి", "ಿ", "ി", "𑀺", "ི", "и"], ["ී", "ी", "ī", "ี", "ີ", "ီ", "ី", "ী", "ੀ", "ᩦ", "ી", "ీ", "ೀ", "ീ", "𑀻", "ཱི", "ӣ"], ["ු", "ु", "u", "ุ", "ຸ", "ု", "ុ", "ু", "ੁ", "ᩩ", "ુ", "ు", "ು", "ു", "𑀼", "ུ", "у"], ["ූ", "ू", "ū", "ู", "ູ", "ူ", "ូ", "ূ", "ੂ", "ᩪ", "ૂ", "ూ", "ೂ", "ൂ", "𑀽", "ཱུ", "ӯ"], ["ෙ", "े", "e", "เ", "ເ", "ေ", "េ", "ে", "ੇ", "ᩮ", "ે", "ే", "ೇ", "േ", "𑁂", "ེ", "е"], ["ො", "ो", "o", "โ", "ໂ", "ော", "ោ", "ো", "ੋ", "ᩮᩣ", "ો", "ో", "ೋ", "ോ", "𑁄", "ོ", "о"], ["ෛ", "ै", "ai"], ["ෞ", "ौ", "au"], ["ෘ", "ृ", "ṛ"], ["ෲ", "ॄ", "ṝ"], ["ෟ", "ॢ", "l̥"], ["ෳ", "ॣ", "ḹ"]];
function i(t, e, a="") {
    return "cen" == a ? t = t.replace(/॥/g, "") : a.startsWith("ga") && (t = (t = t.replace(/।/g, ";")).replace(/॥/g, ".")),
    t = (t = (t = (t = t.replace(/॰…/g, "…")).replace(/॰/g, "·")).replace(/[।॥]/g, ".")).replace(/\s([\s,!;\?\.])/g, "$1")
}
function c(e, a, r="") {
    if (a == t.THAI)
        return e.replace(/([ก-ฮ])([เโ])/g, "$2$1");
    if (a == t.LAOS)
        return e.replace(/([ກ-ຮ])([ເໂ])/g, "$2$1");
    throw new Error("Unsupported script ".concat(a, " for swap_e_o method."))
}
function l(e, a) {
    if (a == t.THAI)
        return e.replace(/([เโ])([ก-ฮ])/g, "$2$1");
    if (a == t.LAOS)
        return e.replace(/([ເໂ])([ກ-ຮ])/g, "$2$1");
    throw new Error("Unsupported script ".concat(a, " for un_swap_e_o method."))
}
function g(t) {
    return t.replace(/\u200C|\u200D/g, "")
}
const p = []
  , u = {
    [t.SI]: [function(t, e, a="") {
        return t.replace(/\u0DCA([\u0DBA\u0DBB])/g, "්‍$1")
    }
    , i],
    [t.RO]: [i, function(t, e, a="") {
        return (t = (t = t.replace(/^((?:<w>)?\S)/g, (t, e) => e.toUpperCase())).replace(/([\.\?]\s(?:<w>)?)(\S)/g, (t, e, a) => "".concat(e).concat(a.toUpperCase()))).replace(/([\u201C‘](?:<w>)?)(\S)/g, (t, e, a) => "".concat(e).concat(a.toUpperCase()))
    }
    ],
    [t.THAI]: [c, function(t, e) {
        return (t = (t = t.replace(/\u0E34\u0E4D/g, "ึ")).replace(/ญ/g, "")).replace(/ฐ/g, "")
    }
    , i],
    [t.LAOS]: [c, i],
    [t.MY]: [function(t, e, a="") {
        return (t = (t = (t = (t = (t = (t = (t = (t = (t = (t = (t = t.replace(/[,;]/g, "၊")).replace(/[\u2026\u0964\u0965]+/g, "။")).replace(/ဉ\u1039ဉ/g, "ည")).replace(/သ\u1039သ/g, "ဿ")).replace(/င္([က-ဠ])/g, "င်္$1")).replace(/္ယ/g, "ျ")).replace(/္ရ/g, "ြ")).replace(/္ဝ/g, "ွ")).replace(/္ဟ/g, "ှ")).replace(/([ခဂငဒပဝ]ေ?)\u102c/g, "$1ါ")).replace(/(က္ခ|န္ဒ|ပ္ပ|မ္ပ)(ေ?)\u102b/g, "$1$2ာ")).replace(/(ဒ္ဓ|ဒွ)(ေ?)\u102c/g, "$1$2ါ")
    }
    , i],
    [t.KM]: [i],
    [t.THAM]: [function(t) {
        return (t = (t = (t = t.replace(/\u1A60\u1A41/g, "ᩕ")).replace(/\u1A48\u1A60\u1A48/g, "ᩔ")).replace(/।/g, "᪨")).replace(/॥/g, "᪩")
    }
    ],
    [t.GUJA]: [i],
    [t.TELU]: [i],
    [t.MALA]: [i],
    [t.BRAH]: [function(t) {
        return (t = (t = t.replace(/।/g, "𑁇")).replace(/॥/g, "𑁈")).replace(/–/g, "𑁋")
    }
    , i],
    [t.TIBT]: [function(t) {
        t = (t = t.replace(/।/g, "།")).replace(/॥/g, "༎");
        for (let e = 0; e <= 39; e++)
            t = t.replace(new RegExp(String.fromCharCode(3972, 3904 + e),"g"), String.fromCharCode(3984 + e));
        return (t = (t = (t = (t = t.replace(/\u0F61\u0FB1/g, "ཡྻ")).replace(/\u0F5D\u0FAD/g, "ཝྺ")).replace(/\u0F5B\u0FAC/g, "ཛ྄ཛྷ")).replace(/\u0F61\u0FB7/g, "ཡ྄ཧ")).replace(/\u0F5D\u0FB7/g, "ཝ྄ཧ")
    }
    ],
    [t.CYRL]: [i],
    [t.ASSE]: [function(t) {
        return t = (t = (t = t.replace(/ৰ/g, "ৱ")).replace(/র/g, "ৰ")).replace(/ল়/g, "ড়")
    }
    ]
}
  , h = []
  , f = {
    [t.SI]: [g, function(t) {
        return (t = t.replace(/ඒ/g, "එ").replace(/ඕ/g, "ඔ")).replace(/ේ/g, "ෙ").replace(/ෝ/g, "ො")
    }
    ],
    [t.HI]: [g],
    [t.RO]: [t => t.toLowerCase()],
    [t.THAI]: [function(t, e) {
        return (t = (t = (t = t.replace(/ฎ/g, "ฏ")).replace(/\u0E36/g, "ิํ")).replace(/\uF70F/g, "ญ")).replace(/\uF700/g, "ฐ")
    }
    , l],
    [t.LAOS]: [l],
    [t.KM]: [function(t, e) {
        return (t = t.replace(/\u17B9/g, "ិំ")).replace(/\u17D1/g, "្")
    }
    ],
    [t.MY]: [function(t) {
        return (t = (t = (t = (t = (t = (t = (t = (t = (t = (t = t.replace(/\u102B/g, "ာ")).replace(/ှ/g, "္ဟ")).replace(/ွ/g, "္ဝ")).replace(/ြ/g, "္ရ")).replace(/ျ/g, "္ယ")).replace(/\u103A/g, "")).replace(/ဿ/g, "သ္သ")).replace(/ည/g, "ဉ္ဉ")).replace(/သံဃ/g, "သင္ဃ")).replace(/၊/g, ",")).replace(/။/g, ".")
    }
    ],
    [t.TIBT]: [function(t) {
        return t
    }
    ]
};
function d(t, e, a=!0) {
    let r = o.concat(n, a ? s : [])
      , i = [[], [], []];
    return r.forEach(a => {
        a[t] && i[a[t].length - 1].push([a[t], a[e]])
    }
    ),
    i.filter(t => t.length).map(t => [t[0][0].length, new Map(t)]).reverse()
}
function m(t, e) {
    let a = new Array
      , r = 0;
    for (; r < t.length; ) {
        let n = !1;
        for (let[o,s] of e) {
            const e = t.substr(r, o);
            if (s.has(e)) {
                a.push(s.get(e)),
                n = !0,
                r += o;
                break
            }
        }
        n || (a.push(t.charAt(r)),
        r++)
    }
    return a.join("")
}
function T(e, a) {
    const r = a == t.CYRL ? "а" : "a";
    return (e = (e = e.replace(new RegExp("([ක-ෆ])([^ා-ෟ්".concat(r, "])"),"g"), "$1".concat(r, "$2"))).replace(new RegExp("([ක-ෆ])([^ා-ෟ්".concat(r, "])"),"g"), "$1".concat(r, "$2"))).replace(/([ක-ෆ])$/g, "$1".concat(r))
}
const S = {
    "අ": "",
    "ආ": "ා",
    "ඉ": "ි",
    "ඊ": "ී",
    "උ": "ු",
    "ඌ": "ූ",
    "එ": "ෙ",
    "ඔ": "ො"
};
function w(t, e) {
    return t = (t = (t = (t = t.replace(/([ක-ෆ])([^අආඉඊඋඌඑඔ\u0DCA])/g, "$1්$2")).replace(/([ක-ෆ])([^අආඉඊඋඌඑඔ\u0DCA])/g, "$1්$2")).replace(/([ක-ෆ])$/g, "$1්")).replace(/([ක-ෆ])([අආඉඊඋඌඑඔ])/g, (t, e, a) => e + S[a])
}
const b = [E]
  , C = {
    [t.SI]: [],
    [t.RO]: [T, E],
    [t.CYRL]: [T, E]
}
  , A = [function(e, a) {
    const n = d(r[a], r[t.SI]);
    return m(e, n)
}
]
  , y = {
    [t.SI]: [],
    [t.RO]: [k, t => t.replace(/ṁ/g, "ං"), w],
    [t.CYRL]: [k, w]
};
function E(e, a) {
    return m(e, d(r[t.SI], r[a]))
}
function k(e, a) {
    return m(e, d(r[a], r[t.SI], !1))
}
class v {
    static basicConvert(t, e) {
        return (C[e] || b).forEach(a => t = a(t, e)),
        t
    }
    static basicConvertFrom(t, e) {
        return (y[e] || A).forEach(a => t = a(t, e)),
        t
    }
    static beautify(t, e, a="") {
        return (u[e] || p).forEach(r => t = r(t, e, a)),
        t
    }
    static convert(t, e) {
        return t = this.basicConvert(t, e),
        this.beautify(t, e)
    }
    static convertFrom(t, e) {
        return (f[e] || h).forEach(a => t = a(t, e)),
        this.basicConvertFrom(t, e)
    }
    static convertFromMixed(t) {
        t = g(t) + " ";
        let e = -1
          , r = ""
          , n = "";
        for (let o = 0; o < t.length; o++) {
            const s = a(t.charCodeAt(o));
            s != e || o == t.length - 1 ? (n += this.convertFrom(r, e),
            e = s,
            r = t.charAt(o)) : r += t.charAt(o)
        }
        return n
    }
}
const I = Object.freeze({
    SI: "si",
    EN: "en",
    CHINESE: "ch",
    HI: "hi",
    INDO: "in",
    BUR: "my",
    THAI: "th",
    KM: "kh",
    ES: "es",
    PT: "pt"
})
  , L = Object.freeze({
    TITLE: "title",
    FTS: "fts",
    DICT: "dict"
})
  , O = Object.freeze({
    [L.TITLE]: {
        pane: "title-search",
        placeholder: "Search Sutta Titles",
        next: L.FTS,
        iconClass: "far fa-heading fa-fw"
    },
    [L.FTS]: {
        pane: "fts",
        placeholder: "Full Text Search",
        next: L.DICT,
        iconClass: "far fa-file-alt fa-fw"
    },
    [L.DICT]: {
        pane: "dict",
        placeholder: "Dictionary Search",
        next: L.TITLE,
        iconClass: "far fa-books fa-fw"
    }
})
  , M = new Map([[I.EN, ["English", "English", [], {
    f: "uk_flag.png",
    t: !0
}]], [I.BUR, ["Myanmar", "မြန်မာ", [], {
    f: "my_flag.png",
    t: !0
}]], [I.SI, ["Sinhala", "සිංහල", [], {
    f: "lk_flag.png",
    t: !0
}]], [I.THAI, ["Thai", "ไทย", [], {
    f: "th_flag.png",
    t: !0
}]], [I.KM, ["Khmer", "ខ្មែរ", [], {
    f: "kh_flag.png",
    t: !0
}]], [I.HI, ["Hindi", "हिन्दी", [], {
    f: "in_flag.png",
    t: !0
}]], [I.CHINESE, ["Chinese", "中文", [], {
    f: "china_flag.png",
    t: !0
}]], [I.INDO, ["Indonesian", "Bahasa Indonesia", [], {
    f: "indonesia_flag.png"
}]], [I.ES, ["Spanish", "Español", [], {
    f: "es_flag.png"
}]], [I.PT, ["Portuguese", "Português", [], {
    f: "pt_flag.png"
}]]])
  , x = new Map([["top", []], ["bottom", []]])
  , F = new Map([["none", ["Do Not Show", ""]], ["click", ["Show On Click", '<n><i class="far fa-asterisk"></i></n>']], ["inline", ["Show Inline", "<n>[…]</n>"]]])
  , N = new Map([["none", ["Do Not Show", ""]], ["click", ["Show On Click", '<pd class="T">¶</pd>']], ["short", ["Short Name", '<pd class="T">[T 1.34]</pd>']], ["full", ["Full Name", '<pd class="T">[Thai 3.41]</pd>']]])
  , H = new Map([["12", ["Smallest", '<i style="font-size: 12px">Aa</i>']], ["14", ["Smaller", '<i style="font-size: 14px">Aa</i>']], ["16", ["Medium", '<i style="font-size: 16px">Aa</i>']], ["19", ["Larger", '<i style="font-size: 18px">Aa</i>']], ["22", ["Largest", '<i style="font-size: 20px">Aa</i>']], ["26", ["XL", '<i style="font-size: 22px">Aa</i>']], ["32", ["XXL", '<i style="font-size: 24px">Aa</i>']]])
  , R = new Map([["light", ["Light", '<i class="fal fa-lightbulb-on"/>']], ["dark", ["Dark", '<i class="fal fa-lightbulb-slash"/>']]])
  , D = new Map([["disabled", ["Single", '<i class="far fa-folder"/>']], ["tabbed", ["Tab View", '<i class="far fa-folders"/>']], ["columns", ["Columns", '<i class="far fa-columns"/>']]])
  , B = {
    searchType: L.FTS,
    footnoteFormat: "click",
    pageTagFormat: "click",
    textSize: "16",
    colorTheme: "light",
    paliScript: t.RO,
    uiLanguage: I.EN,
    tabViewFormat: "disabled",
    dictList: ["en-buddhadatta"],
    analysisStyle: "bottom"
};
const P = new Map([["LK", t.SI], ["IN", t.HI], ["TH", t.THAI], ["LA", t.LAOS], ["MM", t.MY], ["KH", t.KM], ["BD", t.BENG], ["RU", t.CYRL]])
  , U = new Map([["LK", I.SI], ["TH", I.THAI], ["MM", I.BUR]])
  , _ = new Map([["LK", I.SI], ["TH", I.THAI], ["MM", I.BUR], ["IN", I.HI], ["BD", I.HI], ["KH", I.KM]])
  , X = {
    "copy-link": "Link has been copied to the clipboard. You can now paste it.",
    "enter-more-characters": "Please enter minimun XXX characters to start the searching.",
    "fts-search-term-one-char": "Each of the search terms must have at least one character.",
    "fts-too-many-results-found": "XXX results found. First YYY results shown.",
    "fts-range-word-distance": "Allowed Range for word distance 1 - 99.",
    "too-many-results-found": "Too many results found. First XXX of results shown.",
    "number-of-results-found": "XXX results found for your search term.",
    "no-results-found": "Search term XXX did not return any results.",
    "number-of-bookmarks": "There are XXX bookmarks matching your filter.",
    "no-bookmarks": "You have no bookmarks saved. Click the star icon to save to bookmarks.",
    "bookmark-added": "Bookmark added",
    "bookmark-deleted": "Bookmark deleted"
};
let Y = new Map;
class G {
    static async extractLanguageStrings(t) {
        const e = await G.loadTranslation(t);
        $("i.UT").each( (t, a) => {
            const r = $(a).attr("lang") == I.EN ? $(a).text().trim() : $(a).attr("en-text");
            e.has(r) || e.set(r, "")
        }
        ),
        Object.entries(X).forEach( ([t,a]) => {
            e.has(a) || e.set(a, "")
        }
        );
        const a = [];
        e.forEach( (t, e) => a.push(e, t)),
        console.log("Copy the lines below to a new text file for language ".concat(t)),
        console.log(a.join("\r\n"))
    }
    static async loadTranslation(t) {
        const e = [];
        try {
            const a = await $.get("./translations/".concat(t, ".txt"));
            if ("string" == typeof a && a.trim().startsWith("<"))
                return console.warn("Translation file for ".concat(t, " returned HTML (likely 404), ignoring.")),
                new Map;
            const r = a.split(/\r?\n/);
            let n = 0;
            for (; n < r.length; ) {
                let t = r[n].trim();
                if (n++,
                t) {
                    let a = n < r.length ? r[n].trim() : "";
                    e.push([t, a]),
                    n++
                }
            }
        } catch (a) {
            console.log(a)
        }
        return new Map(e)
    }
    static async changeTranslation(t) {
        if (console.log("changing UI language to ".concat(t)),
        $("#help-area").empty().attr("lang", t),
        t == I.EN)
            return Y.clear(),
            void $("i.UT").each( (t, e) => $(e).text($(e).attr("en-text") || $(e).text().trim())).attr("lang", t);
        Y = await G.loadTranslation(t),
        $("i.UT").each( (e, a) => {
            const r = $(a).attr("en-text") || $(a).text().trim();
            r || console.error("UT found with empty en-text ".concat($(a))),
            Y.get(r) ? $(a).attr("en-text", r).attr("lang", t).text(Y.get(r)) : $(a).attr("lang", I.EN)
        }
        )
    }
}
function K(t, e="", a="") {
    t = X[t] || t;
    const r = J.get("uiLanguage") != I.EN ? Y.get(t) : ""
      , n = (r || t).replace("XXX", e).replace("YYY", a);
    return $("<i/>").addClass("UT").attr("en-text", t).attr("lang", r ? J.get("uiLanguage") : I.EN).text(n)
}
function j(t) {
    return $("<i/>").addClass("PT").attr("si-text", t).attr("script", J.get("paliScript")).text(v.convert(t, J.get("paliScript")))
}
function z(t) {
    $("i.PT", t).each( (t, e) => {
        let a = $(e).attr("si-text");
        a = v.convert(a, J.get("paliScript")),
        $(e).text(a).attr("script", J.get("paliScript"))
    }
    )
}
const J = new class {
    constructor() {
        this.settings = {},
        this.loadFromStorage(),
        this.searchTypeProp = O,
        this.paliScriptList = e,
        this.uiLanguageList = M,
        this.analysisStyleList = x,
        this.footnoteFormatList = F,
        this.pageTagFormatList = N,
        this.textSizeList = H,
        this.colorThemeList = R,
        this.tabViewList = D
    }
    set(t, e) {
        return this.settings[t] = e,
        localStorage.setItem("settings", JSON.stringify(this.settings)),
        e
    }
    get(t) {
        return this.settings[t]
    }
    async loadFromStorage() {
        const t = localStorage.getItem("settings");
        this.settings = t ? JSON.parse(t) : {},
        this.settings.paliScript ? this.localeSource = "storage" : this.localeSource = "gps",
        this.loadDefaults(),
        console.log("Settings loaded from storage ".concat(JSON.stringify(this.settings)))
    }
    loadDefaults() {
        Object.keys(B).forEach(t => {
            this.settings[t] || (this.settings[t] = B[t])
        }
        )
    }
    async setGPSCountryInfo() {
        const e = await $.getJSON("https://ipinfo.io?token=2632ab35d5f487");
        console.log("Got location info from GPS ".concat(JSON.stringify(e)));
        const a = e.country;
        return console.log("Setting the pali script and ui language based on the country code ".concat(a)),
        [P.get(a) || t.RO, U.get(a) || I.EN, _.get(a) || ""]
    }
}
;
class V {
    constructor(t, e, a) {
        this.root = t,
        this.changeCallback = e,
        this.flagFolder = a
    }
    render(t, e) {
        this.renderOptions(t),
        this.updateOptionActive(this.getOptionForValue(e)),
        this.registerEvents()
    }
    registerEvents() {
        this.root.on("click", ".option", t => {
            const e = $(t.currentTarget);
            this.updateOptionActive(e),
            this.changeCallback(e.attr("value"))
        }
        ).on("click", ".group", t => {
            const e = $(t.currentTarget).toggleClass("open");
            this.root.find(".option[group=".concat(e.attr("group"), "]")).toggleClass("open")
        }
        ).on("mouseenter", ".group", t => {
            this.root.find(".option[group=".concat($(t.currentTarget).attr("group"), "]")).css("background-color", "var(--hover-bcolor)")
        }
        ).on("mouseleave", ".group", t => {
            this.root.find(".option[group=".concat($(t.currentTarget).attr("group"), "]")).css("background-color", "")
        }
        )
    }
    getOptionForValue(t) {
        return this.root.find('[value="'.concat(t, '"]'))
    }
    updateOptionActive(t) {
        this.root.find(".option,.group").removeClass("active open");
        const e = t.addClass("active").attr("group");
        e && this.root.find(".group[group=".concat(e, "]")).addClass("active")
    }
    createGroupIfNotExist(t) {
        let e = this.root.children('.group[group="'.concat(t, '"]'));
        e.length || (e = W.createLanguageSelectOption(t, ["", t, [], {}]),
        e.addClass("group").removeClass("option").attr("group", t).appendTo(this.root))
    }
    renderOptions(t) {
        t.forEach( (t, e) => {
            t[3].g && this.createGroupIfNotExist(t[3].g),
            W.createLanguageSelectOption(e, t, this.flagFolder).appendTo(this.root)
        }
        )
    }
}
class q extends V {
    constructor(t, e, a) {
        super(t, e),
        this.langList = a
    }
    getOptionForValue(t) {
        return this.root.children(t.map(t => "[value=".concat(t, "]")).join(",") || "none")
    }
    updateOptionActive(t) {
        t.get().forEach(t => {
            const e = $(t).toggleClass("active").attr("group");
            e && this.root.find(".group[group=".concat(e, "]")).toggleClass("active", this.root.find(".option.active[group=".concat(e, "]")).length > 0)
        }
        )
    }
    createGroupIfNotExist(t, e) {
        this.root.children('.group[group="'.concat(e[0], '"]')).length || this.createDictionarySelectOption("", [t[0], e[1], {
            g: !0
        }], e).addClass("group").appendTo(this.root)
    }
    renderOptions(t) {
        t.forEach( (t, e) => {
            const a = this.langList.get(t[0]);
            t[2].g && this.createGroupIfNotExist(t, a),
            this.createDictionarySelectOption(e, t, a).appendTo(this.root).addClass("check option")
        }
        )
    }
    createDictionarySelectOption(t, e, a) {
        const r = $("<span/>").addClass("UT name").text(e[1]).attr("lang", e[0])
          , n = a[3].f ? $("<img/>").attr("src", "./images/".concat(a[3].f)) : ""
          , o = $("<div/>").append(r, n).attr("value", t);
        return e[2].g && o.attr("group", a[0]),
        o
    }
}
class W {
    static copyText(t) {
        const e = document.createElement("textarea");
        e.value = t,
        document.body.appendChild(e),
        e.select(),
        document.execCommand("copy"),
        document.body.removeChild(e)
    }
    static showToast(t) {
        var e = $("#toast").html(t).fadeIn(300);
        setTimeout(function() {
            e.fadeOut()
        }, 2e3)
    }
    static getParameterByName(t, e) {
        t = t.replace(/[\[]/, "\\[").replace(/[\]]/, "\\]");
        var a = new RegExp("[\\?&]" + t + "=([^&#]*)").exec(location.search);
        return null === a ? e : decodeURIComponent(a[1].replace(/\+/g, " "))
    }
    static capitalizeFirstLetter(t) {
        return t.charAt(0).toUpperCase() + t.slice(1)
    }
    static createLanguageSelectOption(t, e, a="./images/") {
        const r = $("<span/>").addClass("UT name").text(e[1]).attr("lang", t)
          , n = e[3].f ? $("<img/>").attr("src", "".concat(a).concat(e[3].f)) : ""
          , o = $("<div/>").addClass("option").append(r, n).attr("value", t);
        return e[3].c && o.addClass(e[3].c),
        e[3].g && o.attr("group", e[3].g),
        o
    }
    static showDialog(t, e="", a="") {
        const r = $("#" + t);
        return dialogPolyfill.registerDialog(r[0]),
        e && r.empty().append(e),
        a && (a.addClass("highlighted"),
        r.on("close", t => a.removeClass("highlighted"))),
        r[0].showModal(),
        r
    }
    static toggleFullScreen(t) {
        var e = window.document
          , a = e.documentElement
          , r = a.requestFullscreen || a.mozRequestFullScreen || a.webkitRequestFullScreen || a.msRequestFullscreen
          , n = e.exitFullscreen || e.mozCancelFullScreen || e.webkitExitFullscreen || e.msExitFullscreen;
        !t || e.fullscreenElement || e.mozFullScreenElement || e.webkitFullscreenElement || e.msFullscreenElement ? t || n.call(e) : r.call(a)
    }
}
class Q {
    constructor(t, e, a={}) {
        this.root = t,
        this.hlElem = e,
        this.customCss = a,
        this.isOpen = !1
    }
    show(t, e=$("body")) {
        this.root.css("position", "relative"),
        this.dlgDiv = $("<div/>").addClass("jdialog").append(t).appendTo(this.root).css("width", Math.min(e.width(), t.outerWidth())).css(this.customCss).click(t => t.stopPropagation());
        if (this.dlgDiv.offset().left + this.dlgDiv.width() > e.offset().left + e.width()) {
            const t = e.offset().left + e.width() - (this.root.offset().left + this.root.width());
            this.dlgDiv.css("left", "auto").css("right", -t)
        }
        return this.hlElem && this.hlElem.addClass("highlighted"),
        this.isOpen = !0,
        this
    }
    close() {
        this.dlgDiv && this.dlgDiv.remove(),
        this.hlElem && this.hlElem.removeClass("highlighted"),
        this.isOpen = !1
    }
}
const Z = new Map;
class tt {
    static create(t, e, a, r, n) {
        tt.destroy(t);
        const o = new Q(a,a,n)
          , s = setTimeout( () => o.show(r()), e);
        Z.set(t, {
            jdlg: o,
            timer: s
        })
    }
    static destroy(t) {
        if (Z.has(t)) {
            const e = Z.get(t);
            clearTimeout(e.timer),
            e.jdlg && e.jdlg.close()
        }
    }
}
const et = new Map([["text", ["#text-view-area", "#text-view-button"]], ["settings", ["#settings-area", "#settings-button"]], ["title-search", ["#title-search-area", "#search-type-button"]], ["fts", ["#fts-area", "#search-type-button"]], ["dict", ["#dict-area", "#search-type-button"]], ["bookmarks", ["#bookmarks-area", ""]], ["help", ["#help-area", ""]]]);
const at = new class {
    constructor() {
        this.curPane = this.prevPane = "",
        this.registerEvents(),
        this.showPane("settings"),
        et.forEach(t => $(t[1]).addClass("top-pane-status"))
    }
    showPane(t) {
        "back" == t && (t = this.prevPane),
        $("div.top-pane").hide(),
        $(".top-pane-status").removeClass("selected");
        const e = et.get(t);
        $(e[0]).show(),
        e[1] && $(e[1]).addClass("selected"),
        this.prevPane = this.curPane,
        this.curPane = t,
        this.hideOverlappingContainers()
    }
    getPaneRoot(t) {
        return et.get(t)[0]
    }
    registerEvents() {
        $("#settings-button").click(t => this.showPane("settings")),
        $("#text-view-button").click(t => this.showPane("text")),
        $("#menu-toggle").mousedown(function(t) {
            $("#menu-list").animate({
                height: "toggle"
            }, 200),
            t.stopPropagation()
        }),
        $("#tree-toggle").mousedown(function(t) {
            $(".pitaka-tree-container").animate({
                width: "toggle"
            }, 250),
            $(".pitaka-tree-container").toggleClass("user-opened"),
            t.stopPropagation()
        }),
        $("#menu-list, .pitaka-tree-container").mousedown(function(t) {
            t.stopPropagation()
        }),
        $("body").mousedown(t => this.hideOverlappingContainers()),
        $("dialog").click(t => {
            $(t.target).is("dialog") && t.target.close("cancelled")
        }
        ),
        $(".help-button").click(t => this.loadHelp(t)),
        $("#help-menu-item,#about-menu-item,#offline-software-menu-item").click(t => {
            this.loadHelp(t),
            this.hideOverlappingContainers()
        }
        )
    }
    hideOverlappingContainers() {
        $("#menu-list").animate({
            height: "hide"
        }, 250),
        "absolute" == $(".pitaka-tree-container").css("position") && $(".pitaka-tree-container").animate({
            width: "hide"
        }, 250)
    }
    async loadHelp(t=null) {
        const e = $("#help-area");
        if (!e.children().length) {
            const t = await $.get("./help-".concat(e.attr("lang"), ".html"));
            e.html(t),
            $("i", e).each( (t, e) => $(e).addClass("fa-fw"))
        }
        if (this.showPane("help"),
        t) {
            const a = $(t.currentTarget).attr("sec")
              , r = $("[sec=".concat(a, "]"), e);
            e.scrollTop(e.scrollTop() + r.position().top)
        }
    }
}
;
export {V as G, tt as J, I as L, j as P, t as S, v as T, K as U, z as a, J as b, W as c, L as d, G as e, q as f, a as g, e as p, at as v};
