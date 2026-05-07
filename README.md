# Pali Script Convertor

Convert Pali text between multiple scripts (Sinhala, Roman, Devanagari, Thai, Myanmar, Khmer, and more).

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
- `toScript` (`String`): Target script code from `Scripts`.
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

## Notes

- This package applies the same core conversion rules used in `demo.js`.
- For best results, use standard Pali spelling (especially in Roman with diacritics).
