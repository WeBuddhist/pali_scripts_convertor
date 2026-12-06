#!/usr/bin/env node
/**
 * Aggregate-only evaluation of separately cached external references.
 * Usage: node scripts/evaluate-reference-data.mjs --input-dir /path/to/cache
 * No reference passages, pronunciations, or mismatch examples are emitted.
 */
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve, join} from 'node:path';
import {convertPaliToVietnamese, ENGINE_VERSION, PROFILES} from '../src/index.js';

const PROFILE = 'vi-study';
const OPTIONS = Object.freeze({profile: PROFILE, mode: 'strict',
  syllableSeparator: '-', niggahita: 'profile', assimilateNiggahita: true});
const INPUT_FILES = ['dictionary_comparison_input.json', 'corpus_comparison_input.json'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const paliKey = text => text.normalize('NFC').toLowerCase().replaceAll('ṁ', 'ṃ').trim();
const orderedCounts = counts => Object.fromEntries([...counts.entries()].sort(([a], [b]) => a.localeCompare(b)));

function addCount(counts, code) {
  counts.set(code, (counts.get(code) ?? 0) + 1);
}

function newIssueCounts() {
  return {warning: new Map(), error: new Map(), info: new Map()};
}

function addIssues(counts, issues) {
  for (const issue of issues) {
    if (counts[issue.severity]) addCount(counts[issue.severity], issue.code);
  }
}

function issueSummary(counts) {
  const nonInfo = new Map(counts.warning);
  for (const [code, value] of counts.error) nonInfo.set(code, (nonInfo.get(code) ?? 0) + value);
  return {issueCounts: orderedCounts(nonInfo), warningCounts: orderedCounts(counts.warning),
    errorCounts: orderedCounts(counts.error), infoCounts: orderedCounts(counts.info)};
}

async function readJson(filename) {
  const bytes = await readFile(filename);
  let value;
  try {
    value = JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('An input file is not valid UTF-8 JSON');
  }
  return {value, sha256: hash(bytes), sizeBytes: bytes.length};
}

function dictionaryEvaluation(rows) {
  if (!Array.isArray(rows)) throw new Error('Dictionary input must be an array');
  const forms = new Set();
  const counts = newIssueCounts();
  const result = {rows: rows.length, uniqueSourceForms: 0, processed: 0,
    exactDisplayMatches: 0, withWarnings: 0, withErrors: 0, syllableBoundaryMatches: 0};
  for (const [index, row] of rows.entries()) {
    if (!row || typeof row !== 'object' || !['source', 'reference', 'referenceSyllables']
      .every(key => typeof row[key] === 'string' && row[key].length > 0)) {
      throw new Error(`Dictionary row ${index} has invalid required fields`);
    }
    forms.add(paliKey(row.source));
    const converted = convertPaliToVietnamese(row.source, OPTIONS);
    if (converted.conversionStatus === 'complete') result.processed++;
    if (converted.counts.warningCount > 0) result.withWarnings++;
    if (converted.counts.errorCount > 0) result.withErrors++;
    if (converted.phoneticText !== null && converted.phoneticText.normalize('NFC') === row.reference.normalize('NFC')) {
      result.exactDisplayMatches++;
    }
    const syllables = converted.alignment.filter(item => item.kind === 'syllable')
      .map(item => item.sourceText).join('-');
    if (paliKey(syllables) === paliKey(row.referenceSyllables)) result.syllableBoundaryMatches++;
    addIssues(counts, converted.issues);
  }
  result.uniqueSourceForms = forms.size;
  return {...result, ...issueSummary(counts)};
}

function corpusEvaluation(corpora) {
  if (!Array.isArray(corpora)) throw new Error('Corpus input must be an array');
  return corpora.map((corpus, corpusIndex) => {
    if (!corpus || typeof corpus !== 'object' || typeof corpus.name !== 'string'
      || !Array.isArray(corpus.segments)) {
      throw new Error(`Corpus ${corpusIndex} has invalid required fields`);
    }
    const counts = newIssueCounts();
    const result = {name: corpus.name};
    for (const key of ['basket', 'kind', 'sha256']) {
      if (typeof corpus[key] === 'string') result[key] = corpus[key];
    }
    Object.assign(result, {segments: corpus.segments.length, processedSegments: 0,
      words: 0, processedWords: 0, syllables: 0, segmentsWithWarnings: 0, segmentsWithErrors: 0});
    for (const [segmentIndex, segment] of corpus.segments.entries()) {
      if (!segment || typeof segment.text !== 'string') {
        throw new Error(`Corpus ${corpusIndex}, segment ${segmentIndex} has no text string`);
      }
      const converted = convertPaliToVietnamese(segment.text, OPTIONS);
      if (converted.conversionStatus === 'complete') result.processedSegments++;
      result.words += converted.counts.words;
      result.processedWords += converted.counts.convertedWords;
      result.syllables += converted.counts.syllables;
      if (converted.counts.warningCount > 0) result.segmentsWithWarnings++;
      if (converted.counts.errorCount > 0) result.segmentsWithErrors++;
      addIssues(counts, converted.issues);
    }
    return {...result, ...issueSummary(counts)};
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    process.stdout.write(JSON.stringify({usage: 'node scripts/evaluate-reference-data.mjs --input-dir PATH',
      output: 'Aggregate JSON only; external references are never printed'}) + '\n');
    return;
  }
  if (args.length !== 2 || args[0] !== '--input-dir' || !args[1]) {
    throw new Error('Usage: node scripts/evaluate-reference-data.mjs --input-dir PATH');
  }
  const inputDir = resolve(args[1]);
  const inputs = await Promise.all(INPUT_FILES.map(name => readJson(join(inputDir, name))));
  let manifest = null;
  try {
    manifest = (await readJson(join(inputDir, 'validation-manifest.json'))).value;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (manifest !== null) {
    if (!manifest || !Array.isArray(manifest.exports) || !Array.isArray(manifest.sources)) {
      throw new Error('Invalid validation manifest schema');
    }
    for (const [index, name] of INPUT_FILES.entries()) {
      const record = manifest.exports.find(item => item.filename === name);
      if (!record || record.sha256 !== inputs[index].sha256) {
        throw new Error('A prepared input differs from its validation manifest');
      }
    }
  }
  const report = {
    schemaVersion: 1,
    engineVersion: ENGINE_VERSION,
    profile: PROFILE,
    profileVersion: PROFILES[PROFILE].version,
    configuration: OPTIONS,
    scope: {
      dictionary: 'Agreement with a selected learner-reading convention and its syllable boundaries; not pronunciation accuracy or independent expert certification',
      corpora: 'Processing coverage and emitted issues on selected excerpts; not whole-canon coverage, language detection, or pronunciation accuracy',
      chants: 'Only entries with a separate pronunciation field are included; this report does not compare their differing traditional spellings',
      warningCounts: 'Counts of emitted issues, not unique linguistic mistakes; informational approximation notices are reported separately',
    },
    inputFiles: INPUT_FILES.map((name, index) => ({name, sha256: inputs[index].sha256, sizeBytes: inputs[index].sizeBytes})),
    sourceSnapshots: manifest === null ? null : manifest.sources.map(source => ({
      filename: source.filename, url: source.url, sha256: source.sha256, sizeBytes: source.sizeBytes,
    })),
    dictionary: dictionaryEvaluation(inputs[0].value),
    corpora: corpusEvaluation(inputs[1].value),
  };
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
}

main().catch(error => {
  process.stderr.write(JSON.stringify({error: error.message}) + '\n');
  process.exitCode = 1;
});
