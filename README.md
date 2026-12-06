# Pali Script Convertor

Convert Pali text between multiple scripts (Sinhala, Roman, Devanagari, Thai, Myanmar, Khmer, and more), and into a Vietnamese pronunciation aid for chanting and study.

## Install

```bash
npm install pali_script_convertor
```

For local development in this repository:

```bash
npm install
```

## Quick Start

```js
const { convertPali, SCRIPTS } = require("pali_script_convertor");

// Roman -> Sinhala
const sinhala = convertPali("buddho", SCRIPTS.SI, SCRIPTS.RO);
console.log(sinhala); // බුද්ධො

// Sinhala -> Roman
const roman = convertPali("බුද්ධො", SCRIPTS.RO, SCRIPTS.SI);
console.log(roman); // Buddho
```

## API

### `convertPali(text, toScript, fromScript?)`

Converts Pali text into the target script.

- `text` (`string`): Input text.
- `toScript` (`string`): Target script code from `SCRIPTS`.
- `fromScript` (`string`, optional): Source script code from `SCRIPTS`.
  - If omitted, source script is auto-detected from the text.

Returns:
- Converted string in `toScript`.

Throws:
- `TypeError` if `text` is not a string.
- `Error` if `toScript` or `fromScript` is unsupported.

## Supported Script Codes

Use `SCRIPTS` constants instead of hardcoding:

- `SCRIPTS.SI` -> `si` (Sinhala)
- `SCRIPTS.HI` -> `hi` (Devanagari)
- `SCRIPTS.RO` -> `ro` (Roman)
- `SCRIPTS.THAI` -> `th` (Thai)
- `SCRIPTS.LAOS` -> `lo` (Laos)
- `SCRIPTS.MY` -> `my` (Myanmar)
- `SCRIPTS.KM` -> `km` (Khmer)
- `SCRIPTS.BENG` -> `be` (Bengali)
- `SCRIPTS.ASSE` -> `as` (Assamese)
- `SCRIPTS.GURM` -> `gm` (Gurmukhi)
- `SCRIPTS.THAM` -> `tt` (Tai Tham)
- `SCRIPTS.GUJA` -> `gj` (Gujarati)
- `SCRIPTS.TELU` -> `te` (Telugu)
- `SCRIPTS.KANN` -> `ka` (Kannada)
- `SCRIPTS.MALA` -> `mm` (Malayalam)
- `SCRIPTS.BRAH` -> `br` (Brahmi)
- `SCRIPTS.TIBT` -> `tb` (Tibetan)
- `SCRIPTS.CYRL` -> `cy` (Cyrillic)

## More Examples

```js
const { convertPali, SCRIPTS } = require("pali_script_convertor");

// Auto-detect input script and convert to Roman
console.log(convertPali("නමෝ බුද්ධාය", SCRIPTS.RO));

// Roman -> Devanagari
console.log(convertPali("dhammo", SCRIPTS.HI, SCRIPTS.RO));

// Roman -> Thai
console.log(convertPali("saṅgha", SCRIPTS.THAI, SCRIPTS.RO));
```

## Vietnamese pronunciation

`convertPaliToVietnamese` writes Pali with Vietnamese spelling so a Vietnamese reader can pronounce it. It is a reading aid, not a translation and not a reversible script: several Pali sounds share one Vietnamese spelling.

```js
const { convertPaliToVietnamese, SCRIPTS } = require("pali_script_convertor");

// Roman input, traditional chanting style
convertPaliToVietnamese("Buddhaṃ saraṇaṃ gacchāmi", { profile: "vi-chant" }).phoneticText;
// Bút-thăng xá-rá-năng gắt-cha-mí

// Study style keeps the long-vowel marks (default profile)
convertPaliToVietnamese("Buddhaṃ saraṇaṃ gacchāmi").phoneticText;
// Bút-đam xa-ra-nam gát-chā-mi

// Any supported script: detected, romanised, then read
convertPaliToVietnamese("बुद्धं सरणं गच्छामि", { profile: "vi-chant" }).phoneticText;
// Bút-thăng xá-rá-năng gắt-cha-mí
```

### `convertPaliToVietnamese(text, options?)`

| Option | Values | Default | Meaning |
| --- | --- | --- | --- |
| `fromScript` | a `SCRIPTS` code | auto-detect | Source script. Roman input is read exactly as given. |
| `profile` | `"vi-study"`, `"vi-chant"` | `"vi-study"` | Study keeps `ā ī ū` and voiced `b d g`; chant uses `á í ú` for short open vowels and the traditional `bh → ph`, `dh → th`. |
| `mode` | `"strict"`, `"preview"` | `"strict"` | Strict returns no reading if any word cannot be read; preview marks such words as `⟦…⟧`. |
| `syllableSeparator` | `"-"`, `" "` | `"-"` | Separator between syllables of one word. |
| `niggahita` | `"profile"`, `"m"`, `"ng"` | `"profile"` | Reading of final `ṃ`. |
| `assimilateNiggahita` | boolean | `true` | Adapt `ṃ` to a following consonant in the same word. |
| `labialV` | `"v"`, `"glide"` | `"v"` | `"glide"` gives the traditional w-like `v`: `voa`, `toa`, `đoa`. |

It returns an object. The main fields:

- `phoneticText`: the reading, or `null` when a strict conversion is rejected.
- `previewText`: the reading with unreadable words marked.
- `romanText`: the Roman text that was read. `inputText` is what you passed in.
- `conversionStatus`: `"complete"`, `"partial"` or `"rejected"`.
- `issues` and `needsReview`: notes and warnings, each with a position in `romanText`.
- `alignment`: every output syllable with the source syllable it came from, for subtitles or highlighting.

Every result has `reviewStatus: "unreviewed"`. The readings follow published Vietnamese teaching tables, but no Vietnamese Pali teacher has reviewed the output yet.

The rules, with a source for each choice, are in [docs/vietnamese/MAPPING.md](docs/vietnamese/MAPPING.md) and [docs/vietnamese/SOURCES.md](docs/vietnamese/SOURCES.md). The engine in `vietnamese/engine.js` is built from [WeBuddhist/pali-vietnamese-pronunciation](https://github.com/WeBuddhist/pali-vietnamese-pronunciation), which also has a command-line tool, a browser demo and the full validation record. Change the rules there and rebuild with `npm run build:vietnamese`.

### Script support for Vietnamese

Sinhala, Devanagari, Thai, Lao, Myanmar, Khmer, Bengali, Gurmukhi, Gujarati, Telugu, Kannada, Malayalam, Brahmi and Cyrillic give the same reading as the Roman text in the tests. Assamese, Tai Tham and Tibetan do not yet romanise cleanly, so Vietnamese output from them is rejected or wrong; this is a limit of the script conversion for those three, not of the Vietnamese rules.

## Notes

- This package applies the same core conversion rules used in `demo.js`.
- For best results, use standard Pali spelling (especially in Roman with diacritics).
