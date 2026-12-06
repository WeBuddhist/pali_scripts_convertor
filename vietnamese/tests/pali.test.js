import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePali, analyzePali } from '../src/pali.js';

const words = text => analyzePali(text).tokens.filter(token => token.type === 'word');
const split = text => words(text)[0].syllables.map(syllable => syllable.text).join('-');
const cpSlice = (text, start, end) => Array.from(text).slice(start, end).join('');

test('NFC, niggahīta alias, and uppercase preservation retain raw code-point spans', () => {
  const raw = '🪷 A\u0304 ṁ M\u0307';
  const result = normalizePali(raw);
  assert.equal(result.raw, raw);
  assert.equal(result.normalized, '🪷 Ā ṃ Ṃ');
  assert.deepEqual(result.spans, [
    { normalizedStart: 0, normalizedEnd: 1, rawStart: 0, rawEnd: 1 },
    { normalizedStart: 1, normalizedEnd: 2, rawStart: 1, rawEnd: 2 },
    { normalizedStart: 2, normalizedEnd: 3, rawStart: 2, rawEnd: 4 },
    { normalizedStart: 3, normalizedEnd: 4, rawStart: 4, rawEnd: 5 },
    { normalizedStart: 4, normalizedEnd: 5, rawStart: 5, rawEnd: 6 },
    { normalizedStart: 5, normalizedEnd: 6, rawStart: 6, rawEnd: 7 },
    { normalizedStart: 6, normalizedEnd: 7, rawStart: 7, rawEnd: 9 },
  ]);
});

test('normalization spans partition raw and normalized text, including reorder and Hangul', () => {
  for (const raw of ['a\u0315\u0300', '\u1100\u1161\u11A8', '👩‍👩‍👧‍👦', 'a‍b', '\r\n', '', 'ṁ̄']) {
    const result = normalizePali(raw);
    assert.equal(result.normalized, raw.normalize('NFC').replace(/ṁ/g, 'ṃ').replace(/Ṁ/g, 'Ṃ').normalize('NFC'));
    let n = 0;
    let r = 0;
    for (const span of result.spans) {
      assert.equal(span.normalizedStart, n);
      assert.equal(span.rawStart, r);
      n = span.normalizedEnd;
      r = span.rawEnd;
    }
    assert.equal(n, Array.from(result.normalized).length);
    assert.equal(r, Array.from(raw).length);
  }
});

test('all text is covered once by word/separator tokens with code-point positions', () => {
  const raw = '🪷  Bhikkhu,\nmetta\u0304! 12—saraṇaṁ.';
  const result = analyzePali(raw);
  assert.equal(result.tokens.map(token => token.text).join(''), result.normalized);
  assert.equal(result.tokens.map(token => cpSlice(raw, token.rawStart, token.rawEnd)).join(''), raw);
  let end = 0;
  for (const token of result.tokens) {
    assert.equal(token.start, end);
    assert.equal(cpSlice(result.normalized, token.start, token.end), token.text);
    end = token.end;
  }
  assert.equal(words(raw)[0].start, 3);
  assert.equal(words(raw)[0].text, 'Bhikkhu');
});

test('symbol normalization expansions and emoji marks preserve one raw ownership span', () => {
  const raw = '𝅗𝅥 ☸️ 🧘🏽‍♀️ mettā';
  const result = analyzePali(raw);
  assert.equal(result.tokens.map(token => cpSlice(raw, token.rawStart, token.rawEnd)).join(''), raw);
  assert.equal(result.tokens[0].type, 'separator');
  assert.equal(result.tokens[0].text, '𝅗𝅥 ☸️ 🧘🏽‍♀️ ');
  assert.deepEqual(result.issues, []);
});

test('aspirates are single graphemes and geminates split without inserting vowels', () => {
  const expected = {
    bhikkhu: 'bhik-khu', buddha: 'bud-dha', dhamma: 'dham-ma',
    mettā: 'met-tā', saraṇaṃ: 'sa-ra-ṇaṃ', dukkha: 'duk-kha',
    raṭṭha: 'raṭ-ṭha', saṅgha: 'saṅ-gha', paññā: 'pañ-ñā',
    sabba: 'sab-ba', gacchati: 'gac-cha-ti',
  };
  for (const [source, expectedSyllables] of Object.entries(expected)) {
    assert.equal(split(source), expectedSyllables, source);
    assert.deepEqual(analyzePali(source).issues, [], source);
  }
  const [word] = words('BHIKKHU');
  assert.deepEqual(word.graphemes.map(g => [g.text, g.value]), [
    ['BH', 'bh'], ['I', 'i'], ['K', 'k'], ['KH', 'kh'], ['U', 'u'],
  ]);
  assert.equal(word.syllables.map(s => s.text).join('-'), 'BHIK-KHU');
});

test('all ten aspirated digraphs tokenize with their full source spans', () => {
  const result = words('kha gha cha jha ṭha ḍha tha dha pha bha');
  assert.deepEqual(result.map(word => word.graphemes[0].value), ['kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh']);
  for (const word of result) assert.equal(word.graphemes[0].sourceEnd - word.graphemes[0].sourceStart, 2);
});

test('quantity distinguishes contextual e/o, written length, and syllable closure', () => {
  const [metta, deva, sotthi, loko, bhikkhu, svakkhato] = words('mettā deva sotthi loko bhikkhu svākkhāto');
  assert.equal(metta.syllables[0].vowelLength, 'contextual');
  assert.equal(metta.syllables[0].resolvedVowelLength, 'short');
  assert.equal(deva.syllables[0].resolvedVowelLength, 'long');
  assert.equal(sotthi.syllables[0].resolvedVowelLength, 'short');
  assert.equal(loko.syllables[0].resolvedVowelLength, 'long');
  assert.equal(bhikkhu.syllables[0].vowelLength, 'short');
  assert.equal(bhikkhu.syllables[0].coda, 'k');
  assert.equal(svakkhato.syllables[0].vowelLength, 'long');
  assert.equal(svakkhato.syllables[0].coda, 'k');
});

test('adjacent vowels remain separate nuclei, including ai and au', () => {
  assert.equal(split('ai'), 'a-i');
  assert.equal(split('au'), 'a-u');
  assert.equal(split('evaṃ'), 'e-vaṃ');
});

test('unfamiliar Unicode letters and combining marks stay in words and report errors', () => {
  const result = analyzePali('dhamma привет 佛 a\u0315 q');
  const badWords = result.tokens.filter(t => t.type === 'word').slice(1);
  assert.equal(result.tokens.map(token => token.text).join(''), result.normalized);
  for (const word of badWords) {
    assert.equal(word.syllables.length, 0);
    assert.ok(word.issues.some(item => item.severity === 'error'));
  }
  assert.ok(result.issues.some(item => item.code === 'UNSUPPORTED_MARK'));
  assert.ok(result.issues.some(item => item.code === 'UNSUPPORTED_LETTER'));
});

test('vowel-less sequences are preserved and flagged, not given invented vowels', () => {
  const [word] = words('brhm');
  assert.equal(word.text, 'brhm');
  assert.deepEqual(word.syllables, []);
  assert.equal(word.issues[0].code, 'NO_VOWEL');
  assert.equal(word.issues[0].severity, 'error');
});

test('complex valid clusters expose review issues at their exact source boundaries', () => {
  const [brahma, unusual, testCluster] = words('brahma ktapta aṅktra');
  assert.equal(brahma.syllables.map(s => s.text).join('-'), 'brah-ma');
  assert.deepEqual(brahma.issues, [], 'br and hm are routine Pāli conjuncts');
  assert.ok(unusual.issues.some(item => item.code === 'COMPLEX_ONSET' && item.severity === 'warning'));
  assert.ok(unusual.issues.some(item => item.code === 'CLUSTER_REVIEW' && item.severity === 'warning'));
  const issue = testCluster.issues.find(item => item.code === 'COMPLEX_CLUSTER');
  assert.ok(issue);
  assert.equal(issue.severity, 'warning');
  assert.equal(cpSlice('brahma ktapta aṅktra', issue.sourceStart, issue.sourceEnd), 'ṅktr');
  assert.ok(testCluster.syllables.every(syllable => syllable.issues.includes(issue)));
});

test('niggahīta remains a coda; invalid positions are explicit', () => {
  assert.equal(split('saṃsāra'), 'saṃ-sā-ra');
  const [beforeVowel] = words('aṃa');
  assert.equal(beforeVowel.syllables.map(s => s.text).join('-'), 'aṃ-a');
  assert.equal(beforeVowel.issues[0].code, 'NIGGAHITA_BEFORE_VOWEL');
  assert.ok(analyzePali('ṃa').issues.some(item => item.code === 'NIGGAHITA_ONSET' && item.severity === 'error'));
  assert.ok(analyzePali('akṃa').issues.some(item => item.code === 'NIGGAHITA_POSITION' && item.severity === 'error'));
});

test('syllable and grapheme spans reconstruct supported words without source loss', () => {
  const result = analyzePali('🪷 Namo tassa bhagavato arahato sammāsambuddhassa. Sa\u0304dhu, brahmā!');
  for (const word of result.tokens.filter(token => token.type === 'word')) {
    assert.equal(word.graphemes.map(g => g.text).join(''), word.text);
    assert.equal(word.syllables.map(s => s.text).join(''), word.text);
    for (const syllable of word.syllables) {
      assert.equal(cpSlice(result.normalized, syllable.sourceStart, syllable.sourceEnd), syllable.text);
      assert.equal(syllable.onset + syllable.vowel + syllable.coda, syllable.text);
      assert.equal(syllable.graphemes.map(g => g.text).join(''), syllable.text);
    }
  }
});

test('empty input is valid and non-string input is rejected', () => {
  assert.deepEqual(analyzePali('').tokens, []);
  assert.deepEqual(analyzePali('').issues, []);
  assert.throws(() => normalizePali(null), TypeError);
  assert.throws(() => analyzePali(7), TypeError);
});

test('three-consonant groups keep stop + glide together as the next onset', () => {
  assert.equal(split('indriya'), 'in-dri-ya');
  assert.equal(split('gantvā'), 'gan-tvā');
  assert.equal(split('saṅkhyā'), 'saṅ-khyā');
  assert.equal(split('uttrasta'), 'ut-tras-ta');
  assert.equal(split('bhastrā'), 'bhas-trā');
  for (const word of ['indriya', 'gantvā', 'saṅkhyā', 'tasmā', 'amhākaṃ', 'pañha', 'kalyāṇa', 'dvāra', 'byañjana', 'tumhe', 'gārayha', 'sangho']) {
    assert.deepEqual(words(word)[0].issues, [], `${word} is a routine form`);
  }
});

test('two-consonant groups still close the preceding syllable, except v+h', () => {
  assert.equal(split('bhadra'), 'bhad-ra');
  assert.equal(split('katvā'), 'kat-vā');
  assert.equal(split('jivhā'), 'ji-vhā');
  assert.equal(split('mūḷha'), 'mūḷ-ha');
  assert.equal(split('udayavyayaṃ'), 'u-da-ya-vya-yaṃ');
  assert.equal(split('āruhya'), 'ā-ru-hya');
  assert.equal(split('sīsaṃnhātā'), 'sī-saṃ-nhā-tā');
  assert.deepEqual(words('sīsaṃnhātā')[0].issues, []);
});

test('an apostrophe after an elided vowel joins one phonological word', () => {
  for (const mark of ["'", '\u2019', '\u02BC']) {
    const [word, ...rest] = words(`n${mark}atthi`);
    assert.equal(rest.length, 0);
    assert.equal(word.syllables.map(s => s.text).join('-'), 'nat-thi');
    assert.deepEqual(word.issues, []);
  }
  assert.equal(split('tatr’ime'), 'tat-ri-me');
  // A closing quotation mark after a vowel or niggahīta is not an elision.
  assert.deepEqual(words('sutaṃ’ti').map(token => token.text), ['sutaṃ', 'ti']);
  assert.deepEqual(words('natthi’dha').map(token => token.text), ['natthi', 'dha']);
  assert.deepEqual(words('‘evaṃ').map(token => token.text), ['evaṃ']);
});

test('ŋ is accepted as an older spelling of niggahīta', () => {
  assert.equal(normalizePali('saŋgho Ŋ').normalized, 'saṃgho Ṃ');
  assert.equal(split('saŋgho'), 'saṃ-gho');
});

test('word-final sandhi consonants are informational, other finals stay warnings', () => {
  assert.equal(words('evam')[0].issues[0].severity, 'info');
  assert.equal(words('etad')[0].issues[0].severity, 'info');
  assert.equal(words('etak')[0].issues[0].severity, 'warning');
});

test('spaced elisions, editorial hyphens and sandhi quotes join one word', () => {
  assert.equal(split("yass' indriyāni"), 'yas-sin-dri-yā-ni');
  assert.equal(split('na-ppasahati'), 'nap-pa-sa-ha-ti');
  assert.equal(split('āragge-r-iva'), 'ā-rag-ge-ri-va');
  assert.equal(split('unnata’nti'), 'un-na-tan-ti');
  // A line break ends an elision, and a dash is not a hyphen.
  assert.equal(words("n'\natthi").length, 2);
  assert.deepEqual(words('sutaṃ—ekaṃ').map(token => token.text), ['sutaṃ', 'ekaṃ']);
});

test('circumflex vowels of older editions and footnote markers are handled', () => {
  assert.equal(normalizePali('câmattaññuṃ aggîva sȏpapajjati').normalized, 'cāmattaññuṃ aggīva sopapajjati');
  assert.deepEqual(words('kate[^f1] pure').map(token => token.text), ['kate', 'pure']);
});
