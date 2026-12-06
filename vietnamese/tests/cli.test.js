import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, link } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const cliPath = fileURLToPath(new URL('../bin/pali-vi.mjs', import.meta.url));
const validPali = 'Namo tassa bhagavato arahato sammāsambuddhassa.';
const invalidPali = 'Namo बुद्ध';

function run(args = [], input = '') {
  return spawnSync(process.execPath, [cliPath, ...args], { input, encoding: 'utf8', timeout: 15000 });
}

async function withTemporaryDirectory(fn) {
  const directory = await mkdtemp(join(tmpdir(), 'pali-vi-cli-test-'));
  try { await fn(directory); } finally { await rm(directory, { recursive: true, force: true }); }
}

test('CLI reads stdin and returns a source-preserving structured record', () => {
  const result = run([], validPali);
  assert.equal(result.status, 0, result.stderr);
  const record = JSON.parse(result.stdout);
  assert.equal(record.sourceText, validPali);
  assert.equal(record.profile, 'vi-study');
  assert.equal(record.conversionStatus, 'complete');
  assert.equal(record.reviewStatus, 'unreviewed');
  assert.equal(record.offsetUnit, 'unicode_code_point');
  assert.ok(record.phoneticText.length > 0);
  assert.ok(Array.isArray(record.alignment));
});

test('CLI applies the selected profile and can emit plain text', () => {
  const structured = run(['--profile', 'vi-chant'], validPali);
  assert.equal(structured.status, 0, structured.stderr);
  assert.equal(JSON.parse(structured.stdout).profile, 'vi-chant');
  const plain = run(['--plain', '--profile', 'vi-chant'], validPali);
  assert.equal(plain.status, 0, plain.stderr);
  assert.ok(plain.stdout.trim().length > 0);
  assert.ok(!plain.stdout.trimStart().startsWith('{'));
});

test('CLI carries explicit nasal settings into its reproducible configuration', () => {
  const result = run(['--niggahita', 'm', '--no-nasal-assimilation'], 'Buddhaṃ');
  assert.equal(result.status, 0, result.stderr);
  const configuration = JSON.parse(result.stdout).configuration;
  assert.equal(configuration.niggahita, 'm');
  assert.equal(configuration.assimilateNiggahita, false);
  assert.equal(configuration.boundaryPolicy, 'within-word-only');
});

test('JSONL preserves original properties, typed IDs and source text', () => {
  const records = [
    { uid: 'dn1:1', text: validPali, metadata: { tags: ['test'], reviewed: false } },
    { uid: 7, text: 'Buddhaṃ saraṇaṃ gacchāmi.', note: null },
  ];
  const input = records.map((record) => JSON.stringify(record)).join('\n') + '\n';
  const result = run(['--jsonl', '--text-field', 'text', '--id-field', 'uid'], input);
  assert.equal(result.status, 0, result.stderr);
  const output = result.stdout.trim().split('\n').map((line) => JSON.parse(line));
  assert.equal(output.length, records.length);
  for (let index = 0; index < records.length; index += 1) {
    const { pronunciation, ...original } = output[index];
    assert.deepEqual(original, records[index]);
    assert.equal(pronunciation.sourceText, records[index].text);
    assert.equal(pronunciation.reviewStatus, 'unreviewed');
  }
});

test('JSONL never overwrites an existing pronunciation field', () => {
  const result = run(['--jsonl'], JSON.stringify({ pali: validPali, pronunciation: { retained: true } }));
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /pronunciation already exists/);
});

test('malformed JSONL does not partially overwrite an output file', async () => {
  await withTemporaryDirectory(async (directory) => {
    const inputPath = join(directory, 'input.jsonl');
    const outputPath = join(directory, 'output.jsonl');
    await writeFile(inputPath, `${JSON.stringify({ pali: validPali })}\n{broken\n`, 'utf8');
    await writeFile(outputPath, 'retain existing output\n', 'utf8');
    const result = run(['--jsonl', '--input', inputPath, '--output', outputPath]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Line 2: invalid JSON/);
    assert.equal(await readFile(outputPath, 'utf8'), 'retain existing output\n');
  });
});

test('malformed JSONL is also withheld from stdout', () => {
  const input = `${JSON.stringify({ pali: validPali })}\n${JSON.stringify({ pali: 4 })}\n`;
  const result = run(['--jsonl'], input);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Line 2/);
});

test('file conversion writes a separate output and preserves its input', async () => {
  await withTemporaryDirectory(async (directory) => {
    const inputPath = join(directory, 'input.txt');
    const outputPath = join(directory, 'output.json');
    await writeFile(inputPath, validPali, 'utf8');
    const result = run(['--input', inputPath, '--output', outputPath]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '');
    assert.equal(await readFile(inputPath, 'utf8'), validPali);
    assert.equal(JSON.parse(await readFile(outputPath, 'utf8')).sourceText, validPali);
  });
});

test('CLI rejects the same file and a hardlink alias as output', async () => {
  await withTemporaryDirectory(async (directory) => {
    const inputPath = join(directory, 'input.txt');
    const aliasPath = join(directory, 'alias.txt');
    await writeFile(inputPath, validPali, 'utf8');
    const same = run(['--input', inputPath, '--output', inputPath]);
    assert.equal(same.status, 1);
    await link(inputPath, aliasPath);
    const alias = run(['--input', inputPath, '--output', aliasPath]);
    assert.equal(alias.status, 1);
    assert.equal(await readFile(inputPath, 'utf8'), validPali);
    assert.equal(await readFile(aliasPath, 'utf8'), validPali);
  });
});

test('strict rejection remains a JSON record, but emits no plain output', () => {
  const structured = run([], invalidPali);
  assert.equal(structured.status, 2, structured.stderr);
  assert.equal(JSON.parse(structured.stdout).conversionStatus, 'rejected');
  const plain = run(['--plain'], invalidPali);
  assert.equal(plain.status, 2, plain.stderr);
  assert.equal(plain.stdout, '');
});

test('JSONL keeps rejected records and returns a nonzero status', () => {
  const input = [{ id: 1, pali: validPali }, { id: 2, pali: invalidPali }].map(JSON.stringify).join('\n');
  const result = run(['--jsonl'], input);
  assert.equal(result.status, 2, result.stderr);
  const records = result.stdout.trim().split('\n').map(JSON.parse);
  assert.deepEqual(records.map((record) => record.id), [1, 2]);
  assert.equal(records[1].pronunciation.conversionStatus, 'rejected');
});

test('explicit preview is available for unsupported text', () => {
  const result = run(['--preview'], invalidPali);
  assert.equal(result.status, 0, result.stderr);
  const record = JSON.parse(result.stdout);
  assert.equal(record.conversionStatus, 'partial');
  assert.ok(record.previewText.length > 0);
  assert.equal(record.reviewStatus, 'unreviewed');
});

test('CLI explains usage errors and supports help without input', () => {
  assert.equal(run(['--help']).status, 0);
  assert.match(run(['--help']).stdout, /--jsonl/);
  assert.equal(run(['--unknown'], validPali).status, 1);
  assert.equal(run(['--profile', 'absent'], validPali).status, 1);
  assert.equal(run(['--plain', '--jsonl'], validPali).status, 1);
});
