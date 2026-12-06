// Generated from vietnamese/src with npm run build:vietnamese. Do not edit by hand.
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// vietnamese/src/index.js
var index_exports = {};
__export(index_exports, {
  ENGINE_VERSION: () => ENGINE_VERSION,
  PROFILES: () => PROFILES,
  analyzePali: () => analyzePali,
  convertPaliToVietnamese: () => convertPaliToVietnamese,
  normalizePali: () => normalizePali
});
module.exports = __toCommonJS(index_exports);

// vietnamese/src/pali.js
var VOWELS = /* @__PURE__ */ new Set(["a", "ā", "i", "ī", "u", "ū", "e", "o"]);
var LONG_VOWELS = /* @__PURE__ */ new Set(["ā", "ī", "ū"]);
var DIGRAPHS = /* @__PURE__ */ new Set(["kh", "gh", "ch", "jh", "ṭh", "ḍh", "th", "dh", "ph", "bh"]);
var CONSONANTS = /* @__PURE__ */ new Set([
  "k",
  "kh",
  "g",
  "gh",
  "ṅ",
  "c",
  "ch",
  "j",
  "jh",
  "ñ",
  "ṭ",
  "ṭh",
  "ḍ",
  "ḍh",
  "ṇ",
  "t",
  "th",
  "d",
  "dh",
  "n",
  "p",
  "ph",
  "b",
  "bh",
  "m",
  "y",
  "r",
  "l",
  "v",
  "s",
  "h",
  "ḷ",
  "ṃ"
]);
var HOMORGANIC_STOPS = /* @__PURE__ */ new Map([
  ["ṅ", /* @__PURE__ */ new Set(["k", "kh", "g", "gh"])],
  ["ñ", /* @__PURE__ */ new Set(["c", "ch", "j", "jh"])],
  ["ṇ", /* @__PURE__ */ new Set(["ṭ", "ṭh", "ḍ", "ḍh"])],
  ["n", /* @__PURE__ */ new Set(["t", "th", "d", "dh"])],
  ["m", /* @__PURE__ */ new Set(["p", "ph", "b", "bh"])]
]);
var GLIDES = /* @__PURE__ */ new Set(["y", "r", "v", "l"]);
var OBSTRUENTS = /* @__PURE__ */ new Set([
  "k",
  "kh",
  "g",
  "gh",
  "c",
  "ch",
  "j",
  "jh",
  "ṭ",
  "ṭh",
  "ḍ",
  "ḍh",
  "t",
  "th",
  "d",
  "dh",
  "p",
  "ph",
  "b",
  "bh",
  "s"
]);
var H_PARTNERS = /* @__PURE__ */ new Set(["ñ", "ṇ", "n", "m", "y", "l", "ḷ", "v"]);
var AFTER_H = /* @__PURE__ */ new Set(["m", "n", "ṇ", "v", "y"]);
var SANDHI_FINALS = /* @__PURE__ */ new Set(["m", "d", "n", "t", "r", "ñ"]);
var ELISION_MARKS = /* @__PURE__ */ new Set(["'", "’", "ʼ"]);
var HYPHENS = /* @__PURE__ */ new Set(["-", "‐"]);
var CLOSING_QUOTES = /* @__PURE__ */ new Set(["'", "’", '"', "”"]);
var INLINE_SPACE = /^[ \t\u00A0]$/u;
var NASAL_LETTERS = /* @__PURE__ */ new Set(["n", "ñ", "ṅ", "m"]);
var VOWEL_ALIASES = /* @__PURE__ */ new Map([
  ["â", "ā"],
  ["î", "ī"],
  ["û", "ū"],
  ["ê", "e"],
  ["ô", "o"],
  ["ō", "o"],
  ["ȏ", "o"],
  ["ē", "e"],
  ["Â", "Ā"],
  ["Î", "Ī"],
  ["Û", "Ū"],
  ["Ê", "E"],
  ["Ô", "O"],
  ["Ō", "O"],
  ["Ȏ", "O"],
  ["Ē", "E"]
]);
var VOWEL_ALIAS_PATTERN = /[âîûêôōȏēÂÎÛÊÔŌȎĒ]/gu;
var WORD_CHARACTER = /[\p{L}\p{M}]/u;
var LETTER = /\p{L}/u;
var MARK = /\p{M}/u;
var SEGMENTER = new Intl.Segmenter("und", { granularity: "grapheme" });
function normalizePali(raw) {
  if (typeof raw !== "string") throw new TypeError("Pāli input must be a string");
  const chunks = [];
  const spans = [];
  let rawOffset = 0;
  let normalizedOffset = 0;
  for (const { segment } of SEGMENTER.segment(raw)) {
    const normalized = segment.normalize("NFC").replace(/[ṁŋ]/g, "ṃ").replace(/[ṀŊ]/g, "Ṃ").replace(VOWEL_ALIAS_PATTERN, (letter) => VOWEL_ALIASES.get(letter)).normalize("NFC");
    const before = Array.from(segment);
    const after = Array.from(normalized);
    let prefix = 0;
    while (prefix < before.length && prefix < after.length && before[prefix] === after[prefix]) prefix++;
    let suffix = 0;
    while (suffix < before.length - prefix && suffix < after.length - prefix && before[before.length - suffix - 1] === after[after.length - suffix - 1]) suffix++;
    const append = (normalizedStart, normalizedEnd, rawStart, rawEnd) => {
      spans.push({
        normalizedStart: normalizedOffset + normalizedStart,
        normalizedEnd: normalizedOffset + normalizedEnd,
        rawStart: rawOffset + rawStart,
        rawEnd: rawOffset + rawEnd
      });
    };
    for (let i = 0; i < prefix; i++) append(i, i + 1, i, i + 1);
    if (prefix < after.length - suffix) {
      append(prefix, after.length - suffix, prefix, before.length - suffix);
    }
    for (let i = 0; i < suffix; i++) {
      const n = after.length - suffix + i;
      const r = before.length - suffix + i;
      append(n, n + 1, r, r + 1);
    }
    chunks.push(normalized);
    rawOffset += before.length;
    normalizedOffset += after.length;
  }
  return { raw, normalized: chunks.join(""), spans };
}
function rawIndex(normalization) {
  const starts = [];
  const ends = [];
  for (const span of normalization.spans) {
    for (let i = span.normalizedStart; i < span.normalizedEnd; i++) {
      starts[i] = span.rawStart;
      ends[i] = span.rawEnd;
    }
  }
  const rawLength = Array.from(normalization.raw).length;
  return (start, end) => ({
    rawStart: starts[start] ?? rawLength,
    rawEnd: end > start ? ends[end - 1] : starts[start] ?? rawLength
  });
}
function wordCharacterFlags(points, normalization) {
  const flags = points.map((point) => WORD_CHARACTER.test(point));
  let offset = 0;
  for (const { segment } of SEGMENTER.segment(normalization.normalized)) {
    const chars = Array.from(segment);
    if (!chars.some((char) => LETTER.test(char)) && chars.some((char) => !MARK.test(char))) {
      for (let i = 0; i < chars.length; i++) if (MARK.test(chars[i])) flags[offset + i] = false;
    }
    offset += chars.length;
  }
  const raw = Array.from(normalization.raw);
  for (const span of normalization.spans) {
    if (span.normalizedEnd - span.normalizedStart <= 1) continue;
    const first = flags[span.normalizedStart];
    if (flags.slice(span.normalizedStart, span.normalizedEnd).every((flag) => flag === first)) continue;
    const original = raw.slice(span.rawStart, span.rawEnd);
    const word = original.some((char) => LETTER.test(char)) || original.every((char) => MARK.test(char));
    flags.fill(word, span.normalizedStart, span.normalizedEnd);
  }
  for (let i = 0; i < points.length - 2; i++) {
    if (points[i] !== "[" || points[i + 1] !== "^") continue;
    let end = i + 2;
    while (end < points.length && end - i <= 24 && points[end] !== "]" && !/\s/u.test(points[end])) end++;
    if (points[end] === "]") flags.fill(false, i, end + 1);
  }
  const letterAt = (index) => flags[index] && LETTER.test(points[index] ?? "");
  for (let i = 1; i < points.length - 1; i++) {
    if (flags[i] || !letterAt(i - 1)) continue;
    const before = points[i - 1].toLowerCase();
    if (ELISION_MARKS.has(points[i]) && CONSONANTS.has(before) && before !== "ṃ") {
      let next = i + 1;
      while (next < points.length && INLINE_SPACE.test(points[next])) next++;
      if (letterAt(next)) {
        flags.fill(true, i, next);
        continue;
      }
    }
    if (HYPHENS.has(points[i]) && letterAt(i + 1)) {
      flags[i] = true;
      continue;
    }
    if (CLOSING_QUOTES.has(points[i]) && VOWELS.has(before) && letterAt(i + 1) && letterAt(i + 2) && NASAL_LETTERS.has(points[i + 1].toLowerCase()) && !VOWELS.has(points[i + 2].toLowerCase())) flags[i] = true;
  }
  return flags;
}
function issue(code, message, severity, sourceStart, sourceEnd, rawRange) {
  return { code, message, severity, sourceStart, sourceEnd, ...rawRange(sourceStart, sourceEnd) };
}
function readGraphemes(points, start, end, rawRange) {
  const graphemes = [];
  for (let i = start; i < end; ) {
    const pair = points.slice(i, Math.min(i + 2, end)).join("").toLowerCase();
    const width = DIGRAPHS.has(pair) ? 2 : 1;
    const text = points.slice(i, i + width).join("");
    const value = text.toLowerCase();
    const kind = VOWELS.has(value) ? "vowel" : CONSONANTS.has(value) ? "consonant" : ELISION_MARKS.has(value) || HYPHENS.has(value) || CLOSING_QUOTES.has(value) || INLINE_SPACE.test(value) ? "elision" : "unknown";
    graphemes.push({ text, value, kind, sourceStart: i, sourceEnd: i + width, ...rawRange(i, i + width) });
    i += width;
  }
  return graphemes;
}
function routineMedialPair(left, right) {
  return left === right || DIGRAPHS.has(right) && right.slice(0, -1) === left || HOMORGANIC_STOPS.get(left)?.has(right) || left === "ṃ" || left === "n" && HOMORGANIC_STOPS.get("ṅ").has(right) || GLIDES.has(right) && left !== "ṃ" || left === "s" || right === "h" && H_PARTNERS.has(left) || left === "h" && AFTER_H.has(right);
}
function routineOnset(onset) {
  const values = onset.map((grapheme) => grapheme.value);
  if (values.length === 2) {
    const [first, second] = values;
    return GLIDES.has(second) && first !== "ṃ" || first === "s" || second === "h" && H_PARTNERS.has(first);
  }
  return values.length === 3 && values[0] === "s" && OBSTRUENTS.has(values[1]) && GLIDES.has(values[2]);
}
function joinText(graphemes) {
  return graphemes.map((grapheme) => grapheme.text).join("");
}
function syllabify(graphemes, issues, rawRange) {
  const vowels = [];
  for (let i = 0; i < graphemes.length; i++) if (graphemes[i].kind === "vowel") vowels.push(i);
  const first = graphemes[0];
  const last = graphemes[graphemes.length - 1];
  const add = (code, message, severity, group) => {
    issues.push(issue(code, message, severity, group[0].sourceStart, group[group.length - 1].sourceEnd, rawRange));
  };
  if (vowels.length === 0) {
    issues.push(issue(
      "NO_VOWEL",
      "No written Pāli vowel; the sequence is preserved without an invented pronunciation.",
      "error",
      first.sourceStart,
      last.sourceEnd,
      rawRange
    ));
    return [];
  }
  let onset = graphemes.slice(0, vowels[0]);
  if (onset.some((g) => g.value === "ṃ")) {
    add("NIGGAHITA_ONSET", "Niggahīta occurs before the first vowel and cannot be treated as an ordinary onset.", "error", onset);
  }
  if (onset.length > 1 && !routineOnset(onset)) {
    add("COMPLEX_ONSET", "An unusual initial consonant cluster is preserved; its pronunciation needs profile review.", "warning", onset);
  }
  const syllables = [];
  for (let i = 0; i < vowels.length; i++) {
    const vowel = graphemes[vowels[i]];
    const nextVowel = vowels[i + 1];
    const between = graphemes.slice(vowels[i] + 1, nextVowel ?? graphemes.length);
    let coda = [];
    let nextOnset = [];
    if (nextVowel === void 0) {
      coda = between;
      if (coda.length > 1) {
        add("COMPLEX_FINAL_CLUSTER", "A final consonant cluster is preserved; check elision, source spelling, or missing vowels.", "warning", coda);
      } else if (coda.length === 1 && coda[0].value !== "ṃ") {
        const sandhi = SANDHI_FINALS.has(coda[0].value);
        add(
          "FINAL_CONSONANT",
          sandhi ? "A word-final sandhi consonant is preserved as written." : "A final consonant other than niggahīta is preserved; check source spelling or elision.",
          sandhi ? "info" : "warning",
          coda
        );
      }
    } else if (between.length === 1) {
      if (between[0].value === "ṃ") {
        coda = between;
        add("NIGGAHITA_BEFORE_VOWEL", "Niggahīta before a following vowel is retained as a coda; review this boundary.", "warning", between);
      } else {
        nextOnset = between;
      }
    } else if (between.length >= 2) {
      if (between[between.length - 1].value === "ṃ") {
        coda = between;
        add("NIGGAHITA_POSITION", "A consonant sequence ending in niggahīta before a vowel needs source review.", "error", between);
      } else {
        const values = between.map((grapheme) => grapheme.value);
        const afterNiggahita = values.length > 2 && values[0] === "ṃ";
        const keepPair = values.length === 3 && GLIDES.has(values[2]) && OBSTRUENTS.has(values[1]) || values.length === 2 && (values[0] === "v" || values[0] === "h" && GLIDES.has(values[1]));
        coda = afterNiggahita ? between.slice(0, 1) : between.slice(0, keepPair ? -2 : -1);
        nextOnset = afterNiggahita ? between.slice(1) : between.slice(keepPair ? -2 : -1);
        if (between.length > 2) {
          if (!(afterNiggahita ? routineOnset(nextOnset) : keepPair && routineMedialPair(values[0], values[1]))) {
            add("COMPLEX_CLUSTER", "A cluster of three or more consonant graphemes is provisionally split; review the boundary.", "warning", between);
          }
        } else if (!routineMedialPair(between[0].value, between[1].value)) {
          add("CLUSTER_REVIEW", "This consonant pair is provisionally split across syllables; review profile-specific pronunciation.", "warning", between);
        }
        if (coda.slice(1).some((g) => g.value === "ṃ")) {
          add("NIGGAHITA_POSITION", "Niggahīta follows another consonant inside a provisional coda; review the source.", "error", coda);
        }
      }
    }
    const members = [...onset, vowel, ...coda];
    const sourceStart = members[0].sourceStart;
    const sourceEnd = members[members.length - 1].sourceEnd;
    const contextual = vowel.value === "e" || vowel.value === "o";
    const writtenLength = LONG_VOWELS.has(vowel.value) ? "long" : "short";
    const resolvedVowelLength = contextual ? coda.length ? "short" : "long" : writtenLength;
    syllables.push({
      text: joinText(members),
      onset: joinText(onset),
      vowel: vowel.text,
      coda: joinText(coda),
      vowelLength: contextual ? "contextual" : writtenLength,
      resolvedVowelLength,
      vowelLengthBasis: contextual ? coda.length ? "closed-syllable-default" : "open-syllable-default" : "written-vowel",
      sourceStart,
      sourceEnd,
      ...rawRange(sourceStart, sourceEnd),
      onsetGraphemes: onset,
      vowelGrapheme: vowel,
      codaGraphemes: coda,
      graphemes: members
    });
    onset = nextOnset;
  }
  for (const syllable of syllables) {
    syllable.issues = issues.filter((item) => item.sourceStart < syllable.sourceEnd && item.sourceEnd > syllable.sourceStart);
  }
  return syllables;
}
function analyzePali(text, options = {}) {
  void options;
  const normalization = normalizePali(text);
  const points = Array.from(normalization.normalized);
  const wordFlags = wordCharacterFlags(points, normalization);
  const rawRange = rawIndex(normalization);
  const tokens = [];
  const issues = [];
  for (let start = 0; start < points.length; ) {
    const word = wordFlags[start];
    let end = start + 1;
    while (end < points.length && wordFlags[end] === word) end++;
    const token = {
      type: word ? "word" : "separator",
      text: points.slice(start, end).join(""),
      start,
      end,
      ...rawRange(start, end)
    };
    if (word) {
      token.graphemes = readGraphemes(points, start, end, rawRange);
      token.issues = [];
      for (const grapheme of token.graphemes) {
        if (grapheme.kind !== "unknown") continue;
        const isLetter = LETTER.test(grapheme.text);
        token.issues.push(issue(
          isLetter ? "UNSUPPORTED_LETTER" : "UNSUPPORTED_MARK",
          `Unsupported ${isLetter ? "letter" : "combining mark"} ${JSON.stringify(grapheme.text)}; the word is preserved.`,
          "error",
          grapheme.sourceStart,
          grapheme.sourceEnd,
          rawRange
        ));
      }
      const sounds = token.graphemes.filter((grapheme) => grapheme.kind !== "elision");
      token.syllables = token.issues.length ? [] : syllabify(sounds, token.issues, rawRange);
      issues.push(...token.issues);
    }
    tokens.push(token);
    start = end;
  }
  return { ...normalization, tokens, issues };
}

// vietnamese/src/profiles.js
var commonOnsets = {
  k: "c",
  kh: "kh",
  g: "g",
  gh: "g",
  "ṅ": "ng",
  c: "ch",
  ch: "ch",
  j: "gi",
  jh: "gi",
  "ñ": "nh",
  "ṭ": "t",
  "ṭh": "th",
  "ḍ": "đ",
  "ḍh": "đ",
  "ṇ": "n",
  t: "t",
  th: "th",
  d: "đ",
  dh: "đ",
  n: "n",
  p: "p",
  ph: "ph",
  b: "b",
  bh: "b",
  m: "m",
  y: "y",
  r: "r",
  l: "l",
  v: "v",
  s: "x",
  h: "h",
  "ḷ": "l"
};
function freezeProfile(profile) {
  Object.freeze(profile.onsets);
  Object.freeze(profile.vowels);
  Object.freeze(profile.legend);
  return Object.freeze(profile);
}
var PROFILES_MUTABLE = {
  "vi-study": freezeProfile({
    id: "vi-study",
    version: "0.3.0",
    label: "Vietnamese study aid",
    description: "Hybrid Vietnamese/Pāli spelling retaining ā, ī, ū; inspired by existing learner readings, with explicit corrections and loss reporting.",
    onsets: { ...commonOnsets },
    vowels: { a: "a", "ā": "ā", i: "i", "ī": "ī", u: "u", "ū": "ū", e: "ê", o: "ô" },
    shortOpenAccent: false,
    shortClosedA: "a",
    niggahita: "m",
    palatalNasalCoda: "n",
    lateralCoda: "l",
    legend: [
      "ā, ī, ū retain the original long-vowel marks. Read them longer than a, i, u.",
      "An acute accent on a stop-closed syllable is a reading cue, not a Pāli lexical tone.",
      "gh before i/ī/e keeps Pāli g distinct from the Vietnamese gi spelling used for j.",
      "Aspirated and retroflex distinctions remain in phoneme metadata; these spellings approximate them.",
      "Final ṃ uses m in this profile. Written m and ṃ remain distinct in the source and metadata.",
      "kv is spelled qu. An elision apostrophe (n’atthi) is read through and not shown."
    ]
  }),
  "vi-chant": freezeProfile({
    id: "vi-chant",
    version: "0.3.0",
    label: "Vietnamese chanting aid",
    description: "A consistent traditional-style approximation informed by Hộ Pháp and Vietnamese chanting examples; not a verbatim reproduction of one book.",
    onsets: { ...commonOnsets, gh: "gh", j: "ch", jh: "ch", dh: "th", "ḍh": "th", bh: "ph", y: "gi" },
    vowels: { a: "a", "ā": "a", i: "i", "ī": "i", u: "u", "ū": "u", e: "ê", o: "ô" },
    shortOpenAccent: true,
    shortClosedA: "ă",
    niggahita: "ng",
    palatalNasalCoda: "nh",
    lateralCoda: "n",
    legend: [
      "Open short a, i, u use á, í, ú; long ā, ī, ū use a, i, u. Duration is also retained in metadata.",
      "Short a in a closed syllable uses ă. An acute accent also marks a stop closure.",
      "Traditional bh→ph and dh→th are approximations; learn aspiration and voicing with audio or a teacher.",
      "Final ṃ uses ng (ăng, ing, ung). The spelling ing is an intentional nasal cue.",
      "c, ch, j and jh all use ch; a syllable-final ñ uses nh after a, i, e (anh, inh, ênh) and a final l uses n.",
      "Vietnamese accent marks are reading cues, not a prescription for chant melody."
    ]
  })
};
var latinOnsets = {
  k: "k",
  kh: "kʰ",
  g: "g",
  gh: "gʰ",
  "ṅ": "ng",
  c: "tch",
  ch: "tchʰ",
  j: "dj",
  jh: "djʰ",
  "ñ": "gn",
  "ṭ": "t",
  "ṭh": "tʰ",
  "ḍ": "d",
  "ḍh": "dʰ",
  "ṇ": "n",
  t: "t",
  th: "tʰ",
  d: "d",
  dh: "dʰ",
  n: "n",
  p: "p",
  ph: "pʰ",
  b: "b",
  bh: "bʰ",
  m: "m",
  y: "y",
  r: "r",
  l: "l",
  v: "v",
  s: "s",
  h: "h",
  "ḷ": "l"
};
Object.assign(PROFILES_MUTABLE, {
  fr: freezeProfile({
    id: "fr",
    version: "0.4.0",
    label: "French pronunciation aid",
    family: "latin",
    description: "A French respelling following the pronunciation notes of French-language chanting books: u → ou, e → é, c → tch, j → dj, ñ → gn, final ṃ → ng.",
    onsets: { ...latinOnsets },
    vowels: { a: "a", "ā": "â", i: "i", "ī": "î", u: "ou", "ū": "oû", e: "é", o: "ô" },
    niggahita: "ng",
    hardGBeforeFrontVowel: "gu",
    yCodaAfterA: "ï",
    yCoda: "y",
    legend: [
      "â, î, oû are long: hold them about twice as long as a, i, ou.",
      "ʰ marks an aspirated consonant: a clear breath after it. pʰ is never f, tʰ is never the English th, tchʰ is tch with a breath.",
      "h is always sounded. Double consonants are held: bud-dʰa, not bu-dʰa.",
      "tch as in tchèque, dj as in djinn, gn as in mignon. Final ng as in the word langue.",
      "Read each syllable as written; do not turn in, an, on into French nasal vowels."
    ]
  }),
  pt: freezeProfile({
    id: "pt",
    version: "0.4.0",
    label: "Portuguese pronunciation aid",
    family: "latin",
    description: "A Portuguese respelling following Portuguese-language pronunciation notes: c → tch, j → dj, ñ → nh, long vowels doubled, ê and ô kept closed.",
    onsets: { ...latinOnsets, "ñ": "nh" },
    vowels: { a: "a", "ā": "aa", i: "i", "ī": "ii", u: "u", "ū": "uu", e: "ê", o: "ô" },
    niggahita: "m",
    hardGBeforeFrontVowel: "gu",
    yCodaAfterA: "i",
    yCoda: "i",
    legend: [
      "aa, ii, uu are long: hold them about twice as long as a, i, u.",
      "ʰ marks an aspirated consonant: a clear breath after it. pʰ is never f, tchʰ is tch with a breath.",
      "h is always sounded, like a light breath. Double consonants are held: bud-dʰa, with no vowel added between them.",
      "tch as in tchau, dj as in Djalma, nh as in senha. ê and ô stay closed, also at the end of a word; no vowel is reduced or dropped.",
      "For Brazilian readers: keep t and d hard before i (ti, di, never tchi, dji), say r as in caro even at the start of a word, and l as l at the end of a syllable."
    ]
  })
});
var PALI_FEATURES = Object.freeze(Object.fromEntries([
  ["k", "velar", "stop", false, false],
  ["kh", "velar", "stop", false, true],
  ["g", "velar", "stop", true, false],
  ["gh", "velar", "stop", true, true],
  ["ṅ", "velar", "nasal", true, false],
  ["c", "palatal", "stop", false, false],
  ["ch", "palatal", "stop", false, true],
  ["j", "palatal", "stop", true, false],
  ["jh", "palatal", "stop", true, true],
  ["ñ", "palatal", "nasal", true, false],
  ["ṭ", "retroflex", "stop", false, false],
  ["ṭh", "retroflex", "stop", false, true],
  ["ḍ", "retroflex", "stop", true, false],
  ["ḍh", "retroflex", "stop", true, true],
  ["ṇ", "retroflex", "nasal", true, false],
  ["t", "dental", "stop", false, false],
  ["th", "dental", "stop", false, true],
  ["d", "dental", "stop", true, false],
  ["dh", "dental", "stop", true, true],
  ["n", "dental", "nasal", true, false],
  ["p", "labial", "stop", false, false],
  ["ph", "labial", "stop", false, true],
  ["b", "labial", "stop", true, false],
  ["bh", "labial", "stop", true, true],
  ["m", "labial", "nasal", true, false],
  ["y", "palatal", "approximant", true, false],
  ["r", "coronal", "rhotic", true, false],
  ["l", "dental", "lateral", true, false],
  ["v", "labial", "approximant", true, false],
  ["s", "dental", "sibilant", false, false],
  ["h", "glottal", "fricative", true, false],
  ["ḷ", "retroflex", "lateral", true, false],
  ["ṃ", "contextual", "niggahita", true, false]
].map(([pali, place, manner, voiced, aspirated]) => [pali, Object.freeze({ pali, place, manner, voiced, aspirated })])));
function addAcute(vowel) {
  return (vowel.normalize("NFD") + "́").normalize("NFC");
}
var PROFILES = Object.freeze(PROFILES_MUTABLE);

// vietnamese/src/index.js
var ENGINE_VERSION = "0.4.0";
var FRONT_VOWELS = /* @__PURE__ */ new Set(["i", "ī", "e"]);
var VELARS = /* @__PURE__ */ new Set(["k", "kh", "g", "gh"]);
var PALATALS = /* @__PURE__ */ new Set(["c", "ch", "j", "jh"]);
var DENTALS_RETROFLEXES = /* @__PURE__ */ new Set(["t", "th", "d", "dh", "ṭ", "ṭh", "ḍ", "ḍh"]);
var LABIALS = /* @__PURE__ */ new Set(["p", "ph", "b", "bh"]);
var PALATAL_RIME_VOWELS = /* @__PURE__ */ new Set(["a", "ā", "i", "ī", "e"]);
var GLIDE_MEDIAL = Object.freeze({ a: "o", "ā": "o", e: "u", i: "u", "ī": "u" });
var NASALS = /* @__PURE__ */ new Set(["ṅ", "ñ", "ṇ", "n", "m", "ṃ"]);
function codePointLength(text) {
  return Array.from(text).length;
}
function makeIssue(code, message, severity, span, extra = {}) {
  return {
    code,
    message,
    severity,
    sourceStart: span.sourceStart,
    sourceEnd: span.sourceEnd,
    rawStart: span.rawStart,
    rawEnd: span.rawEnd,
    ...extra
  };
}
function featuresFor(grapheme, role) {
  const feature = PALI_FEATURES[grapheme.value];
  return {
    ...feature ?? { pali: grapheme.value, manner: "vowel" },
    role,
    sourceStart: grapheme.sourceStart,
    sourceEnd: grapheme.sourceEnd
  };
}
function onsetReading(grapheme, vowel, adjacentToVowel, profile, issues, ruleIds) {
  const p = grapheme.value;
  let text = profile.onsets[p];
  if (text === void 0) {
    issues.push(makeIssue("UNMAPPED_ONSET", "This onset has no pronunciation rule.", "error", grapheme));
    return "";
  }
  if (PALI_FEATURES[p]?.aspirated) {
    issues.push(makeIssue(
      "ASPIRATION_APPROXIMATION",
      "Vietnamese spelling does not fully specify this aspirated Pāli consonant; use the pronunciation legend.",
      "info",
      grapheme,
      { phoneme: p }
    ));
  }
  if (PALI_FEATURES[p]?.place === "retroflex") {
    issues.push(makeIssue(
      "RETROFLEX_APPROXIMATION",
      "The reading aid uses an approximate Vietnamese consonant; retain the retroflex tongue position.",
      "info",
      grapheme,
      { phoneme: p }
    ));
  }
  if (p === "j" || p === "jh" || p === "y" || p === "v") {
    issues.push(makeIssue(
      "REGIONAL_READING_CUE",
      "This Vietnamese cue is convention- and accent-dependent; its Pāli sound is retained in phoneme metadata.",
      "info",
      grapheme,
      { phoneme: p }
    ));
  }
  if (adjacentToVowel && FRONT_VOWELS.has(vowel)) {
    if (p === "k") text = "k";
    if (p === "g" || p === "gh" && profile.id === "vi-study") text = "gh";
    if (p === "ṅ") text = "ngh";
    if (["k", "g", "gh", "ṅ"].includes(p)) ruleIds.push("onset.front-vowel-spelling");
  }
  ruleIds.push(`onset.${p}`);
  return text;
}
function palatalNasal(vowel, profile) {
  return profile.palatalNasalCoda === "nh" && PALATAL_RIME_VOWELS.has(vowel) ? "nh" : "n";
}
function assimilatedNiggahita(nextOnset, fallback, vowel, profile) {
  if (!nextOnset) return fallback;
  if (VELARS.has(nextOnset) || nextOnset === "ṅ") return "ng";
  if (PALATALS.has(nextOnset) || nextOnset === "ñ") return palatalNasal(vowel, profile);
  if (DENTALS_RETROFLEXES.has(nextOnset) || ["n", "ṇ"].includes(nextOnset)) return "n";
  if (LABIALS.has(nextOnset) || nextOnset === "m") return "m";
  return fallback;
}
function codaReading(grapheme, vowel, nextOnset, profile, options, issues, ruleIds) {
  const p = grapheme.value;
  if (p === "ṃ") {
    const fallback = options.niggahita === "profile" ? profile.niggahita : options.niggahita;
    const text = options.assimilateNiggahita ? assimilatedNiggahita(nextOnset, fallback, vowel, profile) : fallback;
    ruleIds.push(text === fallback ? `niggahita.${fallback}` : `niggahita.assimilated-${text}`);
    return { text, stop: false };
  }
  if (VELARS.has(p)) {
    ruleIds.push(FRONT_VOWELS.has(vowel) ? "coda.velar-front-ch" : "coda.velar-c");
    return { text: FRONT_VOWELS.has(vowel) ? "ch" : "c", stop: true };
  }
  if (PALATALS.has(p) || DENTALS_RETROFLEXES.has(p) || p === "s") {
    ruleIds.push(p === "s" ? "coda.s-approximation-t" : "coda.coronal-t");
    if (p === "s") issues.push(makeIssue(
      "S_CODA_APPROXIMATION",
      "A syllable-final s uses the traditional stop-like t reading cue; it is not an IPA transcription.",
      "info",
      grapheme
    ));
    return { text: "t", stop: true };
  }
  if (LABIALS.has(p)) {
    ruleIds.push("coda.labial-p");
    return { text: "p", stop: true };
  }
  if (NASALS.has(p)) {
    if (p === "n" && VELARS.has(nextOnset)) {
      ruleIds.push("coda.n-before-velar-ng");
      issues.push(makeIssue(
        "N_BEFORE_VELAR",
        "Written n before a velar stop is read as the velar nasal ng (the source probably stands for ṅ).",
        "info",
        grapheme,
        { phoneme: p }
      ));
      return { text: "ng", stop: false };
    }
    const text = p === "ṅ" ? "ng" : p === "m" ? "m" : p === "ñ" ? palatalNasal(vowel, profile) : "n";
    ruleIds.push(text === "nh" ? "coda.palatal-nasal-nh" : `coda.nasal-${p}`);
    if (p === "ñ" && text === "n" || p === "ṇ") issues.push(makeIssue(
      "NASAL_PLACE_APPROXIMATION",
      "This nasal uses n in the selected reading convention; the original place of articulation is retained in metadata.",
      "info",
      grapheme,
      { phoneme: p }
    ));
    return { text, stop: false };
  }
  if (p === "y") {
    ruleIds.push("coda.y-offglide");
    return { text: ["i", "ī"].includes(vowel) ? "y" : "i", stop: false };
  }
  if (p === "h" && nextOnset === "m") {
    ruleIds.push("coda.hm-read-mh");
    issues.push(makeIssue(
      "HM_READ_AS_MH",
      "Written hm is read mh, as in traditional recitation (brahma → bram-ha).",
      "info",
      grapheme,
      { phoneme: p }
    ));
    return { text: "m", stop: false };
  }
  if (p === "l" || p === "ḷ") {
    ruleIds.push(`coda.lateral-${profile.lateralCoda}`);
    issues.push(makeIssue(
      "LATERAL_CODA_APPROXIMATION",
      profile.lateralCoda === "n" ? "A syllable-final l uses the traditional n cue; keep the tongue in the l position." : "A syllable-final l is kept as written; Vietnamese spelling has no final l.",
      "info",
      grapheme,
      { phoneme: p }
    ));
    return { text: profile.lateralCoda, stop: false };
  }
  if (["r", "h", "v"].includes(p)) {
    issues.push(makeIssue(
      "NON_VIETNAMESE_CODA",
      "This coda has no ordinary Vietnamese spelling equivalent. It is retained rather than deleted or supplied with a vowel.",
      "warning",
      grapheme,
      { phoneme: p }
    ));
    ruleIds.push("coda.retained-for-review");
    return { text: p, stop: false };
  }
  issues.push(makeIssue("UNMAPPED_CODA", "This coda has no pronunciation rule.", "error", grapheme));
  return { text: "", stop: false };
}
var LATIN_STOP_CODAS = Object.freeze({
  k: "k",
  kh: "k",
  g: "g",
  gh: "g",
  c: "t",
  ch: "t",
  j: "d",
  jh: "d",
  "ṭ": "t",
  "ṭh": "t",
  "ḍ": "d",
  "ḍh": "d",
  t: "t",
  th: "t",
  d: "d",
  dh: "d",
  p: "p",
  ph: "p",
  b: "b",
  bh: "b"
});
function renderLatinSyllable(syllable, nextSyllable, profile, options, previousSyllable) {
  const issues = [];
  const ruleIds = [`latin.${profile.id}`];
  const vowel = syllable.vowelGrapheme.value;
  const nextOnset = nextSyllable?.onsetGraphemes[0]?.value;
  const onsetParts = syllable.onsetGraphemes.map((g, index, all) => {
    const p = g.value;
    if (PALI_FEATURES[p]?.place === "retroflex") {
      issues.push(makeIssue(
        "RETROFLEX_APPROXIMATION",
        "The reading aid uses the plain consonant; curl the tongue back for the retroflex sound.",
        "info",
        g,
        { phoneme: p }
      ));
    }
    if (p === "v" && options.labialV === "glide") return "w";
    if (p === "g" && index === all.length - 1 && FRONT_VOWELS.has(vowel)) return profile.hardGBeforeFrontVowel;
    return profile.onsets[p];
  });
  if (onsetParts.length === 1 && syllable.onsetGraphemes[0].value === "m" && previousSyllable?.codaGraphemes.at(-1)?.value === "h") onsetParts[0] = "h";
  let nucleus = profile.vowels[vowel];
  const coda = syllable.codaGraphemes.map((g) => {
    const p = g.value;
    if (p === "ṃ") {
      const fallback = options.niggahita === "profile" ? profile.niggahita : options.niggahita;
      if (!options.assimilateNiggahita || !nextOnset) return fallback;
      if (LABIALS.has(nextOnset) || nextOnset === "m") return "m";
      if (VELARS.has(nextOnset) || PALATALS.has(nextOnset) || DENTALS_RETROFLEXES.has(nextOnset) || ["ṅ", "ñ", "n", "ṇ"].includes(nextOnset)) return "n";
      return fallback;
    }
    if (LATIN_STOP_CODAS[p]) return LATIN_STOP_CODAS[p];
    if (p === "m") return "m";
    if (NASALS.has(p)) return "n";
    if (p === "y") return ["i", "ī"].includes(vowel) ? "y" : ["a", "ā"].includes(vowel) ? profile.yCodaAfterA : profile.yCoda;
    if (p === "h" && nextOnset === "m") {
      issues.push(makeIssue(
        "HM_READ_AS_MH",
        "Written hm is read mh, as in traditional recitation (brahma → bram-ha).",
        "info",
        g,
        { phoneme: p }
      ));
      return "m";
    }
    if (p === "l" || p === "ḷ") return "l";
    if (p === "s" || p === "r") return p;
    if (p === "h" || p === "v") {
      issues.push(makeIssue(
        "UNUSUAL_CODA",
        "This consonant closes a syllable, which is unusual in Pāli; it is kept as written.",
        "warning",
        g,
        { phoneme: p }
      ));
      return p;
    }
    issues.push(makeIssue("UNMAPPED_CODA", "This coda has no pronunciation rule.", "error", g));
    return "";
  });
  const text = (onsetParts.join("") + nucleus + coda.join("")).normalize("NFC");
  return { text, issues, ruleIds, features: {
    orthographicVowel: vowel,
    vowelLength: syllable.vowelLength,
    resolvedVowelLength: syllable.resolvedVowelLength,
    vowelLengthBasis: syllable.vowelLengthBasis,
    stopClosed: syllable.codaGraphemes.some((g) => Boolean(LATIN_STOP_CODAS[g.value])),
    phonemes: [
      ...syllable.onsetGraphemes.map((g) => featuresFor(g, "onset")),
      featuresFor(syllable.vowelGrapheme, "vowel"),
      ...syllable.codaGraphemes.map((g) => featuresFor(g, "coda"))
    ]
  } };
}
function renderSyllable(syllable, nextSyllable, profile, options, previousSyllable) {
  if (profile.family === "latin") return renderLatinSyllable(syllable, nextSyllable, profile, options, previousSyllable);
  const issues = [];
  const ruleIds = [];
  const vowel = syllable.vowelGrapheme.value;
  const nextOnset = nextSyllable?.onsetGraphemes[0]?.value;
  const onsetValues = syllable.onsetGraphemes.map((g) => g.value);
  const onsetParts = syllable.onsetGraphemes.map((g, index, all) => onsetReading(g, vowel, index === all.length - 1, profile, issues, ruleIds));
  const lastOnset = onsetValues.length - 1;
  if (onsetValues.length === 1 && onsetValues[0] === "m" && previousSyllable?.codaGraphemes.at(-1)?.value === "h") {
    onsetParts[0] = "h";
    ruleIds.push("onset.hm-read-mh");
  }
  let medial = "";
  if (options.labialV === "glide" && onsetValues[lastOnset] === "v" && GLIDE_MEDIAL[vowel]) {
    medial = GLIDE_MEDIAL[vowel];
    if (lastOnset > 0) onsetParts[lastOnset] = "";
    ruleIds.push("onset.v-glide");
  }
  if (lastOnset > 0 && onsetValues[lastOnset] === "v" && onsetValues[lastOnset - 1] === "k") {
    onsetParts[lastOnset - 1] = "q";
    onsetParts[lastOnset] = "u";
    medial = "";
    ruleIds.push("onset.kv-qu");
  }
  let onset = onsetParts.join("") + medial;
  const coda = syllable.codaGraphemes.map((g) => codaReading(g, vowel, nextOnset, profile, options, issues, ruleIds));
  let nucleus = profile.vowels[vowel];
  if (vowel === "a" && coda.length) {
    nucleus = coda[0].text === "nh" ? "a" : profile.shortClosedA;
    ruleIds.push(`vowel.short-a-closed-${nucleus}`);
  }
  if (medial === "u" && (vowel === "i" || vowel === "ī") && coda[0]?.text !== "y") nucleus = nucleus.replace("i", "y").replace("ī", "ȳ");
  if (profile.id === "vi-chant" && syllable.codaGraphemes.length === 1 && syllable.codaGraphemes[0].value === "y" && ["a", "e"].includes(vowel)) {
    nucleus = "â";
    coda[0].text = "y";
    ruleIds.push("chant.ay-ey-glide-cue");
    issues.push(makeIssue(
      "GLIDE_NUCLEUS_APPROXIMATION",
      "This traditional ây cue approximates an a/e plus y sequence; the original vowel remains in metadata.",
      "info",
      syllable
    ));
  }
  const stopClosed = coda.some((c) => c.stop);
  const shortOpen = profile.shortOpenAccent && !coda.length && ["a", "i", "u"].includes(vowel);
  if (stopClosed || shortOpen) {
    nucleus = addAcute(nucleus);
    ruleIds.push(stopClosed ? "cue.stop-closure-acute" : "cue.short-open-acute");
  }
  if (profile.id === "vi-chant" && coda.length && ["ī", "ū"].includes(vowel)) {
    issues.push(makeIssue(
      "VOWEL_LENGTH_DISPLAY_MERGER",
      "This traditional spelling can look identical to a short-vowel syllable. Read the long vowel indicated in the original and quantity metadata.",
      "info",
      syllable.vowelGrapheme
    ));
  }
  ruleIds.push(`vowel.${vowel}`);
  if (onset.endsWith("gi") && (vowel === "i" || vowel === "ī" && profile.id === "vi-chant")) {
    onset = onset.slice(0, -1);
    ruleIds.push("onset.gi-i-contraction");
  }
  const text = (onset + nucleus + coda.map((c) => c.text).join("")).normalize("NFC");
  return { text, issues, ruleIds, features: {
    orthographicVowel: vowel,
    vowelLength: syllable.vowelLength,
    resolvedVowelLength: syllable.resolvedVowelLength,
    vowelLengthBasis: syllable.vowelLengthBasis,
    stopClosed,
    phonemes: [
      ...syllable.onsetGraphemes.map((g) => featuresFor(g, "onset")),
      featuresFor(syllable.vowelGrapheme, "vowel"),
      ...syllable.codaGraphemes.map((g) => featuresFor(g, "coda"))
    ]
  } };
}
function displayCase(parts, sourceWord) {
  const letters = Array.from(sourceWord).filter((c) => /\p{L}/u.test(c));
  if (!letters.length) return parts;
  const allUpper = letters.every((c) => c === c.toUpperCase() && c !== c.toLowerCase());
  const initialUpper = letters[0] === letters[0].toUpperCase() && letters[0] !== letters[0].toLowerCase();
  return parts.map((part, index) => {
    let text = part.text;
    if (allUpper) text = text.toUpperCase();
    else if (initialUpper && index === 0 && text) {
      const cp = Array.from(text);
      text = cp[0].toUpperCase() + cp.slice(1).join("");
    }
    return { ...part, text: text.normalize("NFC") };
  });
}
function convertPaliToVietnamese(text, options = {}) {
  if (typeof text !== "string") throw new TypeError("Pāli input must be a string");
  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Conversion options must be an object");
  }
  const allowedKeys = /* @__PURE__ */ new Set(["profile", "mode", "syllableSeparator", "niggahita", "assimilateNiggahita", "labialV"]);
  for (const key of Object.keys(options)) {
    if (!allowedKeys.has(key)) throw new RangeError(`Unknown conversion option: ${key}`);
  }
  const config = {
    profile: options.profile === void 0 ? "vi-study" : options.profile,
    mode: options.mode === void 0 ? "strict" : options.mode,
    syllableSeparator: options.syllableSeparator === void 0 ? "-" : options.syllableSeparator,
    niggahita: options.niggahita === void 0 ? "profile" : options.niggahita,
    assimilateNiggahita: options.assimilateNiggahita === void 0 ? true : options.assimilateNiggahita,
    labialV: options.labialV === void 0 ? "v" : options.labialV
  };
  if (typeof config.profile !== "string") throw new TypeError("profile must be a string");
  if (!Object.hasOwn(PROFILES, config.profile)) throw new RangeError(`Unsupported pronunciation profile: ${config.profile}`);
  if (!["strict", "preview"].includes(config.mode)) throw new RangeError(`Unsupported mode: ${config.mode}`);
  if (!["profile", "m", "ng"].includes(config.niggahita)) throw new RangeError("niggahita must be profile, m, or ng");
  if (!["v", "glide"].includes(config.labialV)) throw new RangeError("labialV must be v or glide");
  if (typeof config.assimilateNiggahita !== "boolean") throw new TypeError("assimilateNiggahita must be boolean");
  if (typeof config.syllableSeparator !== "string" || codePointLength(config.syllableSeparator) > 8 || /[\p{L}\p{M}\p{N}\r\n]/u.test(config.syllableSeparator)) {
    throw new TypeError("syllableSeparator must be at most eight punctuation/space characters, without line breaks");
  }
  const profile = PROFILES[config.profile];
  const analysis = analyzePali(text);
  const rawPoints = Array.from(text);
  const normalizedPoints = Array.from(analysis.normalized);
  const normalizationChanges = analysis.spans.flatMap((span) => {
    const before = rawPoints.slice(span.rawStart, span.rawEnd).join("");
    const after = normalizedPoints.slice(span.normalizedStart, span.normalizedEnd).join("");
    if (before === after) return [];
    const nfc = before.normalize("NFC");
    const alias = /[ṁṀŋŊâîûêôōȏēÂÎÛÊÔŌȎĒ]/u.test(nfc);
    return [{ ...span, before, after, kind: alias ? before === nfc ? "niggahita-alias" : "nfc-and-niggahita-alias" : "nfc" }];
  });
  const issues = [...analysis.issues];
  const alignment = [];
  const output = [];
  let outputOffset = 0;
  let words = 0;
  let convertedWords = 0;
  let convertedSyllables = 0;
  const append = (piece, source, kind, extra = {}) => {
    const outputStart = outputOffset;
    outputOffset += codePointLength(piece);
    output.push(piece);
    alignment.push({
      kind,
      sourceStart: source.sourceStart,
      sourceEnd: source.sourceEnd,
      rawStart: source.rawStart,
      rawEnd: source.rawEnd,
      outputStart,
      outputEnd: outputOffset,
      sourceText: source.text,
      text: piece,
      ...extra
    });
  };
  const appendUnresolved = (token) => {
    append(`⟦${token.text}⟧`, {
      sourceStart: token.start,
      sourceEnd: token.end,
      rawStart: token.rawStart,
      rawEnd: token.rawEnd,
      text: token.text
    }, "unresolved", { ruleIds: [] });
  };
  for (const token of analysis.tokens) {
    if (token.type === "separator") {
      append(token.text, {
        sourceStart: token.start,
        sourceEnd: token.end,
        rawStart: token.rawStart,
        rawEnd: token.rawEnd,
        text: token.text
      }, "separator", { ruleIds: ["separator.preserve"] });
      continue;
    }
    words++;
    if (token.issues.some((item) => item.severity === "error") || !token.syllables.length) {
      appendUnresolved(token);
      continue;
    }
    const parts = token.syllables.map((syllable, i) => renderSyllable(syllable, token.syllables[i + 1], profile, config, token.syllables[i - 1]));
    issues.push(...parts.flatMap((part) => part.issues));
    if (parts.some((part) => part.issues.some((item) => item.severity === "error"))) {
      appendUnresolved(token);
      continue;
    }
    const cased = displayCase(parts, token.text);
    cased.forEach((part, i) => {
      const syllable = token.syllables[i];
      if (i > 0 && config.syllableSeparator) {
        append(config.syllableSeparator, {
          sourceStart: syllable.sourceStart,
          sourceEnd: syllable.sourceStart,
          rawStart: syllable.rawStart,
          rawEnd: syllable.rawStart,
          text: ""
        }, "syllable-separator", { ruleIds: ["format.syllable-separator"] });
      }
      append(part.text, syllable, "syllable", { ruleIds: part.ruleIds, features: part.features });
      convertedSyllables++;
    });
    convertedWords++;
  }
  const previewText = output.join("");
  const errorCount = issues.filter((item) => item.severity === "error").length;
  const warningCount = issues.filter((item) => item.severity === "warning").length;
  const infoCount = issues.filter((item) => item.severity === "info").length;
  return {
    sourceText: text,
    normalizedText: analysis.normalized,
    profile: profile.id,
    profileVersion: profile.version,
    engineVersion: ENGINE_VERSION,
    conversionStatus: errorCount ? config.mode === "strict" ? "rejected" : "partial" : "complete",
    reviewStatus: "unreviewed",
    needsReview: errorCount > 0 || warningCount > 0,
    phoneticText: errorCount && config.mode === "strict" ? null : previewText,
    previewText,
    offsetUnit: "unicode_code_point",
    alignmentText: "previewText",
    normalizationSpans: analysis.spans,
    normalizationChanges,
    alignment,
    issues,
    configuration: { ...config, boundaryPolicy: "within-word-only" },
    counts: {
      sourceCodePoints: codePointLength(text),
      normalizedCodePoints: codePointLength(analysis.normalized),
      outputCodePoints: outputOffset,
      words,
      convertedWords,
      unresolvedWords: words - convertedWords,
      syllables: convertedSyllables,
      errorCount,
      warningCount,
      infoCount
    }
  };
}
