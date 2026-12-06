# Changelog

## 1.4.0

- `SCRIPTS.FR` (`fr`) and `SCRIPTS.PT` (`pt`): French and Portuguese pronunciation aids as lossy targets of `convertPali`. Portuguese is one profile for Brazil and Portugal.
- `convertPaliToPronunciation` is the language-neutral name of `convertPaliToVietnamese`; pass `profile: "fr"`, `"pt"`, `"vi-chant"` or `"vi-study"`. `PRONUNCIATION_PROFILES` lists them.
- Engine 0.4.0.

## 1.3.0

- `SCRIPTS.VI` (`vi`): Vietnamese pronunciation is now a target of `convertPali`, used like any script code. It is marked as lossy and one-way: `LOSSY_SCRIPTS` and `isLossyScript()` are new, and using `SCRIPTS.VI` as the source throws.

## 1.2.1

- `convertPaliToVietnamese`: Roman text containing a stray danda or foreign digit (`sabbadā. ॥3॥`) is no longer sent through the script converter, which rewrote its punctuation and lowercased capitals.

## 1.2.0

- The Vietnamese pronunciation engine now lives in this package, in `vietnamese/`: source, tests, command-line tool, demo and documentation. It is no longer built from a separate repository.
- Engine 0.3.0: reads older edition styles of Roman text (`n' atthi`, `eva-m-esa`, `nâdhigacchati`, footnote markers) and reads `brahma` as `bram-ha`. Details in `vietnamese/CHANGELOG.md`.
- New command `pali-vi` for text files and JSONL records.
- Repository, homepage and issue links point to WeBuddhist.

## 1.1.0

- Added `convertPaliToVietnamese(text, options)`: a Vietnamese pronunciation aid from Pali in any supported script.
- `npm test` runs the tests; it used to call itself.

## 1.0.x

- Script conversion between 18 scripts with `convertPali` and `SCRIPTS`.
