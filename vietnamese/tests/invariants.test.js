import test from 'node:test';
import assert from 'node:assert/strict';
import { convertPaliToVietnamese as convert, normalizePali } from '../src/index.js';

const points = text => Array.from(text);
const slice = (text, start, end) => points(text).slice(start, end).join('');

/** Structural invariants only: these do not certify pronunciation quality. */
function assertAlignment(result, original) {
  assert.equal(result.sourceText, original);
  assert.equal(result.normalizedText, normalizePali(original).normalized);
  assert.equal(result.offsetUnit, 'unicode_code_point');
  assert.equal(result.alignmentText, 'previewText');
  let sourceEnd = 0;
  let rawEnd = 0;
  let outputEnd = 0;
  const rawParts = [];
  const normalizedParts = [];
  const outputParts = [];

  for (const unit of result.alignment) {
    for (const key of ['sourceStart', 'sourceEnd', 'rawStart', 'rawEnd', 'outputStart', 'outputEnd']) {
      assert.ok(Number.isSafeInteger(unit[key]) && unit[key] >= 0, `${key}: ${JSON.stringify(unit)}`);
    }
    assert.ok(unit.sourceEnd >= unit.sourceStart);
    assert.ok(unit.rawEnd >= unit.rawStart);
    assert.ok(unit.outputEnd >= unit.outputStart);
    assert.equal(unit.outputStart, outputEnd, 'output alignment has no gaps or overlaps');
    assert.equal(slice(result.previewText, unit.outputStart, unit.outputEnd), unit.text);
    assert.equal(slice(result.normalizedText, unit.sourceStart, unit.sourceEnd), unit.sourceText);
    assert.equal(unit.sourceStart, sourceEnd, 'normalized input is consumed in source order');
    assert.equal(unit.rawStart, rawEnd, 'raw input is consumed exactly once in source order');

    if (unit.kind === 'syllable-separator') {
      assert.equal(unit.sourceStart, unit.sourceEnd);
      assert.equal(unit.rawStart, unit.rawEnd);
      assert.equal(unit.sourceText, '');
    } else {
      assert.ok(unit.sourceEnd > unit.sourceStart);
      assert.ok(unit.rawEnd > unit.rawStart);
      rawParts.push(slice(original, unit.rawStart, unit.rawEnd));
      normalizedParts.push(unit.sourceText);
      sourceEnd = unit.sourceEnd;
      rawEnd = unit.rawEnd;
    }
    outputParts.push(unit.text);
    outputEnd = unit.outputEnd;
  }

  assert.equal(rawParts.join(''), original);
  assert.equal(normalizedParts.join(''), result.normalizedText);
  assert.equal(outputParts.join(''), result.previewText);
  assert.equal(sourceEnd, points(result.normalizedText).length);
  assert.equal(rawEnd, points(original).length);
  assert.equal(outputEnd, points(result.previewText).length);
  assert.equal(result.counts.sourceCodePoints, rawEnd);
  assert.equal(result.counts.normalizedCodePoints, sourceEnd);
  assert.equal(result.counts.outputCodePoints, outputEnd);
  assert.equal(result.counts.unresolvedWords, result.alignment.filter(unit => unit.kind === 'unresolved').length);
  assert.equal(result.counts.syllables, result.alignment.filter(unit => unit.kind === 'syllable').length);
  assert.equal(result.counts.convertedWords + result.counts.unresolvedWords, result.counts.words);

  let normalizedPosition = 0;
  let rawPosition = 0;
  for (const span of result.normalizationSpans) {
    assert.equal(span.normalizedStart, normalizedPosition);
    assert.equal(span.rawStart, rawPosition);
    normalizedPosition = span.normalizedEnd;
    rawPosition = span.rawEnd;
  }
  assert.equal(normalizedPosition, sourceEnd);
  assert.equal(rawPosition, rawEnd);
}

test('raw, normalized, and output spans reconstruct mixed Unicode input exactly once', () => {
  const sources = [
    '', '\r\n \t 123—“”!',
    '🪷 Namo tassa bhagavato.\r\nMetta\u0304 saraṇaṁ gacchāmi!',
    'BHIKKHU; Bhikkhu; bhikkhu; M\u0307.\n',
    'ākkha īkkha ūkkha',
    'a\u0315\u0300 q\u0301 佛 \u{10400}',
    '𝅗𝅥 ☸️ 🧘🏽‍♀️ mettā',
    'A\u0304\u200Db',
    '⟦q⟧ na\u0304mo [brhm] aṃa',
  ];
  for (const source of sources) {
    for (const profile of ['vi-study', 'vi-chant']) {
      for (const mode of ['strict', 'preview']) {
        assertAlignment(convert(source, {profile, mode}), source);
      }
    }
  }
});

test('NFC-equivalent Pāli has identical readings while retaining different raw input', () => {
  const composed = 'Mettā Ṭhānaṃ';
  const decomposed = composed.normalize('NFD');
  const a = convert(composed);
  const b = convert(decomposed);
  assert.notEqual(composed, decomposed);
  assert.equal(a.previewText, b.previewText);
  assert.equal(a.normalizedText, b.normalizedText);
  assert.equal(a.sourceText, composed);
  assert.equal(b.sourceText, decomposed);
  assertAlignment(a, composed);
  assertAlignment(b, decomposed);
  assert.equal(convert('Mettā Ṭhānaṁ').previewText, a.previewText);
});

test('strict mode rejects unknown input while preview marks and preserves each unresolved word', () => {
  const source = 'namo q 佛 brhm mettā';
  const strict = convert(source);
  const preview = convert(source, {mode: 'preview'});
  assert.equal(strict.conversionStatus, 'rejected');
  assert.equal(strict.phoneticText, null);
  assert.equal(preview.conversionStatus, 'partial');
  assert.equal(preview.phoneticText, preview.previewText);
  assert.equal(strict.previewText, preview.previewText);
  assert.match(preview.previewText, /⟦q⟧ ⟦佛⟧ ⟦brhm⟧/u);
  assert.equal(preview.counts.unresolvedWords, 3);
  assert.ok(preview.needsReview);
  assert.equal(preview.reviewStatus, 'unreviewed');
  assertAlignment(strict, source);
  assertAlignment(preview, source);
});

test('review warnings remain visible even when structural conversion completes', () => {
  const result = convert('arhati');
  assert.equal(result.conversionStatus, 'complete');
  assert.equal(typeof result.phoneticText, 'string');
  assert.equal(result.reviewStatus, 'unreviewed');
  assert.equal(result.needsReview, true);
  assert.ok(result.issues.some(issue => issue.code === 'NON_VIETNAMESE_CODA' && issue.severity === 'warning'));
  assertAlignment(result, 'arhati');
});

test('generated mappings are not fed through other source-replacement rules', () => {
  // In particular k -> c must not then become ch, and gi generated for j must
  // not be processed as an input g+i sequence or duplicate the following i.
  const result = convert('ka ca kha cha sa ga gi ja ji');
  assert.equal(result.phoneticText, 'ca cha kha cha xa ga ghi gia gi');
  assert.equal(convert('buddha', {syllableSeparator: '$&'}).phoneticText, 'bút$&đa');
});

test('unsupported profiles, including prototype-property names, are rejected', () => {
  for (const profile of ['vi', 'vn', 'constructor', 'toString', '__proto__', 'valueOf', 'hasOwnProperty']) {
    assert.throws(() => convert('namo', {profile}), RangeError, profile);
  }
  for (const profile of [42, true, new String('vi-study'), {toString() { return 'vi-study'; }}]) {
    assert.throws(() => convert('namo', {profile}), TypeError);
  }
});

test('invalid option types or values fail explicitly', () => {
  for (const text of [null, 7, []]) assert.throws(() => convert(text), TypeError);
  for (const options of [null, [], 'vi-study']) assert.throws(() => convert('namo', options), TypeError);
  assert.throws(() => convert('namo', {profileName: 'vi-study'}), RangeError);
  assert.throws(() => convert('namo', {mode: 'guess'}), RangeError);
  assert.throws(() => convert('namo', {niggahita: 'n'}), RangeError);
  assert.throws(() => convert('namo', {assimilateNiggahita: 'true'}), TypeError);
  for (const syllableSeparator of ['a', '1', '\u0301', '\n', '\r', '---------', 4]) {
    assert.throws(() => convert('namo', {syllableSeparator}), TypeError);
  }
});

test('original punctuation, numbers, spacing, and line breaks pass through unchanged', () => {
  const source = '“Namo”,\t  tassa!\r\n(12) [mettā] — 🪷\n';
  const result = convert(source);
  const sourceSeparators = result.alignment.filter(unit => unit.kind === 'separator');
  assert.equal(sourceSeparators.map(unit => unit.text).join(''), '“”,\t  !\r\n(12) [] — 🪷\n');
  for (const unit of sourceSeparators) assert.equal(unit.text, slice(source, unit.rawStart, unit.rawEnd));
  assertAlignment(result, source);
});

test('custom multi-code-point separators have output spans but consume no source', () => {
  const source = 'buddha mettā';
  for (const syllableSeparator of ['', ' · ', '🪷', '$&']) {
    const result = convert(source, {syllableSeparator});
    assertAlignment(result, source);
    const separators = result.alignment.filter(unit => unit.kind === 'syllable-separator');
    assert.equal(separators.length, syllableSeparator ? 2 : 0);
    for (const separator of separators) assert.equal(separator.text, syllableSeparator);
  }
});

test('niggahīta context is local to its word and independent of following words or line breaks', () => {
  for (const profile of ['vi-study', 'vi-chant']) {
    const base = convert('saṃ', {profile});
    for (const boundary of [' ', '\n', ', ', '—']) {
      for (const next of ['kha', 'ca', 'ta', 'pa', 'ma', 'a']) {
        const source = `saṃ${boundary}${next}`;
        const result = convert(source, {profile});
        const firstWord = result.alignment.filter(unit => unit.kind === 'syllable' && unit.sourceEnd <= 3);
        assert.equal(firstWord.map(unit => unit.text).join('-'), base.previewText);
        assert.equal(result.configuration.boundaryPolicy, 'within-word-only');
        assertAlignment(result, source);
      }
    }
  }
  assert.equal(convert('saṃkha').phoneticText, 'xang-kha');
  assert.equal(convert('saṃkha', {assimilateNiggahita: false}).phoneticText, 'xam-kha');
  assert.equal(convert('saṃkha', {niggahita: 'ng', assimilateNiggahita: false}).phoneticText, 'xang-kha');
  assert.equal(convert('sammā', {niggahita: 'ng'}).phoneticText, convert('sammā').phoneticText);
});

test('study stop accents retain long macrons and distinguish all three short-long pairs', () => {
  for (const [short, long] of [['akkha', 'ākkha'], ['ikkha', 'īkkha'], ['ukkha', 'ūkkha']]) {
    const a = convert(short);
    const b = convert(long);
    const shortSyllable = a.alignment.find(unit => unit.kind === 'syllable');
    const longSyllable = b.alignment.find(unit => unit.kind === 'syllable');
    assert.notEqual(shortSyllable.text, longSyllable.text);
    assert.equal(shortSyllable.features.resolvedVowelLength, 'short');
    assert.equal(longSyllable.features.resolvedVowelLength, 'long');
    assert.ok(longSyllable.text.normalize('NFD').includes('\u0304'));
    assert.ok(longSyllable.text.normalize('NFD').includes('\u0301'));
    assert.ok(longSyllable.ruleIds.includes('cue.stop-closure-acute'));
    assertAlignment(a, short);
    assertAlignment(b, long);
  }
});

test('chant length collisions retain quantity metadata and explicitly report the display loss', () => {
  for (const [short, long] of [['ikkha', 'īkkha'], ['ukkha', 'ūkkha']]) {
    const a = convert(short, {profile: 'vi-chant'});
    const b = convert(long, {profile: 'vi-chant'});
    assert.equal(a.phoneticText, b.phoneticText);
    assert.equal(a.alignment.find(unit => unit.kind === 'syllable').features.resolvedVowelLength, 'short');
    assert.equal(b.alignment.find(unit => unit.kind === 'syllable').features.resolvedVowelLength, 'long');
    assert.ok(b.issues.some(issue => issue.code === 'VOWEL_LENGTH_DISPLAY_MERGER' && issue.severity === 'info'));
  }
});

test('conversion is deterministic and does not mutate the caller’s frozen options', () => {
  const source = '🪷 Mettā saṃgha giri bhikkhu īkkha.';
  const options = Object.freeze({profile: 'vi-study', mode: 'preview', syllableSeparator: ' · ', niggahita: 'ng'});
  const first = convert(source, options);
  for (let i = 0; i < 5; i++) assert.deepEqual(convert(source, options), first);
  assert.deepEqual(options, {profile: 'vi-study', mode: 'preview', syllableSeparator: ' · ', niggahita: 'ng'});
});

test('1,000 seeded synthetic supported strings preserve all source and output units', () => {
  // These strings exercise Unicode/alignment; they are not a linguistic corpus.
  let seed = 0x50A11;
  const random = limit => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) % limit;
  };
  const onsets = ['', 'k', 'kh', 'g', 'gh', 'ṅ', 'c', 'ch', 'j', 'jh', 'ñ', 'ṭ', 'ṭh', 'ḍ', 'ḍh',
    'ṇ', 't', 'th', 'd', 'dh', 'n', 'p', 'ph', 'b', 'bh', 'm', 'y', 'r', 'l', 'v', 's', 'h', 'ḷ'];
  const vowels = ['a', 'ā', 'i', 'ī', 'u', 'ū', 'e', 'o'];
  const boundaries = [' ', '\n', '\r\n', '—', ' 🪷 ', ',\t'];
  const makeWord = () => {
    let word = '';
    const length = random(5) + 1;
    for (let i = 0; i < length; i++) {
      word += onsets[random(onsets.length)] + vowels[random(vowels.length)];
      if (random(7) === 0) word += 'ṃ';
    }
    return word;
  };
  for (let i = 0; i < 1000; i++) {
    let source = makeWord() + boundaries[random(boundaries.length)] + makeWord();
    if (i % 7 === 0) source = source.replace(/ṃ/g, 'ṁ');
    if (i % 5 === 0) source = source.toUpperCase();
    if (i % 3 === 0) source = source.normalize('NFD');
    const result = convert(source, {profile: i % 2 ? 'vi-study' : 'vi-chant', syllableSeparator: i % 4 ? '-' : '🪷'});
    assert.equal(result.conversionStatus, 'complete', source);
    assertAlignment(result, source);
  }
});
