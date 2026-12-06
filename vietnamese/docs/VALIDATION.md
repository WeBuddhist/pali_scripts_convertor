# Validation record — version 0.4.0

**French and Portuguese (new in 0.4.0).** The `fr` and `pt` profiles have 8 hand-derived reference cases each and were run over the 42-sutta sample below (8,621 segments): no rejections, no alignment mismatches, and the same 8 warnings as the Vietnamese profiles. There is no published French or Portuguese phonetic corpus to compare against, and no teacher review. The rest of this record concerns the Vietnamese profiles, whose readings did not change in 0.4.0.

Checked on **5 December 2026**, using **Node 22.23.5**. This record separates implementation integrity, compatibility with an existing reading convention, and human pronunciation review. The package has not been certified by a Vietnamese Pāli teacher.

## 1. Automated engineering tests

The release suite contains **168 passing tests**:

| Area | Checks |
| --- | ---: |
| Hand-derived profile expectations | 92 (46 cases × 2 profiles) |
| Additional renderer/API regressions | 15 |
| Parser and normalization | 21 |
| Alignment and other invariants | 14 |
| CLI behavior | 13 |
| Standalone demo interactions | 13 |

One invariant test exercises **1,000 seeded synthetic strings** made from supported Pāli graphemes. It checks for crashes, inconsistent spans and lost input; these artificial strings are not a linguistic accuracy set.

The tests reconstruct original input, normalized input and output from the stored ranges. They cover decomposed vowels, supplementary characters, the explicit niggahīta alias, geminates, all ten aspirated digraphs, separate `a+i/a+u` vowels, punctuation, casing, unsafe option values, unknown letters, strict rejection, marked previews and deterministic output. CLI checks cover record preservation, malformed JSONL, atomic output, and prevention of input-file overwrite through aliases. Demo checks cover profile selection, nasal options, grouped notes, JSON export and text-only handling of HTML-shaped input.

### Roman-to-Vietnamese checks for 0.3.0

Two larger Roman corpora were run through the converter in strict mode.

**WeBuddhist chanting texts** (`WeBuddhist-Data/pali-chanting-text`, 49 files, 3,313 lines, about 16,200 words, including a Dhammapada in an older edition style):

| Engine | Lines rejected | Lines with warnings |
| --- | ---: | ---: |
| 0.2.0 | 259 | 219 |
| 0.3.0 | 1 | 34 |

The one remaining rejection is a typo in the source (`diṭṭḥo`, with a visarga for `h`). The remaining warnings are Sanskrit-type forms in that Dhammapada (`arhati`, `rhado`, `padmena`) and English words in headings.

**42 suttas from SuttaCentral** (MN 1–30, Khuddakapāṭha 1–9, DN 2, 16, 22: 8,621 segments, 78,385 words, 260,596 syllables), each run in three configurations (chant, study, chant with the `v` glide):

| Check | Result |
| --- | ---: |
| Segments rejected | 0 |
| Segments where the alignment does not rebuild the output exactly | 0 |
| Segments with a warning | 8 |
| Syllables that are not a possible Vietnamese syllable shape | 967 (0.37%) |

The eight warnings are one unusual source spelling (`evaṃanatīto`, niggahīta before a vowel). The 967 syllables all begin with a Pāli consonant group that Vietnamese has no spelling for, such as `br`, `tv`, `dv`, `by`, `vh` (`bram`, `tvăng`, `đvê`, `bgia`). They are kept as written so that no sound is dropped; `labialV: 'glide'` turns the `tv`/`dv`/`sv` ones into ordinary Vietnamese spellings (`toa`, `đoa`, `xoa`).

These runs show that the converter does not fail and applies its rules consistently on real text. They do not show that a Vietnamese teacher would accept every reading.

### Defects found in 0.1.0 by testing real chant text

* **Elided words rejected the whole input.** `n’atthi` was split at the apostrophe into `n` and `atthi`; the lone consonant raised a fatal error, and strict mode returned no reading for the entire text. `tatr’ime` produced `tắtr'í-mê`. Elisions are now read through.
* **`indriya` became `ínt-ri-ya`.** A three-consonant group was always cut before its last consonant, so the first syllable ended in a stop that no source writes. The same rule gave `gánt-vā` for `gantvā`.
* **`needsReview` was true for ordinary text.** Routine conjuncts such as `sm`, `mh`, `tv`, `br` and sandhi-final `m` or `d` raised warnings: 637 of 1,912 segments in a seven-file canon sample were flagged. After recalibration 236 are, almost all for the `hm` of `brahma` in DN 1.
* **`ŋ` was an unsupported letter**, and `Sanghaṃ` (written without `ṅ`) was read `xăn-` instead of `xăng-`.

### Defects caught during the 0.1.0 development

* A canonical Unicode expansion could initially divide one raw character between two output units. Token ownership was corrected so normalization groups remain intact; symbols and emoji marks no longer create spurious Pāli fragments.
* Coercible objects could initially select a profile. The API now requires an actual supported profile string and rejects unknown options.
* Chant-mode long `ī/ū` can resemble short vowels in closed syllables. Quantity is retained in metadata and the renderer now reports that display merger explicitly.
* The documentation originally implied arbitrary chunk boundaries were safe. It now requires complete words at record boundaries, because splitting a word changes the context used by its nasal rule.

The demo was tested with a reproducible minimal DOM adapter, **not with a real browser rendering engine**. No visual cross-browser approval is claimed. Node 20 is the declared minimum based on the APIs used; the executed runtime was Node 22.23.5. For 0.2.0 the built page was also opened once in headless Chromium to confirm that it renders and that the controls change the output.

## 2. Comparison with existing PaliDict readings

The inspected Lite database has **5,000 pronunciation rows**. We selected **3,388 rows**, representing **1,988 distinct source forms**, where the normalized selected headword exactly matches the reference syllabification with separators removed. The other **1,612 rows** were excluded because the forms did not match or were empty. This avoids comparing an inflected source word against the pronunciation of a different lemma.

| Measurement | Result |
| --- | ---: |
| Eligible rows processed without a fatal error | 3,388 / 3,388 |
| Exact display agreement in `vi-study` | 3,292 / 3,388 (97.17%) |
| Exact syllable-boundary agreement | 3,377 / 3,388 |
| Rows retaining at least one review warning | 32 |

**The 97.17% figure measures compatibility with that reference convention, not independently established pronunciation accuracy.** The profile itself was informed by the same project. Some of the remaining differences are intentional corrections or choices: spelling velar `g` before front vowels with `gh`, using `ṭ → t`, and retaining consonants that a reference reading omits.

Agreement is nine rows lower than in 0.1.0 (3,301 and 3,386). Those rows are forms of `indriya`, `gantvā` and `jivhā`, where the dictionary's generator writes `ínt-ri-ya`, `gánt-vā` and `giv-hā`. Version 0.2.0 departs from it on purpose, following the conjunct readings in Hộ Pháp's appendix (`in-dri-giá`, `găn-tvoa`, `á-vha`).

Two further syllabification differences are `sauddesa` and `sauddesaṃ`. This engine keeps `a` and `u` as separate vowels. The inspected dictionary joins them. Pāli vowel hiatus is also explicitly documented by the pnfo converter's README; a reference mismatch is therefore not automatically a converter error.

No database lookup is used during production conversion. Reference rows were compared only during evaluation and are not included in this distribution.

## 3. Samples from all three baskets

The following SuttaCentral Bilara `published` files were fetched for a processing check. HTML markup was removed for the test using Python's HTML parser; textual content, source segment IDs and reference numbers were retained. A production source adapter should separately classify editorial material according to the chosen edition.

| Sample | Segments processed | Pāli word tokens | Segments with review warnings |
| --- | ---: | ---: | ---: |
| DN 1, Brahmajālasutta | 662 / 662 | 7,799 | 5 |
| Bhikkhu Pātimokkha | 754 / 754 | 5,001 | 21 |
| Dhammasaṅgaṇī, Tikamātikā (DS 1.1) | 92 / 92 | 178 | 0 |
| **Total** | **1,508 / 1,508** | **12,978** | **26** |

All 12,978 tokens were accounted for and no segment hit a fatal conversion error. The word count is lower than the 13,000 of 0.1.0 because an elided or hyphenated word and its remainder now count as one word. **26 segments still have review warnings** (564 in 0.1.0, 231 in 0.2.0): English headings in the Pātimokkha file and a few niggahītas written before a vowel. These are processing checks using `vi-study` in strict mode, not an assertion that the generated readings of all these passages are correct.

These samples do not establish complete Tipiṭaka coverage. The short Abhidhamma sample is an opening matrix, not the entire Dhammasaṅgaṇī. A full release needs a selected-edition manifest and wider, community-reviewed samples.

## 4. Existing Vietnamese chanting data

The public `kinh-pali` reader has 20 entries in its JSON file; 17 have a separate pronunciation field. We processed the corresponding 17 original-Pāli entries: **475 word tokens**, **1,338 syllables**, no fatal rejection, and **no entry with warnings** (8 in 0.1.0).

Version 0.2.0 adds a syllable-level comparison of the chant profile with these lines (`scripts/compare-chant-reference.mjs`). In 109 of 110 line pairs the syllable counts agree, giving 1,247 aligned syllables:

| Engine | Same letters (tone and length marks ignored) | Identical syllable |
| --- | ---: | ---: |
| 0.1.0 | 85.2% | 61.2% |
| 0.2.0 and 0.3.0 | 87.2% | 62.5% |
| 0.3.0 with `labialV: 'glide'` | 89.3% | 64.0% |

**This measures closeness to one southern chanting book's spelling, not accuracy.** The remaining letter differences are that book's own conventions, which the package does not adopt: `quê`/`quí` for `ve`/`vi`, `b` for `p`, `kh` for `gh`, `-ach` for `-at`, and `d` for `y`. The identical-syllable figure is low mainly because the book writes open short `a` as `ă` where the profile writes `á`.

The existing phonetic lines were inspected as evidence of use and variation. They mix spellings, and repeated source forms can have different readings. They were therefore **not** treated as an exact-output gold standard. The three entries that interleave Vietnamese explanations with Pāli in one field were excluded from this processing check. No third-party chant corpus is bundled.

## 5. Reproduce the larger checks

From this package directory, prepare a reference cache **outside** the package and then evaluate it:

```bash
python3 scripts/prepare-validation-data.py --cache-dir /path/to/pali-reference-cache
node scripts/evaluate-reference-data.mjs --input-dir /path/to/pali-reference-cache
node scripts/compare-chant-reference.mjs --input /path/to/pali-reference-cache/chant_reference.json --labial-v glide
```

The preparation script records URLs and SHA-256 hashes. Existing cache files can be reused; use its documented offline mode to avoid downloading again. The evaluator emits aggregate measurements, not a bulk copy of reference readings. The release includes these aggregate results in `docs/reference-evaluation.json`, with the exact profile and configuration used. Upstream data may change, so compare hashes with the snapshot below before comparing counts.

| Input | SHA-256 of inspected bytes |
| --- | --- |
| PaliDict Lite database | `c5cf41b96ffb9f89c6163a29d604032775c4e4a5fbf301b8dfb56ec21207d31c` |
| DN 1 JSON | `16b1b1c26b9c3bee3845edd384136dfcc8d43abe80c2a75af5a7c7c64487e916` |
| Bhikkhu Pātimokkha JSON | `3e3a034ae8de6fa6dcab6537abb5e5c4c9e0ecaefa411c38359aa289f73ed799` |
| DS 1.1 JSON | `02ac9cf97a775fe528332da806954af42d64754cea0d7cf1a6fe257a8035eb0a` |
| `kinh-pali` chant JSON | `a00acf54c12f755ce54f1e0a86d6454aee20b553b5a18227428f2499af4d6a7b` |

Primary source URLs:

* <https://raw.githubusercontent.com/babyskill/palidict/main/data/lite_final.db>
* <https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/pli/ms/sutta/dn/dn1_root-pli-ms.json>
* <https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/pli/ms/vinaya/pli-tv-bu-pm_root-pli-ms.json>
* <https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/pli/ms/abhidhamma/ds/ds1/ds1.1_root-pli-ms.json>
* <https://raw.githubusercontent.com/kinh-pali/kinh-pali.github.io/main/content-1.json>
* <https://github.com/pnfo/pali-converter>

## 6. Remaining review work

The strongest next validation is a Vietnamese Pāli teacher reviewing representative output while listening to or supplying the intended recitation. Agree on the named profile first. Concentrate on aspirates, retroflexes, palatal consonants, nasals, contextual `e/o`, and the flagged clusters. Evaluate actual readers as well as written spellings.

This package gives developers a reproducible implementation and an explicit mapping to review. It does not establish one universally best Vietnamese spelling, exact phonetic reversibility, native-reader performance, full-canon correctness, or human approval.
