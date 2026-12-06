# Changelog

## 0.4.0 — 2026-12-06

Added

- Profiles `fr` (French) and `pt` (Portuguese): respellings for readers of those languages, based on French and Portuguese pronunciation notes (`MAPPING.md` section 7, sources S9–S11). They share the syllable division, elision handling and options of the Vietnamese profiles. `labialV: 'glide'` writes `w`.
- 8 reference cases for the two profiles. Both were run over the 42-sutta sample (8,621 segments): no rejections and no alignment mismatches.

The Vietnamese profiles are unchanged apart from the version number. No French- or Portuguese-speaking Pāli teacher has reviewed the new profiles.

## 0.3.0 — 2026-12-06

Tested against WeBuddhist's own Roman chanting texts (3,313 lines) and 42 further suttas. Readings of `brahma`-type words and of `vy`/`hy` change; both profile versions are now 0.3.0.

Fixed

- Verses in older edition styles no longer reject. On the chanting texts, rejected lines fell from 259 to 1 (a source typo, `diṭṭḥo`).
  - Elision with a space after the apostrophe: `n' atthi`, `yass' indriyāni`.
  - Editorial hyphens: `na-ppasahati`, `eva-m-esa`, `āragge-r-iva`.
  - Circumflex and macron vowels: `nâdhigacchati`, `aggîva`, `sȏpapajjati`, `pattō`.
  - Markdown footnote markers such as `[^f1]` pass through untouched.
  - A quotation closed against sandhi: `unnata’nti`.
- `sīsaṃnhātā` divides after the niggahīta; it used to produce `xăngn-`.
- `udayavyayaṃ` and `āruhya` no longer leave a final `v` or `h`.

Changed

- Written `hm` is read `mh`: `brahma → bram-ha` / `brăm-há`. It was `brah-ma` with a warning. Reported as `HM_READ_AS_MH` information; the source text and alignment keep `hm`.
- Word-final `ñ` before a palatal (`sārañ ca`) is informational.

Added

- 18 more tests (152 in total) and 7 reference cases.

## 0.2.0 — 2026-12-05

Readings change in this release; both profile versions are now 0.2.0. Regenerate stored output.

Fixed

- A strict conversion no longer rejects text containing elided words. `n’atthi`, `tatr’ime` and similar forms were split at the apostrophe, leaving a consonant with no vowel; one such word made `phoneticText` null for the whole input.
- Three-consonant groups divide as `in-dri-ya`, `gan-tvā`, `saṅ-khyā`. Version 0.1.0 produced `ínt-ri-ya` and `gánt-vā`.
- `jivhā` divides as `ji-vhā`; no final `v` is written.
- A written `n` before a velar stop (`Sanghaṃ`) is read `ng`.
- `ŋ` is accepted as a spelling of `ṃ` instead of being rejected as an unsupported letter.

Changed

- `vi-chant`: coda `ñ` is `nh` after `a ā i ī e` (`anh-nhá`, `panh-chá`, `kinh-chí`); `jh` is `ch` instead of `sch`; coda `l/ḷ` is `n`.
- Both profiles: `kv` is spelled `qu`.
- Ordinary Pāli conjuncts and sandhi-final `m d n t r` no longer raise warnings, so `needsReview` marks unusual input. On the canon samples, segments with warnings fell from 637 to 236 of 1,912.

Added

- Option `labialV: 'glide'` (CLI `--labial-v glide`, and a demo control) for the traditional w-like `v`: `voa`, `vuê`, `toa`, `đoa`.
- `scripts/compare-chant-reference.mjs`, a syllable-level comparison with published Vietnamese chant readings.
- 35 more tests (134 in total) and a GitHub Actions workflow that runs them on Node 20, 22 and 24.

## 0.1.0 — 2026-12-05

Initial implementation and repository package.

- Roman Unicode Pāli parser, source-preserving normalization, and syllable analysis.
- Versioned `vi-study` and `vi-chant` pronunciation profiles.
- JavaScript API with TypeScript declarations, alignment metadata, and review issues.
- Text and JSONL command-line conversion.
- Standalone offline HTML demo and reproducible build script.
- Full mapping specification, primary-source notes, and developer guidance.
- 99 automated tests and reproducible reference-data evaluation scripts.
- Recorded comparison against 3,388 eligible dictionary rows and processing checks on 1,508 canonical sample segments.

The profiles remain unreviewed by a Vietnamese Pāli teacher. Reference agreement is a compatibility measurement, not an independent pronunciation-accuracy claim. See `docs/VALIDATION.md` for the scope and limits of each check.
