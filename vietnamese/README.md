# Pāli → Vietnamese pronunciation engine

**Engine 0.4.0 — four documented reading profiles: Vietnamese study and chant, French and Portuguese.** The folder is still called `vietnamese/` because that is where the engine started. This folder is the source of the Vietnamese pronunciation feature of [`pali_script_convertor`](../README.md). Most users only need `convertPaliToVietnamese` from the package; this page documents the engine itself, its command-line tool and its demo.

Input is Unicode Roman Pāli. Output is a Vietnamese pronunciation aid, with the original text, syllable alignment, phoneme features, rule identifiers and review issues retained. This package does not translate meaning. It works on the actual input words, including their endings; it does not replace them with dictionary lemmas.

The engine is written as ES modules in `src/` and built into `dist/engine.cjs`, which the package loads. It has **no runtime dependencies**. It runs in Node and modern browsers. A command-line tool handles text and JSONL records. The standalone `demo.html` includes the engine and runs locally without a server or internet connection.

The profiles are researched approximations, not teacher-certified transcriptions. Read [MAPPING.md](MAPPING.md) for the full mapping and [docs/SOURCES.md](docs/SOURCES.md) for primary sources. [docs/VALIDATION.md](docs/VALIDATION.md) records what was tested and what the measurements establish.

Changes and contributions are documented in [CHANGELOG.md](CHANGELOG.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Try it

Open **demo.html** in a modern browser. Paste Roman Pāli, choose a profile and press **Convert**. The result and source remain side by side. Export JSON to retain alignment and review information.

To work on the engine, import the module directly:

```js
import { convertPaliToVietnamese } from './src/index.js';

const result = convertPaliToVietnamese('Buddhaṃ saraṇaṃ gacchāmi.', {
  profile: 'vi-chant'
});

console.log(result.phoneticText);
// Bút-thăng xá-rá-năng gắt-cha-mí.

console.log(result.reviewStatus);
// unreviewed
```

Elided words and the traditional w-like reading of `v` are supported:

```js
convertPaliToVietnamese('n’atthi me saraṇaṃ aññaṃ', { profile: 'vi-chant' }).phoneticText;
// nắt-thí mê xá-rá-năng anh-nhăng

convertPaliToVietnamese('katvā dvāraṃ vandāmi', { profile: 'vi-chant', labialV: 'glide' }).phoneticText;
// cắt-voa đoa-răng voăn-đa-mí
```

The default study profile keeps long-vowel marks:

```js
convertPaliToVietnamese('bhikkhu dukkha mettā').phoneticText;
// bích-khu đúc-kha mết-tā
```

TypeScript declarations for the engine are in `index.d.ts`.

## Choose a profile

| Profile | Intended use | Decisions |
| --- | --- | --- |
| `vi-study` (default) | Studying the source with a Vietnamese reading aid | Retains `ā ī ū`; uses learner-style consonant cues; default final `ṃ → m`. |
| `vi-chant` | A consistent traditional-style chanting aid | Uses short-open-vowel cues `á í ú`, plain long vowels, traditional `bh → ph`, `dh → th`, `j/jh → ch`; coda `ñ → nh`, coda `l → n`; default final `ṃ → ng`. |

These are distinct conventions. Neither should be described as the one universal Vietnamese pronunciation of Pāli. `vi-study` is the recommended starting point when preserving written vowel length is important. The chanting profile should be selected with the community that will recite the text.

The study rules are informed by PaliDict's existing learner readings; the chanting rules draw on Hộ Pháp and other Vietnamese Pāli instruction. This implementation deliberately changes several observed conventions, such as writing Pāli `g+i` as `ghi` so it is not confused with the Vietnamese `gi` cue for `j`. It also keeps `ṭ → t` with retroflex metadata instead of adopting PaliDict's `tr` spelling. It is not an exact reimplementation of a database generator.

Read the profile legend. Ordinary Vietnamese `ph`, for example, does not by itself instruct a reader to make the Pāli aspirated `p` sound. The original and phoneme metadata retain the distinctions that the display approximates. The long `ī/ū` of closed syllables can be visually indistinguishable from short vowels in chant mode, including nasal and glide codas; such cases receive an information issue.

## Command line

Use Node 20 or newer. Node 22 was used for the recorded verification. No dependency installation is required to use the commands below from this `vietnamese/` directory. When the package is installed from npm, the same tool is available as `pali-vi`.

```bash
node bin/pali-vi.mjs --input input.txt --profile vi-chant --plain --output pronunciation.txt
node bin/pali-vi.mjs --input input.txt --output pronunciation.json
node bin/pali-vi.mjs --help
```

The default JSON result includes the original source, output, alignment and all issues. Plain output contains only the pronunciation string, with a final newline added if absent; issues are written to stderr. Strict rejection withholds plain output entirely. Input and output cannot refer to the same file. An explicitly specified existing output file is replaced only after conversion completes.

For a corpus, use one source segment per JSONL record:

```json
{"id":"example:1","pali":"Namo tassa bhagavato.","edition":"your-pinned-edition"}
{"id":"example:2","pali":"Buddhaṃ saraṇaṃ gacchāmi."}
```

```bash
node bin/pali-vi.mjs --jsonl --input corpus.jsonl --output corpus-with-cues.jsonl --profile vi-chant --id-field id
```

Every original field remains intact and a `pronunciation` object is added. Use `--text-field text` if your source string is in a property named `text`. The tool refuses to overwrite an existing `pronunciation` property. Malformed records withhold the output file; a strictly rejected Pāli segment is still recorded in JSON with its source and issues.

Exit codes: `0` for completed conversion or an explicitly requested preview; `1` for usage, I/O or record-structure errors; `2` when at least one strict conversion is rejected. JSONL stdout is spooled until all records have been parsed, so it is not a live streaming progress interface. A large corpus may need substantial temporary disk space for its detailed alignment output.

Feed **plain Pāli text** to the engine. Parse XML/HTML and distinguish titles, body text, notes, variants and editorial expansions in your source adapter first. The converter does not guess which markup or prose is meant to be chanted.

## API options

```js
const result = convertPaliToVietnamese(text, {
  profile: 'vi-study',          // vi-study | vi-chant
  mode: 'strict',               // strict | preview
  syllableSeparator: '-',       // punctuation/spaces, or ''
  niggahita: 'profile',         // profile | m | ng
  assimilateNiggahita: true,    // within the same written word only
  labialV: 'v'                  // v | glide (va → voa, tvā → toa)
});
```

Unknown profile names, unknown option keys and invalid option types are rejected. An unsupported profile never silently falls back to another script or convention.

`niggahita` selects the fallback spelling of `ṃ`. When assimilation is enabled, a following consonant in the same word can select a homorganic nasal cue. A following word or a display wrap does not alter this choice. **Place record/chunk boundaries between complete words.** Splitting inside a word changes its context: `saṃkha` cannot be converted as separate `saṃ` and `kha` calls with equivalent results. To use `ng` consistently, set `niggahita:'ng'` and `assimilateNiggahita:false`.

`labialV: 'glide'` selects the w-like reading of `v` that Vietnamese chanting books write as `voa`, `quê` or `toa`. It uses the Vietnamese medial-glide spellings `oa`, `uê`, `uy` (`va → voa`, `ve → vuê`, `vi → vuy`, `tvā → toa`, `dve → đuê`); before `o` and `u` the letter `v` stays. The default keeps a plain `v`. In every configuration `kv` is spelled `qu`.

The corresponding CLI flags are `--niggahita ng`, `--no-nasal-assimilation` and `--labial-v glide`. The full effective configuration is saved in every result. Cache by the source text, configuration, engine version and profile version.

### Errors, previews and review

In strict mode, an unsupported letter or a sequence that cannot be syllabified returns `conversionStatus:'rejected'` and `phoneticText:null`. `previewText` still shows the supported words and encloses unresolved source words in `⟦…⟧`. Preview mode returns that marked text as a partial reading.

Warnings indicate unusual clusters, codas with no Vietnamese spelling (`h`, `r`, `v`) or source spelling that needs review. The ordinary Pāli conjuncts (`ndr`, `ntv`, `sm`, `mh`, `ñh`, `yh`, `ly`, `tv`, `dv`, `by`, `br` and the like) and sandhi-final `m d n t r` do not raise warnings. Information issues explain expected losses or profile conventions. A result can be `complete` while carrying warnings: complete means the engine accounted for the text, not that it settled its pronunciation.

**Every result has `reviewStatus:'unreviewed'`.** The engine never claims human approval. `needsReview` is a convenience flag for warning/error issues; `false` does not mean a teacher has checked the text.

## Other scripts

The engine reads Roman Pāli only. The parent package romanises Devanagari, Sinhala, Thai, Myanmar, Khmer and other scripts first:

```js
const { convertPaliToVietnamese } = require('pali_script_convertor');
convertPaliToVietnamese('बुद्धं सरणं गच्छामि', { profile: 'vi-chant' }).phoneticText;
// Bút-thăng xá-rá-năng gắt-cha-mí
```

Fourteen scripts give the same reading as the Roman text; Assamese, Tai Tham and Tibetan do not yet romanise cleanly.

## Source and output alignment

All offsets are **Unicode code-point offsets**, with an inclusive start and exclusive end. They are not JavaScript UTF-16 indices or UTF-8 byte positions. Use `Array.from(text).slice(start,end).join('')` when extracting a span in JavaScript.

* `sourceText` is the untouched input.
* `normalizedText` is the NFC processing view, with the explicit spelling aliases `ṁ ŋ → ṃ` and the circumflex vowels of older editions (`â → ā`, `î → ī`, `û → ū`, `ê → e`, `ô → o`).
* An apostrophe after an elided vowel (`n’atthi`, `n' atthi`, `tatr’ime`) and an editorial hyphen (`eva-m-esa`) are read through: the syllable's source range covers it and the output omits it. A quotation mark after a vowel or `ṃ` (`sutaṃ’ti`) stays a separator.
* `normalizationSpans` maps that processing view back to raw input. `normalizationChanges` distinguishes canonical composition from the spelling alias.
* `alignment` links normalized-source and raw-source ranges to output ranges. A `syllable-separator` has an empty source range because it is formatting introduced by the renderer.
* Output positions always refer to `previewText`, as declared by `alignmentText`. When conversion succeeds, `phoneticText` and `previewText` are equal.
* `features.phonemes` retains source consonants, aspiration, conventional place categories and roles. Vowel quantity is recorded separately from closure.

The maps are intended for text highlighting and review. They are not audio timestamps. Keep a separately reviewed audio alignment for synchronized chanting.

The normalizer preserves original case. The renderer retains title case and all-uppercase words; irregular mixed-case words are rendered according to the profile's normal case with their untouched source available.

## What is included

| File or directory | Purpose |
| --- | --- |
| `src/pali.js` | NFC/source mapping, grapheme parsing and conservative syllabification. |
| `src/profiles.js` | Versioned pronunciation profiles and source phoneme features. |
| `src/index.js` | Rendering, alignment, issues and public API. |
| `dist/engine.cjs` | Generated CommonJS build of `src/`, loaded by the package's `index.js`. |
| `index.d.ts` | TypeScript declarations. |
| `bin/pali-vi.mjs` | UTF-8 text and JSONL CLI. |
| `demo.html` | Self-contained offline demonstration. |
| `demo.template.html`, `scripts/build-demo.mjs` | Demo source and reproducible bundle build. |
| `tests/` | Reference cases, alignment invariants, CLI and demo checks. |
| `scripts/compare-chant-reference.mjs` | Syllable-level comparison with published Vietnamese chant readings. |
| `MAPPING.md`, `docs/` | Mapping specification, evidence and validation limits. |

After changing anything in `src/`, rebuild and test from the package root:

```bash
npm run build:vietnamese   # src/ → dist/engine.cjs and demo.html
npm test
```

## Applying it to the Tipiṭaka

Choose and pin a source edition. Keep work/segment IDs and source revisions in your JSONL records, and create an inventory of all intended Vinaya, Sutta and Abhidhamma works. Process one source segment per record so source references and review decisions remain manageable.

After generation, report source coverage, rejected segments, warnings and human review separately. Examine frequent warning patterns and samples from every collection. A successful batch run is evidence of processing coverage; it is not proof of pronunciation accuracy.

This release supplies the converter and batch interface. It does not contain a full converted canon, an expert-approved exception database, a review-management service or audio. Syllabification of unusual clusters is conservative and flagged. There is no automatic correction of missing macrons, legacy spellings, source typos or abbreviated canonical passages.

For a new teaching convention, change or add an explicitly named profile, update its version, add independently reviewed examples and regenerate affected outputs. The current API does not accept arbitrary unreviewed mapping objects or silently apply dictionary-word overrides. Keep human approvals outside the generated records, keyed to the exact source/output and version.

## Prior converter work

The inspected `@pnfo/pali-converter` supports useful Pāli script conversions but has no Vietnamese phonetic target. Its Roman output is Roman Pāli. This engine supplies the Vietnamese reading layer. Input in another script is romanised first by the parent package's `convertPali`; `convertPaliToVietnamese` in the package does both steps.

Existing Vietnamese attempts informed the work: PaliDict has automatically generated learner readings; Vietnamese chanting books and the `kinh-pali` reader have written pronunciation lines; Pāḷi Path advertises Vietnamese phonetics in guided chants. The reusable public generator behind those readings was not verified during this research. See the source notes for the exact scope of what was inspected.

## License and scope

The engine code in this folder is MIT-licensed (see `LICENSE`); the parent package is ISC. No pnfo code, external dictionary database, chanting corpus or recording is bundled. Corpus and reference-data permissions remain separate from the implementation's license. All source choices and pronunciation approximations are documented so a Vietnamese Pāli reviewer can improve them without replacing the whole application.
