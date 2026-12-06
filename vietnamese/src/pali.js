/**
 * Loss-aware Roman Pāli normalization and syllable analysis.
 *
 * This is an independent implementation; it contains no converter-library code
 * or pronunciation mappings. All offsets are Unicode CODE-POINT offsets with
 * exclusive ends, not JavaScript UTF-16 string offsets. Slice with Array.from().
 *
 * Assumptions:
 * - The eight written vowels are nuclei; ai/au are two vowels, not diphthongs.
 * - kh gh ch jh ṭh ḍh th dh ph bh are single consonant graphemes.
 * - A single intervocalic consonant starts the following syllable. A medial
 *   group normally splits before its final consonant. In a group of three, a
 *   stop or s followed by y/r/v/l stays together as the next onset
 *   (in-dri-ya, gan-tvā, saṅ-khyā), as Vietnamese teaching tables divide them.
 *   v+h starts the next syllable (ji-vhā). Groups attested in the standard
 *   Pāli conjunct inventory are routine; anything else is flagged. No missing
 *   vowel is ever supplied.
 * - An apostrophe after an elided final vowel joins the two parts into one
 *   phonological word (n’atthi, tatr’ime). A quotation mark after a vowel or
 *   niggahīta (sutaṃ’ti) remains a separator.
 * - e/o have contextual quantity. The resolved open/closed default is metadata,
 *   not a claim to settle every recitation tradition. A rendering profile may
 *   override it. Vowel quantity is distinct from metrical syllable weight.
 *
 * Alphabet/quantity references (linguistic facts only, no copied code):
 * https://learning.pariyatti.org/pluginfile.php/371/mod_page/content/19/EngPaliGrammar_updated2019.pdf
 * https://ancient-buddhist-texts.net/Textual-Studies/Grammar/The-Pronunciation-of-Pali.htm
 */

const VOWELS = new Set(['a', 'ā', 'i', 'ī', 'u', 'ū', 'e', 'o']);
const LONG_VOWELS = new Set(['ā', 'ī', 'ū']);
const DIGRAPHS = new Set(['kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh']);
const CONSONANTS = new Set([
  'k', 'kh', 'g', 'gh', 'ṅ', 'c', 'ch', 'j', 'jh', 'ñ',
  'ṭ', 'ṭh', 'ḍ', 'ḍh', 'ṇ', 't', 'th', 'd', 'dh', 'n',
  'p', 'ph', 'b', 'bh', 'm', 'y', 'r', 'l', 'v', 's', 'h', 'ḷ', 'ṃ',
]);
const HOMORGANIC_STOPS = new Map([
  ['ṅ', new Set(['k', 'kh', 'g', 'gh'])],
  ['ñ', new Set(['c', 'ch', 'j', 'jh'])],
  ['ṇ', new Set(['ṭ', 'ṭh', 'ḍ', 'ḍh'])],
  ['n', new Set(['t', 'th', 'd', 'dh'])],
  ['m', new Set(['p', 'ph', 'b', 'bh'])],
]);
const GLIDES = new Set(['y', 'r', 'v', 'l']);
const OBSTRUENTS = new Set([
  'k', 'kh', 'g', 'gh', 'c', 'ch', 'j', 'jh', 'ṭ', 'ṭh', 'ḍ', 'ḍh',
  't', 'th', 'd', 'dh', 'p', 'ph', 'b', 'bh', 's',
]);
const H_PARTNERS = new Set(['ñ', 'ṇ', 'n', 'm', 'y', 'l', 'ḷ', 'v']);
const AFTER_H = new Set(['m', 'n', 'ṇ', 'v', 'y']);
/** Final consonants that ordinary sandhi spelling leaves at a word end (evam eva, etad avoca). */
const SANDHI_FINALS = new Set(['m', 'd', 'n', 't', 'r', 'ñ']);
const ELISION_MARKS = new Set(["'", '\u2019', '\u02BC']);
const HYPHENS = new Set(['-', '\u2010']);
const CLOSING_QUOTES = new Set(["'", '\u2019', '"', '\u201D']);
const INLINE_SPACE = /^[ \t\u00A0]$/u;
const NASAL_LETTERS = new Set(['n', 'ñ', 'ṅ', 'm']);
/** Older editions mark a sandhi contraction with a circumflex (câ, nâ, sȏ); the vowel is long. */
const VOWEL_ALIASES = new Map([
  ['â', 'ā'], ['î', 'ī'], ['û', 'ū'], ['ê', 'e'], ['ô', 'o'], ['ō', 'o'], ['ȏ', 'o'], ['ē', 'e'],
  ['Â', 'Ā'], ['Î', 'Ī'], ['Û', 'Ū'], ['Ê', 'E'], ['Ô', 'O'], ['Ō', 'O'], ['Ȏ', 'O'], ['Ē', 'E'],
]);
const VOWEL_ALIAS_PATTERN = /[âîûêôōȏēÂÎÛÊÔŌȎĒ]/gu;
const WORD_CHARACTER = /[\p{L}\p{M}]/u;
const LETTER = /\p{L}/u;
const MARK = /\p{M}/u;
const SEGMENTER = new Intl.Segmenter('und', { granularity: 'grapheme' });

/**
 * Normalize a processing view while retaining the original and its alignment.
 * `spans` partitions both strings. An unchanged code point has an exact 1:1
 * span; a composed/reordered group may have a conservative many:many span.
 * The spelling aliases are ṁ -> ṃ, the older ŋ -> ṃ, and the circumflex or macron
 * vowels of older editions (â -> ā, î -> ī, û -> ū, ê/ē -> e, ô/ō/ȏ -> o).
 */
export function normalizePali(raw) {
  if (typeof raw !== 'string') throw new TypeError('Pāli input must be a string');
  const chunks = [];
  const spans = [];
  let rawOffset = 0;
  let normalizedOffset = 0;

  for (const { segment } of SEGMENTER.segment(raw)) {
    const normalized = segment.normalize('NFC')
      .replace(/[ṁŋ]/g, 'ṃ').replace(/[ṀŊ]/g, 'Ṃ')
      .replace(VOWEL_ALIAS_PATTERN, letter => VOWEL_ALIASES.get(letter)).normalize('NFC');
    const before = Array.from(segment);
    const after = Array.from(normalized);
    let prefix = 0;
    while (prefix < before.length && prefix < after.length && before[prefix] === after[prefix]) prefix++;
    let suffix = 0;
    while (suffix < before.length - prefix && suffix < after.length - prefix
      && before[before.length - suffix - 1] === after[after.length - suffix - 1]) suffix++;

    const append = (normalizedStart, normalizedEnd, rawStart, rawEnd) => {
      spans.push({
        normalizedStart: normalizedOffset + normalizedStart,
        normalizedEnd: normalizedOffset + normalizedEnd,
        rawStart: rawOffset + rawStart,
        rawEnd: rawOffset + rawEnd,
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
  return { raw, normalized: chunks.join(''), spans };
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
    rawEnd: end > start ? ends[end - 1] : (starts[start] ?? rawLength),
  });
}

function wordCharacterFlags(points, normalization) {
  const flags = points.map(point => WORD_CHARACTER.test(point));
  let offset = 0;
  // Marks belonging to a symbol (for example emoji variation selectors or a
  // musical stem) stay with that symbol. A standalone mark still raises an
  // unsupported-mark error, and marks on letters remain inside their word.
  for (const { segment } of SEGMENTER.segment(normalization.normalized)) {
    const chars = Array.from(segment);
    if (!chars.some(char => LETTER.test(char)) && chars.some(char => !MARK.test(char))) {
      for (let i = 0; i < chars.length; i++) if (MARK.test(chars[i])) flags[offset + i] = false;
    }
    offset += chars.length;
  }

  const raw = Array.from(normalization.raw);
  for (const span of normalization.spans) {
    if (span.normalizedEnd - span.normalizedStart <= 1) continue;
    const first = flags[span.normalizedStart];
    if (flags.slice(span.normalizedStart, span.normalizedEnd).every(flag => flag === first)) continue;
    // A normalization atom is indivisible for source ownership. In particular,
    // U+1D15E canonically expands into a symbol plus combining mark: splitting
    // them into separate tokens would give both tokens the same original span.
    const original = raw.slice(span.rawStart, span.rawEnd);
    const word = original.some(char => LETTER.test(char)) || original.every(char => MARK.test(char));
    flags.fill(word, span.normalizedStart, span.normalizedEnd);
  }
  // Markdown footnote references such as [^f1] are not Pāli.
  for (let i = 0; i < points.length - 2; i++) {
    if (points[i] !== '[' || points[i + 1] !== '^') continue;
    let end = i + 2;
    while (end < points.length && end - i <= 24 && points[end] !== ']' && !/\s/u.test(points[end])) end++;
    if (points[end] === ']') flags.fill(false, i, end + 1);
  }
  const letterAt = index => flags[index] && LETTER.test(points[index] ?? '');
  for (let i = 1; i < points.length - 1; i++) {
    if (flags[i] || !letterAt(i - 1)) continue;
    const before = points[i - 1].toLowerCase();
    // An apostrophe after a consonant marks an elided vowel: the consonant
    // belongs to the following syllable, also when editions put a space after
    // the apostrophe (n' atthi, yass' indriyāni).
    if (ELISION_MARKS.has(points[i]) && CONSONANTS.has(before) && before !== 'ṃ') {
      let next = i + 1;
      while (next < points.length && INLINE_SPACE.test(points[next])) next++;
      if (letterAt(next)) { flags.fill(true, i, next); continue; }
    }
    // A hyphen between letters is editorial: na-ppasahati, eva-m-esa, sammā-sambuddho.
    if (HYPHENS.has(points[i]) && letterAt(i + 1)) { flags[i] = true; continue; }
    // A quotation closed against sandhi: “…unnata”nti is read unnatanti.
    if (CLOSING_QUOTES.has(points[i]) && VOWELS.has(before) && letterAt(i + 1) && letterAt(i + 2)
      && NASAL_LETTERS.has(points[i + 1].toLowerCase()) && !VOWELS.has(points[i + 2].toLowerCase())) flags[i] = true;
  }
  return flags;
}

function issue(code, message, severity, sourceStart, sourceEnd, rawRange) {
  return { code, message, severity, sourceStart, sourceEnd, ...rawRange(sourceStart, sourceEnd) };
}

function readGraphemes(points, start, end, rawRange) {
  const graphemes = [];
  for (let i = start; i < end;) {
    const pair = points.slice(i, Math.min(i + 2, end)).join('').toLowerCase();
    const width = DIGRAPHS.has(pair) ? 2 : 1;
    const text = points.slice(i, i + width).join('');
    const value = text.toLowerCase();
    const kind = VOWELS.has(value) ? 'vowel' : CONSONANTS.has(value) ? 'consonant'
      : (ELISION_MARKS.has(value) || HYPHENS.has(value) || CLOSING_QUOTES.has(value) || INLINE_SPACE.test(value)) ? 'elision' : 'unknown';
    graphemes.push({ text, value, kind, sourceStart: i, sourceEnd: i + width, ...rawRange(i, i + width) });
    i += width;
  }
  return graphemes;
}

function routineMedialPair(left, right) {
  // Geminates, matching stop+aspirate, homorganic nasal+stop, and niggahīta,
  // then the other conjuncts of the standard inventory: consonant + y/r/v/l
  // (ty, dr, tv, ly), s + consonant (sm, st, sn), and the groups with h
  // (ñh, ṇh, mh, yh, lh, ḷh, vh, hm, hv).
  return left === right || (DIGRAPHS.has(right) && right.slice(0, -1) === left)
    || HOMORGANIC_STOPS.get(left)?.has(right) || left === 'ṃ'
    || (left === 'n' && HOMORGANIC_STOPS.get('ṅ').has(right)) // editions that write n for ṅ
    || (GLIDES.has(right) && left !== 'ṃ') || left === 's'
    || (right === 'h' && H_PARTNERS.has(left)) || (left === 'h' && AFTER_H.has(right));
}

function routineOnset(onset) {
  const values = onset.map(grapheme => grapheme.value);
  if (values.length === 2) {
    const [first, second] = values;
    return (GLIDES.has(second) && first !== 'ṃ') || first === 's'
      || (second === 'h' && H_PARTNERS.has(first));
  }
  // s + stop + glide, as in strī-type loans.
  return values.length === 3 && values[0] === 's' && OBSTRUENTS.has(values[1]) && GLIDES.has(values[2]);
}

function joinText(graphemes) {
  return graphemes.map(grapheme => grapheme.text).join('');
}

function syllabify(graphemes, issues, rawRange) {
  const vowels = [];
  for (let i = 0; i < graphemes.length; i++) if (graphemes[i].kind === 'vowel') vowels.push(i);
  const first = graphemes[0];
  const last = graphemes[graphemes.length - 1];
  const add = (code, message, severity, group) => {
    issues.push(issue(code, message, severity, group[0].sourceStart, group[group.length - 1].sourceEnd, rawRange));
  };
  if (vowels.length === 0) {
    issues.push(issue('NO_VOWEL', 'No written Pāli vowel; the sequence is preserved without an invented pronunciation.',
      'error', first.sourceStart, last.sourceEnd, rawRange));
    return [];
  }

  let onset = graphemes.slice(0, vowels[0]);
  if (onset.some(g => g.value === 'ṃ')) {
    add('NIGGAHITA_ONSET', 'Niggahīta occurs before the first vowel and cannot be treated as an ordinary onset.', 'error', onset);
  }
  if (onset.length > 1 && !routineOnset(onset)) {
    add('COMPLEX_ONSET', 'An unusual initial consonant cluster is preserved; its pronunciation needs profile review.', 'warning', onset);
  }

  const syllables = [];
  for (let i = 0; i < vowels.length; i++) {
    const vowel = graphemes[vowels[i]];
    const nextVowel = vowels[i + 1];
    const between = graphemes.slice(vowels[i] + 1, nextVowel ?? graphemes.length);
    let coda = [];
    let nextOnset = [];

    if (nextVowel === undefined) {
      coda = between;
      if (coda.length > 1) {
        add('COMPLEX_FINAL_CLUSTER', 'A final consonant cluster is preserved; check elision, source spelling, or missing vowels.', 'warning', coda);
      } else if (coda.length === 1 && coda[0].value !== 'ṃ') {
        const sandhi = SANDHI_FINALS.has(coda[0].value);
        add('FINAL_CONSONANT', sandhi
          ? 'A word-final sandhi consonant is preserved as written.'
          : 'A final consonant other than niggahīta is preserved; check source spelling or elision.',
          sandhi ? 'info' : 'warning', coda);
      }
    } else if (between.length === 1) {
      if (between[0].value === 'ṃ') {
        coda = between;
        add('NIGGAHITA_BEFORE_VOWEL', 'Niggahīta before a following vowel is retained as a coda; review this boundary.', 'warning', between);
      } else {
        nextOnset = between;
      }
    } else if (between.length >= 2) {
      if (between[between.length - 1].value === 'ṃ') {
        // Never silently move niggahīta into the following syllable's onset.
        coda = between;
        add('NIGGAHITA_POSITION', 'A consonant sequence ending in niggahīta before a vowel needs source review.', 'error', between);
      } else {
        const values = between.map(grapheme => grapheme.value);
        // Niggahīta always closes its syllable; whatever follows starts the next (sīsaṃ-nhātā).
        const afterNiggahita = values.length > 2 && values[0] === 'ṃ';
        const keepPair = (values.length === 3 && GLIDES.has(values[2]) && OBSTRUENTS.has(values[1]))
          // v, and h before a glide, cannot close a Vietnamese syllable: they start the next one.
          || (values.length === 2 && (values[0] === 'v' || (values[0] === 'h' && GLIDES.has(values[1]))));
        coda = afterNiggahita ? between.slice(0, 1) : between.slice(0, keepPair ? -2 : -1);
        nextOnset = afterNiggahita ? between.slice(1) : between.slice(keepPair ? -2 : -1);
        if (between.length > 2) {
          if (!(afterNiggahita ? routineOnset(nextOnset) : keepPair && routineMedialPair(values[0], values[1]))) {
            add('COMPLEX_CLUSTER', 'A cluster of three or more consonant graphemes is provisionally split; review the boundary.', 'warning', between);
          }
        } else if (!routineMedialPair(between[0].value, between[1].value)) {
          add('CLUSTER_REVIEW', 'This consonant pair is provisionally split across syllables; review profile-specific pronunciation.', 'warning', between);
        }
        if (coda.slice(1).some(g => g.value === 'ṃ')) {
          add('NIGGAHITA_POSITION', 'Niggahīta follows another consonant inside a provisional coda; review the source.', 'error', coda);
        }
      }
    }

    const members = [...onset, vowel, ...coda];
    const sourceStart = members[0].sourceStart;
    const sourceEnd = members[members.length - 1].sourceEnd;
    const contextual = vowel.value === 'e' || vowel.value === 'o';
    const writtenLength = LONG_VOWELS.has(vowel.value) ? 'long' : 'short';
    const resolvedVowelLength = contextual ? (coda.length ? 'short' : 'long') : writtenLength;
    syllables.push({
      text: joinText(members),
      onset: joinText(onset),
      vowel: vowel.text,
      coda: joinText(coda),
      vowelLength: contextual ? 'contextual' : writtenLength,
      resolvedVowelLength,
      vowelLengthBasis: contextual ? (coda.length ? 'closed-syllable-default' : 'open-syllable-default') : 'written-vowel',
      sourceStart, sourceEnd, ...rawRange(sourceStart, sourceEnd),
      onsetGraphemes: onset,
      vowelGrapheme: vowel,
      codaGraphemes: coda,
      graphemes: members,
    });
    onset = nextOnset;
  }
  // Warnings that cover a boundary are visible on both affected syllables.
  for (const syllable of syllables) {
    syllable.issues = issues.filter(item => item.sourceStart < syllable.sourceEnd && item.sourceEnd > syllable.sourceStart);
  }
  return syllables;
}

/**
 * Analyze normalized words and separators without changing case or spelling.
 * All Unicode letters/marks belong to word tokens, including unsupported ones.
 * Unknown letters abort syllabification of that word and carry error issues.
 * Separators (including whitespace, punctuation, digits, and emoji) are retained.
 * `options` is reserved; rendering/profile/strict policies belong to the caller.
 */
export function analyzePali(text, options = {}) {
  void options;
  const normalization = normalizePali(text);
  const points = Array.from(normalization.normalized);
  const wordFlags = wordCharacterFlags(points, normalization);
  const rawRange = rawIndex(normalization);
  const tokens = [];
  const issues = [];

  for (let start = 0; start < points.length;) {
    const word = wordFlags[start];
    let end = start + 1;
    while (end < points.length && wordFlags[end] === word) end++;
    const token = {
      type: word ? 'word' : 'separator',
      text: points.slice(start, end).join(''),
      start, end, ...rawRange(start, end),
    };
    if (word) {
      token.graphemes = readGraphemes(points, start, end, rawRange);
      token.issues = [];
      for (const grapheme of token.graphemes) {
        if (grapheme.kind !== 'unknown') continue;
        const isLetter = LETTER.test(grapheme.text);
        token.issues.push(issue(isLetter ? 'UNSUPPORTED_LETTER' : 'UNSUPPORTED_MARK',
          `Unsupported ${isLetter ? 'letter' : 'combining mark'} ${JSON.stringify(grapheme.text)}; the word is preserved.`,
          'error', grapheme.sourceStart, grapheme.sourceEnd, rawRange));
      }
      // Elision apostrophes stay in the token and its source range but are not sounds.
      const sounds = token.graphemes.filter(grapheme => grapheme.kind !== 'elision');
      token.syllables = token.issues.length ? [] : syllabify(sounds, token.issues, rawRange);
      issues.push(...token.issues);
    }
    tokens.push(token);
    start = end;
  }
  return { ...normalization, tokens, issues };
}
