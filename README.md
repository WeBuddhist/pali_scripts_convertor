# Pali Script Convertor

Convert Pali text between multiple scripts (Sinhala, Roman, Devanagari, Thai, Myanmar, Khmer, and more), and into pronunciation aids for Vietnamese, French and Portuguese readers.

## Install

```bash
dart pub add pali_script_convertor
```

## Quick Start

```dart
import 'package:pali_script_convertor/pali_script_convertor.dart';

void main() {
  final sinhala = convertPali('buddho', Scripts.si, Scripts.ro);
  print(sinhala); // බුද්ධො

  final roman = convertPali('බුද්ධො', Scripts.ro, Scripts.si);
  print(roman); // Buddho
}
```

## API

### `convertPali(text, toScript, fromScript?)`

Converts Pali text into the target script.

- `text` (`String`): Input text.
- `toScript` (`String`): Target script code from `Scripts`, including the lossy `Scripts.vi`.
- `fromScript` (`String`, optional): Source script code from `Scripts`.
  - If omitted, source script is auto-detected from the text.

Returns:
- Converted string in `toScript`.

Throws:
- `ArgumentError` if `toScript` or `fromScript` is unsupported.

## Supported Script Codes

Use `Scripts` constants instead of hardcoding:

- `Scripts.si` -> `si` (Sinhala)
- `Scripts.hi` -> `hi` (Devanagari)
- `Scripts.ro` -> `ro` (Roman)
- `Scripts.thai` -> `th` (Thai)
- `Scripts.laos` -> `lo` (Laos)
- `Scripts.my` -> `my` (Myanmar)
- `Scripts.km` -> `km` (Khmer)
- `Scripts.beng` -> `be` (Bengali)
- `Scripts.asse` -> `as` (Assamese)
- `Scripts.gurm` -> `gm` (Gurmukhi)
- `Scripts.tham` -> `tt` (Tai Tham)
- `Scripts.guja` -> `gj` (Gujarati)
- `Scripts.telu` -> `te` (Telugu)
- `Scripts.kann` -> `ka` (Kannada)
- `Scripts.mala` -> `mm` (Malayalam)
- `Scripts.brah` -> `br` (Brahmi)
- `Scripts.tibt` -> `tb` (Tibetan)
- `Scripts.cyrl` -> `cy` (Cyrillic)

These are **lossless**: each is a different way of writing the same Pali letters, so text can be converted in either direction.

### Lossy targets

- `Scripts.vi` -> `vi` (Vietnamese pronunciation)
- `Scripts.fr` -> `fr` (French pronunciation)
- `Scripts.pt` -> `pt` (Portuguese pronunciation, for Brazil and Portugal)

A lossy target is a reading aid, not a script. It respells Pali so a reader of that language says it correctly, and several Pali sounds share one spelling, so the result cannot be converted back. These codes work as `toScript` only; using one as `fromScript` throws an `ArgumentError`. `lossyScripts` lists these codes and `isLossyScript(code)` tests one.

```dart
convertPali('Buddhaṃ saraṇaṃ gacchāmi', Scripts.vi);        // Bút-thăng xá-rá-năng gắt-cha-mí
convertPali('बुद्धं सरणं गच्छामि', Scripts.vi, Scripts.hi); // Bút-thăng xá-rá-năng gắt-cha-mí
convertPali('Buddhaṃ saraṇaṃ gacchāmi', Scripts.fr);        // Boud-dʰang sa-ra-nang gat-tchʰâ-mi
convertPali('Buddhaṃ saraṇaṃ gacchāmi', Scripts.pt);        // Bud-dʰam sa-ra-nam gat-tchʰaa-mi
```

In French and Portuguese, `ʰ` marks an aspirated consonant (a breath after it), because `ph`, `th` and `ch` already mean other sounds in those languages.

## More Examples

```dart
import 'package:pali_script_convertor/pali_script_convertor.dart';

void main() {
  // Auto-detect input script and convert to Roman
  print(convertPali('නමෝ බුද්ධාය', Scripts.ro));

  // Roman -> Devanagari
  print(convertPali('dhammo', Scripts.hi, Scripts.ro));

  // Roman -> Thai
  print(convertPali('saṅgha', Scripts.thai, Scripts.ro));
}
```

## French and Portuguese pronunciation

`convertPali(text, Scripts.fr)` and `convertPali(text, Scripts.pt)` return the reading as a string. For warnings, syllable alignment and options, use `convertPaliToPronunciation(text, profile: 'fr')` or `'pt'`; it takes the same named arguments and returns the same `VietnameseResult` as `convertPaliToVietnamese` below.

| Pali | French | Portuguese |
| --- | --- | --- |
| `u`, `ū` | `ou`, `oû` | `u`, `uu` |
| `ā`, `ī` | `â`, `î` | `aa`, `ii` |
| `e`, `o` | `é`, `ô` | `ê`, `ô` |
| `c`, `j` | `tch`, `dj` | `tch`, `dj` |
| `ñ` | `gn` | `nh` |
| `kh`, `th`, `ph`, `bh` … | `kʰ`, `tʰ`, `pʰ`, `bʰ` … | the same |
| final `ṃ` | `ng` | `m` |
| `v` | `v`, or `w` with `labialV: 'glide'` | the same |

The rules follow the pronunciation notes of a French chanting book and of Brazilian and Portuguese sources; see [section 7 of the mapping](vietnamese/MAPPING.md). One Portuguese profile serves both countries. No French- or Portuguese-speaking Pali teacher has reviewed these readings.

## Vietnamese pronunciation

`convertPali(text, Scripts.vi)` is the short way: it returns a string in the traditional chanting style, and keeps any word it cannot read as written. `convertPaliToVietnamese` is the full version, with a choice of style, warnings and syllable alignment. Both write Pali with Vietnamese spelling so a Vietnamese reader can pronounce it. It is a reading aid, not a translation and not a reversible script: several Pali sounds share one Vietnamese spelling.

```dart
import 'package:pali_script_convertor/pali_script_convertor.dart';

void main() {
  // Roman input, traditional chanting style
  print(convertPaliToVietnamese('Buddhaṃ saraṇaṃ gacchāmi', profile: 'vi-chant').phoneticText);
  // Bút-thăng xá-rá-năng gắt-cha-mí

  // Study style keeps the long-vowel marks (default profile)
  print(convertPaliToVietnamese('Buddhaṃ saraṇaṃ gacchāmi').phoneticText);
  // Bút-đam xa-ra-nam gát-chā-mi

  // Any supported script: detected, romanised, then read
  print(convertPaliToVietnamese('बुद्धं सरणं गच्छामि', profile: 'vi-chant').phoneticText);
  // Bút-thăng xá-rá-năng gắt-cha-mí
}
```

### `convertPaliToVietnamese(text, {...})`

| Named argument | Values | Default | Meaning |
| --- | --- | --- | --- |
| `fromScript` | a `Scripts` code | auto-detect | Source script. Roman input is read exactly as given. |
| `profile` | `'vi-study'`, `'vi-chant'`, `'fr'`, `'pt'` | `'vi-study'` | Study keeps `ā ī ū` and voiced `b d g`; chant uses `á í ú` for short open vowels and the traditional `bh → ph`, `dh → th`. |
| `mode` | `'strict'`, `'preview'` | `'strict'` | Strict returns a null `phoneticText` if any word cannot be read; preview marks such words as `⟦…⟧`. |
| `syllableSeparator` | `'-'`, `' '` | `'-'` | Separator between syllables of one word. |
| `niggahita` | `'profile'`, `'m'`, `'ng'` | `'profile'` | Reading of final `ṃ`. |
| `assimilateNiggahita` | `bool` | `true` | Adapt `ṃ` to a following consonant in the same word. |
| `labialV` | `'v'`, `'glide'` | `'v'` | `'glide'` gives the traditional w-like `v`: `voa`, `toa`, `đoa`. |

It returns a `VietnameseResult`:

- `phoneticText`: the reading, or `null` when a strict conversion is rejected.
- `previewText`: the reading with unreadable words marked.
- `romanText`: the Roman text that was read. `inputText` is what you passed in.
- `conversionStatus`: `complete`, `partial` or `rejected`.
- `issues` and `needsReview`: notes and warnings, each with a code-point range in `normalizedText`.
- `alignment`: every output syllable with the source syllable it came from, for subtitles or highlighting.

Throws `ArgumentError` for an unknown profile, mode, option value or script.

`reviewStatus` is always `unreviewed`. The readings follow published Vietnamese teaching tables, but no Vietnamese Pali teacher has reviewed the output yet.

The Dart code in `lib/vietnamese.dart` is a port of the JavaScript engine in `vietnamese/src/` (engine 0.4.0). `test/vietnamese_golden.json` holds readings produced by the JavaScript engine, and `dart test` requires the Dart port to match every one of them. The rules, with a source for each choice, are in [vietnamese/MAPPING.md](vietnamese/MAPPING.md). After changing the JavaScript engine, regenerate the golden file with `node tool/build_vietnamese_golden.mjs` and update the port until the tests pass.

Two differences from the JavaScript result: the Dart result has no per-phoneme feature or rule-identifier metadata, and input is expected in composed Unicode (the port composes the Pali letters itself, not arbitrary text).

### Script support for Vietnamese

Sinhala, Devanagari, Thai, Lao, Myanmar, Khmer, Bengali, Gurmukhi, Gujarati, Telugu, Kannada, Malayalam, Brahmi and Cyrillic give the same reading as the Roman text in the JavaScript tests. Assamese, Tai Tham and Tibetan do not yet romanise cleanly, so Vietnamese output from them is rejected or wrong.

## Notes

- This package applies the same core conversion rules used in `demo.js`.
- For best results, use standard Pali spelling (especially in Roman with diacritics).
