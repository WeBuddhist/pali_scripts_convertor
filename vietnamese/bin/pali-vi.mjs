#!/usr/bin/env node
import { createReadStream } from 'node:fs';
import { mkdtemp, open, readFile, realpath, rename, rm, stat } from 'node:fs/promises';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { convertPaliToVietnamese, PROFILES } from '../src/index.js';

const HELP = `Pāli → Vietnamese reading aid

Usage:
  node bin/pali-vi.mjs [options] < input.txt
  node bin/pali-vi.mjs --input input.txt --output result.json
  node bin/pali-vi.mjs --jsonl --input corpus.jsonl --output corpus-with-cues.jsonl

Options:
  -i, --input PATH            Read UTF-8 text from PATH; - means stdin.
  -o, --output PATH           Write to PATH atomically; - means stdout.
      --profile ID           vi-study (default), vi-chant, fr or pt.
      --preview              Keep reviewable output for unsupported input.
      --plain                Emit the reading aid alone, instead of JSON.
      --jsonl                Convert one JSON object per nonblank input line.
      --text-field FIELD     JSONL source text property (default: pali).
      --id-field FIELD       Use this unchanged property in error messages.
      --syllable-separator S Separator between syllables (default: -).
      --niggahita VALUE      Reading for ṃ: profile (default), m, or ng.
      --no-nasal-assimilation Keep that ṃ reading before word-internal consonants.
      --labial-v VALUE       Reading for v: v (default), or glide for the traditional
                             w-like reading (va → voa, tvā → toa).
  -h, --help                 Show this help.

JSONL records retain all original fields and gain a pronunciation object.
An existing pronunciation property is an error, so it is never overwritten.
Output is withheld if a JSONL record is malformed or lacks a string text field.
Strictly rejected conversions are still recorded in JSON output.
With --plain, a rejected conversion produces no output.

Exit codes: 0 converted (including an explicit preview), 1 input/usage error,
2 one or more strict conversions rejected. All generated readings are unreviewed.
`;

function parseArguments(argv) {
  const options = {
    input: null,
    output: null,
    profile: 'vi-study',
    mode: 'strict',
    syllableSeparator: '-',
    niggahita: 'profile',
    assimilateNiggahita: true,
    labialV: 'v',
    plain: false,
    jsonl: false,
    textField: 'pali',
    idField: null,
    help: false,
  };
  const valueOptions = new Map([
    ['--input', 'input'], ['-i', 'input'],
    ['--output', 'output'], ['-o', 'output'],
    ['--profile', 'profile'], ['--text-field', 'textField'],
    ['--id-field', 'idField'], ['--syllable-separator', 'syllableSeparator'],
    ['--niggahita', 'niggahita'], ['--labial-v', 'labialV'],
  ]);
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (valueOptions.has(argument)) {
      if (index + 1 >= argv.length || argv[index + 1].startsWith('--')) {
        throw new Error(`${argument} requires a value.`);
      }
      options[valueOptions.get(argument)] = argv[++index];
    } else if (argument === '--preview') {
      options.mode = 'preview';
    } else if (argument === '--plain') {
      options.plain = true;
    } else if (argument === '--no-nasal-assimilation') {
      options.assimilateNiggahita = false;
    } else if (argument === '--jsonl') {
      options.jsonl = true;
    } else if (argument === '--help' || argument === '-h') {
      options.help = true;
    } else {
      throw new Error(`Unknown option: ${argument}. Use --help for usage.`);
    }
  }
  if (options.help) return options;
  const profiles = Object.values(PROFILES);
  if (!profiles.some((profile) => profile.id === options.profile)) {
    throw new Error(`Unknown profile: ${options.profile}. Available: ${profiles.map((profile) => profile.id).join(', ')}.`);
  }
  if (options.plain && options.jsonl) {
    throw new Error('--plain and --jsonl cannot be combined. JSONL needs its record structure.');
  }
  if (!['profile', 'm', 'ng'].includes(options.niggahita)) {
    throw new Error('--niggahita must be profile, m, or ng.');
  }
  if (!['v', 'glide'].includes(options.labialV)) {
    throw new Error('--labial-v must be v or glide.');
  }
  if (!options.textField || (options.idField !== null && !options.idField)) {
    throw new Error('JSONL property names cannot be empty.');
  }
  if (!options.jsonl && (options.textField !== 'pali' || options.idField !== null)) {
    throw new Error('--text-field and --id-field require --jsonl.');
  }
  if (options.input === '-') options.input = null;
  if (options.output === '-') options.output = null;
  return options;
}

async function assertDifferentPaths(input, output) {
  if (!input || !output) return;
  if (resolve(input) === resolve(output)) {
    throw new Error('Input and output must be different files. The input is never overwritten.');
  }
  // Resolve existing aliases too: symlinks and hardlinks can have different names.
  const [inputReal, outputReal, inputStat, outputStat] = await Promise.all([
    realpath(input),
    realpath(output).catch((error) => { if (error.code === 'ENOENT') return null; throw error; }),
    stat(input),
    stat(output).catch((error) => { if (error.code === 'ENOENT') return null; throw error; }),
  ]);
  if (inputReal === outputReal || (outputStat && inputStat.dev === outputStat.dev && inputStat.ino === outputStat.ino)) {
    throw new Error('Input and output refer to the same file, including through an alias.');
  }
}

class AtomicOutput {
  constructor(destination) {
    this.destination = destination ? resolve(destination) : null;
    this.directory = null;
    this.file = null;
    this.handle = null;
  }

  async start() {
    const parent = this.destination ? dirname(this.destination) : tmpdir();
    this.directory = await mkdtemp(join(parent, '.pali-vi-'));
    this.file = join(this.directory, 'output.tmp');
    this.handle = await open(this.file, 'wx');
  }

  async write(text) {
    await this.handle.writeFile(text, 'utf8');
  }

  async commit() {
    await this.handle.close();
    this.handle = null;
    if (this.destination) {
      await rename(this.file, this.destination);
    } else {
      for await (const chunk of createReadStream(this.file)) {
        if (!process.stdout.write(chunk)) await once(process.stdout, 'drain');
      }
    }
    await this.dispose();
  }

  async dispose() {
    if (this.handle) {
      await this.handle.close().catch(() => {});
      this.handle = null;
    }
    if (this.directory) {
      await rm(this.directory, { recursive: true, force: true });
      this.directory = null;
    }
  }
}

function conversionOptions(options) {
  return {
    profile: options.profile,
    mode: options.mode,
    syllableSeparator: options.syllableSeparator,
    niggahita: options.niggahita,
    assimilateNiggahita: options.assimilateNiggahita,
    labialV: options.labialV,
  };
}

function describeRecord(record, lineNumber, idField) {
  if (!idField || !Object.hasOwn(record, idField)) return `Line ${lineNumber}`;
  const id = JSON.stringify(record[idField]);
  return `Line ${lineNumber} (${idField}=${id.length > 120 ? `${id.slice(0, 117)}…` : id})`;
}

async function convertJsonLines(options, output) {
  const input = options.input ? createReadStream(options.input, { encoding: 'utf8' }) : process.stdin;
  const lines = createInterface({ input, crlfDelay: Infinity });
  let lineNumber = 0;
  let rejected = 0;
  try {
    for await (const rawLine of lines) {
      lineNumber += 1;
      const line = lineNumber === 1 ? rawLine.replace(/^\uFEFF/, '') : rawLine;
      if (!line.trim()) continue;
      let record;
      try {
        record = JSON.parse(line);
      } catch {
        throw new Error(`Line ${lineNumber}: invalid JSON. No output has been committed.`);
      }
      if (record === null || typeof record !== 'object' || Array.isArray(record)) {
        throw new Error(`Line ${lineNumber}: a JSON object is required. No output has been committed.`);
      }
      const context = describeRecord(record, lineNumber, options.idField);
      if (!Object.hasOwn(record, options.textField) || typeof record[options.textField] !== 'string') {
        throw new Error(`${context}: property ${JSON.stringify(options.textField)} must be a string. No output has been committed.`);
      }
      if (Object.hasOwn(record, 'pronunciation')) {
        throw new Error(`${context}: pronunciation already exists; refusing to overwrite it. No output has been committed.`);
      }
      const result = convertPaliToVietnamese(record[options.textField], conversionOptions(options));
      if (result.conversionStatus === 'rejected') rejected += 1;
      await output.write(`${JSON.stringify({ ...record, pronunciation: result })}\n`);
    }
  } finally {
    lines.close();
    if (options.input) input.destroy();
  }
  return rejected;
}

async function readText(input) {
  if (input) return readFile(input, 'utf8');
  process.stdin.setEncoding('utf8');
  let text = '';
  for await (const chunk of process.stdin) text += chunk;
  return text;
}

function reportPlainIssues(result) {
  for (const issue of result.issues) {
    process.stderr.write(`${issue.severity}: ${issue.code}: ${issue.message}\n`);
  }
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(HELP);
    return 0;
  }
  if (!options.input && process.stdin.isTTY) {
    throw new Error('Supply --input PATH or pipe UTF-8 text into stdin. Use --help for examples.');
  }
  await assertDifferentPaths(options.input, options.output);
  const output = new AtomicOutput(options.output);
  try {
    let rejected = 0;
    if (options.jsonl) {
      await output.start();
      rejected = await convertJsonLines(options, output);
    } else {
      const source = await readText(options.input);
      const result = convertPaliToVietnamese(source, conversionOptions(options));
      rejected = result.conversionStatus === 'rejected' ? 1 : 0;
      if (options.plain) reportPlainIssues(result);
      if (options.plain && rejected) {
        process.stderr.write('Conversion rejected. No plain-text output was written. Use JSON for review details or --preview for a marked preview.\n');
        return 2;
      }
      const text = options.plain ? (result.phoneticText ?? result.previewText) : JSON.stringify(result, null, 2);
      await output.start();
      await output.write(text.endsWith('\n') ? text : `${text}\n`);
    }
    await output.commit();
    if (rejected) {
      process.stderr.write(`${rejected} conversion${rejected === 1 ? '' : 's'} rejected; JSON retains the source and review details.\n`);
      return 2;
    }
    return 0;
  } finally {
    await output.dispose();
  }
}

main().then((exitCode) => { process.exitCode = exitCode; }).catch((error) => {
  process.stderr.write(`pali-vi: ${error.message}\n`);
  process.exitCode = 1;
});
