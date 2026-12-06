#!/usr/bin/env node
/**
 * Compare converter output with published Vietnamese pronunciation lines.
 *
 * Input: a JSON array of {original, pronunciation} records, such as the public
 * kinh-pali reader's content-1.json. The data is NOT bundled; pass its path.
 * Lines whose syllable counts differ are skipped (the reference interleaves
 * prose and has typos), so this measures agreement on aligned syllables only.
 * The reference is internally inconsistent: treat the result as a compatibility
 * indicator and a source of review cases, never as an accuracy score.
 *
 *   node scripts/compare-chant-reference.mjs --input content-1.json [--profile vi-chant] [--labial-v glide] [--top 40]
 */
import { readFile } from 'node:fs/promises';
import { convertPaliToVietnamese } from '../src/index.js';

const args = process.argv.slice(2);
const arg = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const input = arg('--input');
if (!input) { console.error('Usage: compare-chant-reference.mjs --input <content.json> [--profile vi-chant] [--top N]'); process.exit(1); }
const profile = arg('--profile', 'vi-chant');
const top = Number(arg('--top', '30'));
const labialV = arg('--labial-v', 'v');

const lines = html => String(html ?? '').split(/<br\s*\/?>/i).map(s => s.replace(/<[^>]*>/g, ' ').trim()).filter(Boolean);
const syllables = text => text.normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}]+/u).filter(Boolean);
const bare = s => s.normalize('NFD').replace(/[̀-̣̉̄]/g, '').normalize('NFC'); // drop tones/macron, keep ă â ê ô ơ ư
const skeleton = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

const records = JSON.parse(await readFile(input, 'utf8'));
let lineCount = 0, aligned = 0, total = 0, exact = 0, toneless = 0, skel = 0;
const diffs = new Map();
for (const record of records) {
  const pali = lines(record.original), vi = lines(record.pronunciation);
  if (!vi.length || pali.length !== vi.length) continue;
  for (let i = 0; i < pali.length; i++) {
    lineCount++;
    const result = convertPaliToVietnamese(pali[i], { profile, mode: 'preview', syllableSeparator: ' ', labialV });
    const ours = syllables(result.previewText.replace(/⟦[^⟧]*⟧/g, ' '));
    const theirs = syllables(vi[i]);
    if (!ours.length || ours.length !== theirs.length) continue;
    aligned++;
    ours.forEach((syllable, j) => {
      total++;
      if (syllable === theirs[j]) exact++;
      if (bare(syllable) === bare(theirs[j])) toneless++;
      if (skeleton(syllable) === skeleton(theirs[j])) skel++;
      else { const key = `${skeleton(syllable)} → ${skeleton(theirs[j])}`; diffs.set(key, (diffs.get(key) ?? 0) + 1); }
    });
  }
}
const pct = n => total ? `${(100 * n / total).toFixed(1)}%` : 'n/a';
console.log(JSON.stringify({ profile, labialV, lines: lineCount, alignedLines: aligned, syllables: total,
  exact: pct(exact), ignoringToneMarks: pct(toneless), lettersOnly: pct(skel) }, null, 2));
console.log(`Most frequent letter-level differences (ours → reference):`);
for (const [key, n] of [...diffs].sort((a, b) => b[1] - a[1]).slice(0, top)) console.log(`${String(n).padStart(5)}  ${key}`);
