#!/usr/bin/env node
/**
 * Build test/vietnamese_golden.json: readings from the JavaScript engine that the
 * Dart port in lib/vietnamese.dart must reproduce exactly.
 *
 *   node tool/build_vietnamese_golden.mjs [extra-text-file ...]
 *
 * Each extra file adds its non-empty lines as cases (for example chanting texts).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { convertPaliToVietnamese, convertPali, SCRIPTS } = require(resolve(root, 'index.js'));
const reference = JSON.parse(readFileSync(resolve(root, 'vietnamese/tests/fixtures/reference-cases.json'), 'utf8'));

const cases = [];
const add = (text, options = {}, detail = false) => {
  const result = convertPaliToVietnamese(text, options);
  const codes = {};
  for (const issue of result.issues) codes[issue.code] = (codes[issue.code] ?? 0) + 1;
  const item = { text, options, phoneticText: result.phoneticText, previewText: result.previewText,
    status: result.conversionStatus, needsReview: result.needsReview, issueCodes: codes,
    words: result.counts.words, syllables: result.counts.syllables };
  if (detail) {
    item.alignment = result.alignment.map(u => [u.kind, u.sourceStart, u.sourceEnd, u.outputStart, u.outputEnd, u.sourceText, u.text]);
  }
  cases.push(item);
};
const configurations = [
  { profile: 'vi-chant' }, { profile: 'vi-study' }, { profile: 'vi-chant', labialV: 'glide' },
  { profile: 'fr' }, { profile: 'pt' }, { profile: 'fr', labialV: 'glide' }, { profile: 'pt', niggahita: 'ng' },
];

for (const item of reference.cases) {
  for (const profile of Object.keys(item.expected)) add(item.input, { profile, ...(item.options ?? {}) }, true);
}
const handWritten = [
  'Namo tassa bhagavato arahato sammāsambuddhassa.',
  'Buddhaṃ saraṇaṃ gacchāmi. Dhammaṃ saraṇaṃ gacchāmi. Saṅghaṃ saraṇaṃ gacchāmi.',
  'BUDDHO Bhagavā ti, ‘Evaṁ me sutaṁ’ti—ekaṁ samayaṁ; 12 bhikkhū?',
  "papahīnassa n' atthi jāgarato bhayaṃ[^f1], sārañ ca sārato ñatvā nâdhigacchati.",
  'na-ppasahatī eva-m-esa āragge-r-iva unnata’nti “sādhu”nti sammā-sambuddho',
  'Brahmā brāhmaṇo udayavyayaṃ āruhya bahvābādho jivhā sīsaṃnhātā kvaci Sanghaṃ saŋgho',
  'indriya gantvā saṅkhyā bhastrā uttrasta tasmā amhākaṃ pañha gārayha kalyāṇa mūḷha',
  'veramaṇī vijjā vādā katvā dvāra svākkhāto disvā vuṭṭhi vo yvāyaṃ tveva dvinnaṃ vīra',
  'Chapter one: xyz qwerty ktapta aṅktra arhati evaṃanatīto',
  'ānanda Buddhaṃ ñāṇa saṅgha',
  '', '   ', '—', 'ṃ', 'n', 'A', 'Ā Ī Ū',
];
for (const text of handWritten) {
  for (const options of configurations) add(text, options, true);
  add(text, { profile: 'vi-chant', mode: 'preview' }, true);
  add(text, { profile: 'vi-study', mode: 'preview', syllableSeparator: ' ', niggahita: 'ng', assimilateNiggahita: false });
  add(text, { profile: 'vi-chant', niggahita: 'm', syllableSeparator: '' });
}
for (const script of ['SI', 'HI', 'THAI', 'MY', 'KM', 'LAOS']) {
  const other = convertPali('Namo tassa bhagavato arahato sammāsambuddhassa. Pañcindriyāni gantvā jivhā tasmā añño.', SCRIPTS[script], SCRIPTS.RO);
  add(other, { profile: 'vi-chant' });
  add(other, { profile: 'vi-study', fromScript: SCRIPTS[script] });
}
for (const file of process.argv.slice(2)) {
  const lines = readFileSync(file, 'utf8').split('\n').map(line => line.trim()).filter(Boolean);
  lines.forEach((line, index) => add(line, configurations[index % configurations.length]));
}

writeFileSync(resolve(root, 'test/vietnamese_golden.json'),
  JSON.stringify({ engineVersion: '0.4.0', generatedBy: 'tool/build_vietnamese_golden.mjs', cases }) + '\n');
console.log(`Wrote ${cases.length} cases.`);
