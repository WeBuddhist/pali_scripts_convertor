import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { convertPaliToVietnamese, PROFILES } from '../src/index.js';

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/reference-cases.json', import.meta.url), 'utf8'));
for (const fixture of fixtures.cases) {
  for (const [profile, expected] of Object.entries(fixture.expected)) {
    test(`${profile}: ${fixture.id} — ${fixture.reason}`, () => {
      const result = convertPaliToVietnamese(fixture.input, {...fixtures.defaults, profile});
      assert.equal(result.phoneticText, expected);
      assert.equal(result.conversionStatus, 'complete');
      assert.equal(result.reviewStatus, 'unreviewed');
    });
  }
}

test('refuge phrase retains every vowel and the inflected final nasal', () => {
  const input = 'Buddhaṃ saraṇaṃ gacchāmi.';
  const result = convertPaliToVietnamese(input, {profile:'vi-chant'});
  assert.equal(result.phoneticText, 'Bút-thăng xá-rá-năng gắt-cha-mí.');
  assert.equal(result.sourceText, input);
  assert.equal(result.counts.syllables, 8);
});

test('upper case, title case and punctuation survive without paragraph reformatting', () => {
  const result = convertPaliToVietnamese('BUDDHAṂ\n  Namo,\tmettā!');
  assert.equal(result.phoneticText, 'BÚT-ĐAM\n  Na-mô,\tmết-tā!');
});

test('display collisions do not erase distinct underlying consonants or vowels', () => {
  const result = convertPaliToVietnamese('dada dhadha ṭa ta');
  const units = result.alignment.filter(x => x.kind === 'syllable');
  assert.equal(units[0].text, units[2].text);
  assert.equal(units[0].features.phonemes[0].aspirated, false);
  assert.equal(units[2].features.phonemes[0].aspirated, true);
  assert.equal(units[4].features.phonemes[0].place, 'retroflex');
  assert.equal(units[5].features.phonemes[0].place, 'dental');
});

test('long ī/ū collisions in traditional display are explicitly reported', () => {
  const result = convertPaliToVietnamese('īkkha ūkkha', {profile:'vi-chant'});
  assert.equal(result.issues.filter(x => x.code === 'VOWEL_LENGTH_DISPLAY_MERGER').length, 2);
  assert.equal(result.alignment.find(x => x.kind === 'syllable').features.resolvedVowelLength, 'long');
});

test('normalization changes distinguish NFC composition from niggahīta spelling aliases', () => {
  const result = convertPaliToVietnamese('metta\u0304 evaṁ');
  assert.equal(result.normalizedText, 'mettā evaṃ');
  assert.deepEqual(result.normalizationChanges.map(x=>x.kind), ['nfc','niggahita-alias']);
  assert.equal(result.sourceText, 'metta\u0304 evaṁ');
});

test('profiles cannot be mutated by callers', () => {
  assert.throws(()=>{PROFILES['vi-study'].onsets.k='q';}, TypeError);
  assert.equal(convertPaliToVietnamese('kamma').phoneticText, 'cam-ma');
});

const chant = (text, options = {}) => convertPaliToVietnamese(text, {profile: 'vi-chant', ...options});
const study = (text, options = {}) => convertPaliToVietnamese(text, {profile: 'vi-study', ...options});

test('ordinary chant text no longer asks for review of routine conjuncts', () => {
  const text = 'Namo tassa bhagavato arahato sammāsambuddhassa. Tasmā amhākaṃ indriyāni katvā dvāraṃ byañjanaṃ.';
  for (const convert of [chant, study]) {
    const result = convert(text);
    assert.equal(result.conversionStatus, 'complete');
    assert.equal(result.needsReview, false);
    assert.equal(result.counts.warningCount, 0);
  }
});

test('elided words convert in strict mode and keep closing quotation marks', () => {
  assert.equal(chant('n’atthi me saraṇaṃ aññaṃ').phoneticText, 'nắt-thí mê xá-rá-năng anh-nhăng');
  assert.equal(study('‘Evaṃ me sutaṃ’ti.').phoneticText, '‘Ê-vam mê xu-tam’ti.');
});

test('niggahīta before a palatal follows the profile palatal-nasal coda', () => {
  assert.equal(chant('saṃcara').phoneticText, 'xanh-chá-rá');
  assert.equal(study('saṃcara').phoneticText, 'xan-cha-ra');
  assert.equal(chant('saṃcara', {assimilateNiggahita: false}).phoneticText, 'xăng-chá-rá');
});

test('ñ coda uses nh only where Vietnamese has the rime', () => {
  assert.equal(chant('pañca kiñci seññeva puñña oñña').phoneticText, 'panh-chá kinh-chí xênh-nhê-vá pun-nhá ôn-nhá');
});

test('written n before a velar is read ng and reported', () => {
  const result = chant('Sanghaṃ');
  assert.equal(result.phoneticText, 'Xăng-ghăng');
  assert.ok(result.issues.some(issue => issue.code === 'N_BEFORE_VELAR' && issue.severity === 'info'));
  assert.equal(result.needsReview, false);
});

test('labialV glide gives the traditional w-like reading of v', () => {
  const glide = {labialV: 'glide'};
  assert.equal(chant('bhagavato', glide).phoneticText, 'phá-gá-voá-tô');
  assert.equal(chant('veramaṇī vijjā vādā', glide).phoneticText, 'vuê-rá-má-ni vuýt-cha voa-đa');
  assert.equal(chant('dvāra tveva svākkhāto', glide).phoneticText, 'đoa-rá tuê-voá xoác-kha-tô');
  assert.equal(chant('vo vuṭṭhi', glide).phoneticText, 'vô vút-thí');
  assert.equal(study('dvāra vīra', glide).phoneticText, 'đoā-ra vuȳ-ra');
  assert.equal(chant('kvaci', glide).phoneticText, chant('kvaci').phoneticText);
  assert.equal(chant('bhagavato').phoneticText, 'phá-gá-vá-tô');
  assert.throws(() => chant('va', {labialV: 'w'}), RangeError);
  assert.equal(chant('va', glide).configuration.labialV, 'glide');
});

test('every glide reading is still aligned to its source syllable', () => {
  const result = chant('Gantvā dvāraṃ', {labialV: 'glide'});
  assert.equal(result.phoneticText, 'Găn-toa đoa-răng');
  const syllables = result.alignment.filter(unit => unit.kind === 'syllable');
  assert.deepEqual(syllables.map(unit => unit.sourceText), ['Gan', 'tvā', 'dvā', 'raṃ']);
});

test('brahma is read bram-ha, reported as information, with the source unchanged', () => {
  const result = chant('Brahmā brāhmaṇo');
  assert.equal(result.phoneticText, 'Brăm-ha bram-há-nô');
  assert.equal(result.needsReview, false);
  assert.ok(result.issues.some(issue => issue.code === 'HM_READ_AS_MH' && issue.severity === 'info'));
  assert.deepEqual(result.alignment.filter(unit => unit.kind === 'syllable').map(unit => unit.sourceText), ['Brah', 'mā', 'brāh', 'ma', 'ṇo']);
});

test('a verse in an older edition style converts in strict mode', () => {
  const verse = "papahīnassa n' atthi jāgarato bhayaṃ[^f1], sārañ ca sārato ñatvā nâdhigacchati.";
  const result = chant(verse);
  assert.equal(result.conversionStatus, 'complete');
  assert.equal(result.needsReview, false);
  assert.equal(result.phoneticText, 'pá-pá-hi-nắt-xá nắt-thí cha-gá-rá-tô phá-giăng[^f1], xa-ranh chá xa-rá-tô nhắt-va na-thí-gắt-chá-tí.');
});
