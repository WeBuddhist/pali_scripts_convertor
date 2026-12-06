# Changelog

This branch carries the Dart/Flutter package (`pubspec.yaml`, `lib/`) next to the JavaScript package.

## Dart 1.3.0

- `Scripts.fr` and `Scripts.pt`: French and Portuguese pronunciation aids as lossy targets of `convertPali`. `convertPaliToPronunciation` is the language-neutral name of `convertPaliToVietnamese`; pass `profile: 'fr'` or `'pt'`. Engine 0.4.0.

## Dart 1.2.0

- `Scripts.vi` (`vi`): Vietnamese pronunciation is now a target of `convertPali`, used like any script code. It is marked as lossy and one-way: `lossyScripts` and `isLossyScript()` are new, and using `Scripts.vi` as the source throws.

## Dart 1.1.0

- Added `convertPaliToVietnamese()`: a Vietnamese pronunciation aid from Pali in any supported script, with the `vi-study` and `vi-chant` profiles. It is a port of the JavaScript engine 0.3.0 and is tested against readings produced by that engine.
- Repository links point to WeBuddhist.

## Dart 1.0.1

- Initial Dart package release with Flutter-compatible API.
- Added `convertPali()` and `Scripts` constants matching the JS package behavior.

## JavaScript 1.4.0

- `SCRIPTS.FR` and `SCRIPTS.PT` as lossy targets; `convertPaliToPronunciation`; engine 0.4.0.

## JavaScript 1.3.0

- `SCRIPTS.VI` as a lossy, one-way target of `convertPali`; new `LOSSY_SCRIPTS` and `isLossyScript()`.

## JavaScript 1.2.1

- `convertPaliToVietnamese`: Roman text containing a stray danda or foreign digit (`sabbadā. ॥3॥`) is no longer sent through the script converter.

## JavaScript 1.2.0

- The Vietnamese pronunciation engine now lives in this package, in `vietnamese/`: source, tests, command-line tool, demo and documentation.
- Engine 0.3.0: reads older edition styles of Roman text (`n' atthi`, `eva-m-esa`, `nâdhigacchati`, footnote markers) and reads `brahma` as `bram-ha`. Details in `vietnamese/CHANGELOG.md`.
- New command `pali-vi` for text files and JSONL records.

## JavaScript 1.1.0

- Added `convertPaliToVietnamese(text, options)`.
- `npm test` runs the tests; it used to call itself.
