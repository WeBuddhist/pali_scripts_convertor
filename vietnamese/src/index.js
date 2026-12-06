import { analyzePali, normalizePali } from './pali.js';
import { PROFILES, PALI_FEATURES, addAcute } from './profiles.js';

export { analyzePali, normalizePali, PROFILES };
export const ENGINE_VERSION = '0.4.0';

const FRONT_VOWELS = new Set(['i', 'ī', 'e']);
const VELARS = new Set(['k', 'kh', 'g', 'gh']);
const PALATALS = new Set(['c', 'ch', 'j', 'jh']);
const DENTALS_RETROFLEXES = new Set(['t', 'th', 'd', 'dh', 'ṭ', 'ṭh', 'ḍ', 'ḍh']);
const LABIALS = new Set(['p', 'ph', 'b', 'bh']);
const PALATAL_RIME_VOWELS = new Set(['a', 'ā', 'i', 'ī', 'e']);
/** Vietnamese medial-glide letter written before each vowel (oa, uê, uy). */
const GLIDE_MEDIAL = Object.freeze({a: 'o', 'ā': 'o', e: 'u', i: 'u', 'ī': 'u'});
const NASALS = new Set(['ṅ', 'ñ', 'ṇ', 'n', 'm', 'ṃ']);

function codePointLength(text) { return Array.from(text).length; }

function makeIssue(code, message, severity, span, extra = {}) {
  return {code, message, severity, sourceStart: span.sourceStart, sourceEnd: span.sourceEnd,
    rawStart: span.rawStart, rawEnd: span.rawEnd, ...extra};
}

function featuresFor(grapheme, role) {
  const feature = PALI_FEATURES[grapheme.value];
  return {...(feature ?? {pali: grapheme.value, manner: 'vowel'}), role,
    sourceStart: grapheme.sourceStart, sourceEnd: grapheme.sourceEnd};
}

function onsetReading(grapheme, vowel, adjacentToVowel, profile, issues, ruleIds) {
  const p = grapheme.value;
  let text = profile.onsets[p];
  if (text === undefined) {
    issues.push(makeIssue('UNMAPPED_ONSET', 'This onset has no pronunciation rule.', 'error', grapheme));
    return '';
  }
  // These distinctions are still present in phoneme metadata and original text.
  if (PALI_FEATURES[p]?.aspirated) {
    issues.push(makeIssue('ASPIRATION_APPROXIMATION',
      'Vietnamese spelling does not fully specify this aspirated Pāli consonant; use the pronunciation legend.',
      'info', grapheme, {phoneme: p}));
  }
  if (PALI_FEATURES[p]?.place === 'retroflex') {
    issues.push(makeIssue('RETROFLEX_APPROXIMATION',
      'The reading aid uses an approximate Vietnamese consonant; retain the retroflex tongue position.',
      'info', grapheme, {phoneme: p}));
  }
  if (p === 'j' || p === 'jh' || p === 'y' || p === 'v') {
    issues.push(makeIssue('REGIONAL_READING_CUE',
      'This Vietnamese cue is convention- and accent-dependent; its Pāli sound is retained in phoneme metadata.',
      'info', grapheme, {phoneme: p}));
  }
  if (adjacentToVowel && FRONT_VOWELS.has(vowel)) {
    if (p === 'k') text = 'k';
    if (p === 'g' || (p === 'gh' && profile.id === 'vi-study')) text = 'gh';
    if (p === 'ṅ') text = 'ngh';
    if (['k', 'g', 'gh', 'ṅ'].includes(p)) ruleIds.push('onset.front-vowel-spelling');
  }
  ruleIds.push(`onset.${p}`);
  return text;
}

/** Vietnamese has the rimes anh, inh, ênh but no unh or ônh. */
function palatalNasal(vowel, profile) {
  return profile.palatalNasalCoda === 'nh' && PALATAL_RIME_VOWELS.has(vowel) ? 'nh' : 'n';
}

function assimilatedNiggahita(nextOnset, fallback, vowel, profile) {
  if (!nextOnset) return fallback;
  if (VELARS.has(nextOnset) || nextOnset === 'ṅ') return 'ng';
  if (PALATALS.has(nextOnset) || nextOnset === 'ñ') return palatalNasal(vowel, profile);
  if (DENTALS_RETROFLEXES.has(nextOnset) || ['n', 'ṇ'].includes(nextOnset)) return 'n';
  if (LABIALS.has(nextOnset) || nextOnset === 'm') return 'm';
  return fallback;
}

function codaReading(grapheme, vowel, nextOnset, profile, options, issues, ruleIds) {
  const p = grapheme.value;
  if (p === 'ṃ') {
    const fallback = options.niggahita === 'profile' ? profile.niggahita : options.niggahita;
    const text = options.assimilateNiggahita ? assimilatedNiggahita(nextOnset, fallback, vowel, profile) : fallback;
    ruleIds.push(text === fallback ? `niggahita.${fallback}` : `niggahita.assimilated-${text}`);
    return {text, stop: false};
  }
  if (VELARS.has(p)) {
    ruleIds.push(FRONT_VOWELS.has(vowel) ? 'coda.velar-front-ch' : 'coda.velar-c');
    return {text: FRONT_VOWELS.has(vowel) ? 'ch' : 'c', stop: true};
  }
  if (PALATALS.has(p) || DENTALS_RETROFLEXES.has(p) || p === 's') {
    ruleIds.push(p === 's' ? 'coda.s-approximation-t' : 'coda.coronal-t');
    if (p === 's') issues.push(makeIssue('S_CODA_APPROXIMATION',
      'A syllable-final s uses the traditional stop-like t reading cue; it is not an IPA transcription.', 'info', grapheme));
    return {text: 't', stop: true};
  }
  if (LABIALS.has(p)) {
    ruleIds.push('coda.labial-p');
    return {text: 'p', stop: true};
  }
  if (NASALS.has(p)) {
    if (p === 'n' && VELARS.has(nextOnset)) {
      // Editions without ṅ write "sangha"; n before a velar stop is the velar nasal.
      ruleIds.push('coda.n-before-velar-ng');
      issues.push(makeIssue('N_BEFORE_VELAR',
        'Written n before a velar stop is read as the velar nasal ng (the source probably stands for ṅ).',
        'info', grapheme, {phoneme: p}));
      return {text: 'ng', stop: false};
    }
    const text = p === 'ṅ' ? 'ng' : p === 'm' ? 'm' : p === 'ñ' ? palatalNasal(vowel, profile) : 'n';
    ruleIds.push(text === 'nh' ? 'coda.palatal-nasal-nh' : `coda.nasal-${p}`);
    if ((p === 'ñ' && text === 'n') || p === 'ṇ') issues.push(makeIssue('NASAL_PLACE_APPROXIMATION',
      'This nasal uses n in the selected reading convention; the original place of articulation is retained in metadata.',
      'info', grapheme, {phoneme: p}));
    return {text, stop: false};
  }
  if (p === 'y') {
    // A coda glide is not a second vowel nucleus. Before the following y onset,
    // for example, both source y units must remain represented (ey-ya).
    ruleIds.push('coda.y-offglide');
    return {text: ['i', 'ī'].includes(vowel) ? 'y' : 'i', stop: false};
  }
  if (p === 'h' && nextOnset === 'm') {
    // brahma is recited bramha in the living traditions, and Vietnamese cannot
    // end a syllable in h. The source keeps hm; only the reading changes.
    ruleIds.push('coda.hm-read-mh');
    issues.push(makeIssue('HM_READ_AS_MH',
      'Written hm is read mh, as in traditional recitation (brahma → bram-ha).', 'info', grapheme, {phoneme: p}));
    return {text: 'm', stop: false};
  }
  if (p === 'l' || p === 'ḷ') {
    // ll, ly, lh and ḷh are ordinary Pāli conjuncts. Vietnamese has no final l:
    // traditional chanting books write n (salla → xan-lá); study keeps l.
    ruleIds.push(`coda.lateral-${profile.lateralCoda}`);
    issues.push(makeIssue('LATERAL_CODA_APPROXIMATION', profile.lateralCoda === 'n'
      ? 'A syllable-final l uses the traditional n cue; keep the tongue in the l position.'
      : 'A syllable-final l is kept as written; Vietnamese spelling has no final l.',
      'info', grapheme, {phoneme: p}));
    return {text: profile.lateralCoda, stop: false};
  }
  if (['r', 'h', 'v'].includes(p)) {
    issues.push(makeIssue('NON_VIETNAMESE_CODA',
      'This coda has no ordinary Vietnamese spelling equivalent. It is retained rather than deleted or supplied with a vowel.',
      'warning', grapheme, {phoneme: p}));
    ruleIds.push('coda.retained-for-review');
    return {text: p, stop: false};
  }
  issues.push(makeIssue('UNMAPPED_CODA', 'This coda has no pronunciation rule.', 'error', grapheme));
  return {text: '', stop: false};
}

const LATIN_STOP_CODAS = Object.freeze({
  k: 'k', kh: 'k', g: 'g', gh: 'g', c: 't', ch: 't', j: 'd', jh: 'd',
  'ṭ': 't', 'ṭh': 't', 'ḍ': 'd', 'ḍh': 'd', t: 't', th: 't', d: 'd', dh: 'd',
  p: 'p', ph: 'p', b: 'b', bh: 'b',
});

/**
 * French and Portuguese respelling. The syllable division is shared with the
 * Vietnamese profiles; only the letters differ. Nothing is merged except the
 * retroflex and dental series and the place of a syllable-final nasal.
 */
function renderLatinSyllable(syllable, nextSyllable, profile, options, previousSyllable) {
  const issues = [];
  const ruleIds = [`latin.${profile.id}`];
  const vowel = syllable.vowelGrapheme.value;
  const nextOnset = nextSyllable?.onsetGraphemes[0]?.value;
  const onsetParts = syllable.onsetGraphemes.map((g, index, all) => {
    const p = g.value;
    if (PALI_FEATURES[p]?.place === 'retroflex') {
      issues.push(makeIssue('RETROFLEX_APPROXIMATION',
        'The reading aid uses the plain consonant; curl the tongue back for the retroflex sound.', 'info', g, {phoneme: p}));
    }
    if (p === 'v' && options.labialV === 'glide') return 'w';
    if (p === 'g' && index === all.length - 1 && FRONT_VOWELS.has(vowel)) return profile.hardGBeforeFrontVowel;
    return profile.onsets[p];
  });
  if (onsetParts.length === 1 && syllable.onsetGraphemes[0].value === 'm'
    && previousSyllable?.codaGraphemes.at(-1)?.value === 'h') onsetParts[0] = 'h';
  let nucleus = profile.vowels[vowel];
  const coda = syllable.codaGraphemes.map(g => {
    const p = g.value;
    if (p === 'ṃ') {
      const fallback = options.niggahita === 'profile' ? profile.niggahita : options.niggahita;
      if (!options.assimilateNiggahita || !nextOnset) return fallback;
      if (LABIALS.has(nextOnset) || nextOnset === 'm') return 'm';
      if (VELARS.has(nextOnset) || PALATALS.has(nextOnset) || DENTALS_RETROFLEXES.has(nextOnset)
        || ['ṅ', 'ñ', 'n', 'ṇ'].includes(nextOnset)) return 'n';
      return fallback;
    }
    if (LATIN_STOP_CODAS[p]) return LATIN_STOP_CODAS[p];
    if (p === 'm') return 'm';
    if (NASALS.has(p)) return 'n';
    if (p === 'y') return ['i', 'ī'].includes(vowel) ? 'y' : (['a', 'ā'].includes(vowel) ? profile.yCodaAfterA : profile.yCoda);
    if (p === 'h' && nextOnset === 'm') {
      issues.push(makeIssue('HM_READ_AS_MH',
        'Written hm is read mh, as in traditional recitation (brahma → bram-ha).', 'info', g, {phoneme: p}));
      return 'm';
    }
    if (p === 'l' || p === 'ḷ') return 'l';
    if (p === 's' || p === 'r') return p;
    if (p === 'h' || p === 'v') {
      issues.push(makeIssue('UNUSUAL_CODA',
        'This consonant closes a syllable, which is unusual in Pāli; it is kept as written.', 'warning', g, {phoneme: p}));
      return p;
    }
    issues.push(makeIssue('UNMAPPED_CODA', 'This coda has no pronunciation rule.', 'error', g));
    return '';
  });
  const text = (onsetParts.join('') + nucleus + coda.join('')).normalize('NFC');
  return {text, issues, ruleIds, features: {
    orthographicVowel: vowel,
    vowelLength: syllable.vowelLength,
    resolvedVowelLength: syllable.resolvedVowelLength,
    vowelLengthBasis: syllable.vowelLengthBasis,
    stopClosed: syllable.codaGraphemes.some(g => Boolean(LATIN_STOP_CODAS[g.value])),
    phonemes: [
      ...syllable.onsetGraphemes.map(g => featuresFor(g, 'onset')),
      featuresFor(syllable.vowelGrapheme, 'vowel'),
      ...syllable.codaGraphemes.map(g => featuresFor(g, 'coda'))
    ]
  }};
}

function renderSyllable(syllable, nextSyllable, profile, options, previousSyllable) {
  if (profile.family === 'latin') return renderLatinSyllable(syllable, nextSyllable, profile, options, previousSyllable);
  const issues = [];
  const ruleIds = [];
  const vowel = syllable.vowelGrapheme.value;
  const nextOnset = nextSyllable?.onsetGraphemes[0]?.value;
  const onsetValues = syllable.onsetGraphemes.map(g => g.value);
  const onsetParts = syllable.onsetGraphemes.map((g, index, all) =>
    onsetReading(g, vowel, index === all.length - 1, profile, issues, ruleIds));
  const lastOnset = onsetValues.length - 1;
  // h + m is read m + h (see the coda rule): this syllable begins with the h.
  if (onsetValues.length === 1 && onsetValues[0] === 'm' && previousSyllable?.codaGraphemes.at(-1)?.value === 'h') {
    onsetParts[0] = 'h';
    ruleIds.push('onset.hm-read-mh');
  }
  // Vietnamese medial glide: optional traditional w-like v (va → voa, tvā → toa).
  let medial = '';
  if (options.labialV === 'glide' && onsetValues[lastOnset] === 'v' && GLIDE_MEDIAL[vowel]) {
    medial = GLIDE_MEDIAL[vowel];
    if (lastOnset > 0) onsetParts[lastOnset] = '';
    ruleIds.push('onset.v-glide');
  }
  // k + v is the ordinary Vietnamese qu in every configuration.
  if (lastOnset > 0 && onsetValues[lastOnset] === 'v' && onsetValues[lastOnset - 1] === 'k') {
    onsetParts[lastOnset - 1] = 'q';
    onsetParts[lastOnset] = 'u';
    medial = '';
    ruleIds.push('onset.kv-qu');
  }
  let onset = onsetParts.join('') + medial;
  const coda = syllable.codaGraphemes.map(g =>
    codaReading(g, vowel, nextOnset, profile, options, issues, ruleIds));
  let nucleus = profile.vowels[vowel];
  if (vowel === 'a' && coda.length) {
    // The Vietnamese rime anh is already short; ănh is not a Vietnamese spelling.
    nucleus = coda[0].text === 'nh' ? 'a' : profile.shortClosedA;
    ruleIds.push(`vowel.short-a-closed-${nucleus}`);
  }
  // After a written medial u the vowel i is spelled y (uy), as in Vietnamese.
  if (medial === 'u' && (vowel === 'i' || vowel === 'ī') && coda[0]?.text !== 'y') nucleus = nucleus.replace('i', 'y').replace('ī', 'ȳ');
  if (profile.id === 'vi-chant' && syllable.codaGraphemes.length === 1
    && syllable.codaGraphemes[0].value === 'y' && ['a', 'e'].includes(vowel)) {
    nucleus = 'â';
    coda[0].text = 'y';
    ruleIds.push('chant.ay-ey-glide-cue');
    issues.push(makeIssue('GLIDE_NUCLEUS_APPROXIMATION',
      'This traditional ây cue approximates an a/e plus y sequence; the original vowel remains in metadata.',
      'info', syllable));
  }
  const stopClosed = coda.some(c => c.stop);
  const shortOpen = profile.shortOpenAccent && !coda.length && ['a', 'i', 'u'].includes(vowel);
  if (stopClosed || shortOpen) {
    nucleus = addAcute(nucleus);
    ruleIds.push(stopClosed ? 'cue.stop-closure-acute' : 'cue.short-open-acute');
  }
  if (profile.id === 'vi-chant' && coda.length && ['ī', 'ū'].includes(vowel)) {
    issues.push(makeIssue('VOWEL_LENGTH_DISPLAY_MERGER',
      'This traditional spelling can look identical to a short-vowel syllable. Read the long vowel indicated in the original and quantity metadata.',
      'info', syllable.vowelGrapheme));
  }
  ruleIds.push(`vowel.${vowel}`);
  // gi already contains the ordinary Vietnamese i spelling. Long ī in the study
  // profile is intentionally retained: giī keeps the source quantity visible.
  if (onset.endsWith('gi') && (vowel === 'i' || (vowel === 'ī' && profile.id === 'vi-chant'))) {
    onset = onset.slice(0, -1);
    ruleIds.push('onset.gi-i-contraction');
  }
  const text = (onset + nucleus + coda.map(c => c.text).join('')).normalize('NFC');
  return {text, issues, ruleIds, features: {
    orthographicVowel: vowel,
    vowelLength: syllable.vowelLength,
    resolvedVowelLength: syllable.resolvedVowelLength,
    vowelLengthBasis: syllable.vowelLengthBasis,
    stopClosed,
    phonemes: [
      ...syllable.onsetGraphemes.map(g => featuresFor(g, 'onset')),
      featuresFor(syllable.vowelGrapheme, 'vowel'),
      ...syllable.codaGraphemes.map(g => featuresFor(g, 'coda'))
    ]
  }};
}

function displayCase(parts, sourceWord) {
  const letters = Array.from(sourceWord).filter(c => /\p{L}/u.test(c));
  if (!letters.length) return parts;
  const allUpper = letters.every(c => c === c.toUpperCase() && c !== c.toLowerCase());
  const initialUpper = letters[0] === letters[0].toUpperCase() && letters[0] !== letters[0].toLowerCase();
  return parts.map((part, index) => {
    let text = part.text;
    if (allUpper) text = text.toUpperCase();
    else if (initialUpper && index === 0 && text) {
      const cp = Array.from(text);
      text = cp[0].toUpperCase() + cp.slice(1).join('');
    }
    return {...part, text: text.normalize('NFC')};
  });
}

/**
 * Convert arbitrary supported Roman Pāli into a named Vietnamese reading aid.
 * All offsets count Unicode code points. The original input is never modified.
 * A complete conversion is not teacher approval. Warnings remain review tasks.
 */
export function convertPaliToVietnamese(text, options = {}) {
  if (typeof text !== 'string') throw new TypeError('Pāli input must be a string');
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('Conversion options must be an object');
  }
  const allowedKeys = new Set(['profile', 'mode', 'syllableSeparator', 'niggahita', 'assimilateNiggahita', 'labialV']);
  for (const key of Object.keys(options)) {
    if (!allowedKeys.has(key)) throw new RangeError(`Unknown conversion option: ${key}`);
  }
  const config = {
    profile: options.profile === undefined ? 'vi-study' : options.profile,
    mode: options.mode === undefined ? 'strict' : options.mode,
    syllableSeparator: options.syllableSeparator === undefined ? '-' : options.syllableSeparator,
    niggahita: options.niggahita === undefined ? 'profile' : options.niggahita,
    assimilateNiggahita: options.assimilateNiggahita === undefined ? true : options.assimilateNiggahita,
    labialV: options.labialV === undefined ? 'v' : options.labialV
  };
  if (typeof config.profile !== 'string') throw new TypeError('profile must be a string');
  if (!Object.hasOwn(PROFILES, config.profile)) throw new RangeError(`Unsupported pronunciation profile: ${config.profile}`);
  if (!['strict', 'preview'].includes(config.mode)) throw new RangeError(`Unsupported mode: ${config.mode}`);
  if (!['profile', 'm', 'ng'].includes(config.niggahita)) throw new RangeError('niggahita must be profile, m, or ng');
  if (!['v', 'glide'].includes(config.labialV)) throw new RangeError('labialV must be v or glide');
  if (typeof config.assimilateNiggahita !== 'boolean') throw new TypeError('assimilateNiggahita must be boolean');
  if (typeof config.syllableSeparator !== 'string' || codePointLength(config.syllableSeparator) > 8
    || /[\p{L}\p{M}\p{N}\r\n]/u.test(config.syllableSeparator)) {
    throw new TypeError('syllableSeparator must be at most eight punctuation/space characters, without line breaks');
  }
  const profile = PROFILES[config.profile];
  const analysis = analyzePali(text);
  const rawPoints = Array.from(text);
  const normalizedPoints = Array.from(analysis.normalized);
  const normalizationChanges = analysis.spans.flatMap(span => {
    const before = rawPoints.slice(span.rawStart, span.rawEnd).join('');
    const after = normalizedPoints.slice(span.normalizedStart, span.normalizedEnd).join('');
    if (before === after) return [];
    const nfc = before.normalize('NFC');
    const alias = /[ṁṀŋŊâîûêôōȏēÂÎÛÊÔŌȎĒ]/u.test(nfc);
    return [{...span, before, after, kind: alias ? (before === nfc ? 'niggahita-alias' : 'nfc-and-niggahita-alias') : 'nfc'}];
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
    alignment.push({kind, sourceStart: source.sourceStart, sourceEnd: source.sourceEnd,
      rawStart: source.rawStart, rawEnd: source.rawEnd,
      outputStart, outputEnd: outputOffset, sourceText: source.text, text: piece, ...extra});
  };
  const appendUnresolved = token => {
    append(`⟦${token.text}⟧`, {sourceStart:token.start, sourceEnd:token.end,
      rawStart:token.rawStart, rawEnd:token.rawEnd, text:token.text}, 'unresolved', {ruleIds:[]});
  };

  for (const token of analysis.tokens) {
    if (token.type === 'separator') {
      append(token.text, {sourceStart:token.start, sourceEnd:token.end, rawStart:token.rawStart,
        rawEnd:token.rawEnd, text:token.text}, 'separator', {ruleIds:['separator.preserve']});
      continue;
    }
    words++;
    if (token.issues.some(item => item.severity === 'error') || !token.syllables.length) {
      appendUnresolved(token);
      continue;
    }
    const parts = token.syllables.map((syllable, i) => renderSyllable(syllable, token.syllables[i + 1], profile, config, token.syllables[i - 1]));
    issues.push(...parts.flatMap(part => part.issues));
    if (parts.some(part => part.issues.some(item => item.severity === 'error'))) {
      appendUnresolved(token);
      continue;
    }
    const cased = displayCase(parts, token.text);
    cased.forEach((part, i) => {
      const syllable = token.syllables[i];
      if (i > 0 && config.syllableSeparator) {
        append(config.syllableSeparator, {sourceStart:syllable.sourceStart,sourceEnd:syllable.sourceStart,
          rawStart:syllable.rawStart,rawEnd:syllable.rawStart,text:''}, 'syllable-separator', {ruleIds:['format.syllable-separator']});
      }
      append(part.text, syllable, 'syllable', {ruleIds:part.ruleIds, features:part.features});
      convertedSyllables++;
    });
    convertedWords++;
  }

  const previewText = output.join('');
  const errorCount = issues.filter(item => item.severity === 'error').length;
  const warningCount = issues.filter(item => item.severity === 'warning').length;
  const infoCount = issues.filter(item => item.severity === 'info').length;
  return {
    sourceText:text, normalizedText:analysis.normalized, profile:profile.id,
    profileVersion:profile.version, engineVersion:ENGINE_VERSION,
    conversionStatus:errorCount ? (config.mode === 'strict' ? 'rejected' : 'partial') : 'complete',
    reviewStatus:'unreviewed', needsReview:errorCount > 0 || warningCount > 0,
    phoneticText:errorCount && config.mode === 'strict' ? null : previewText,
    previewText, offsetUnit:'unicode_code_point', alignmentText:'previewText',
    normalizationSpans:analysis.spans, normalizationChanges, alignment, issues,
    configuration:{...config, boundaryPolicy:'within-word-only'},
    counts:{sourceCodePoints:codePointLength(text),normalizedCodePoints:codePointLength(analysis.normalized),
      outputCodePoints:outputOffset, words, convertedWords, unresolvedWords:words-convertedWords,
      syllables:convertedSyllables, errorCount, warningCount, infoCount}
  };
}
