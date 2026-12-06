# Vietnamese reading profiles

**Specification version: 0.4.0.** Sections 1–6 describe the two Vietnamese profiles; section 7 describes the French and Portuguese profiles. These profiles generate pronunciation aids for Roman Pāli. They do not translate the meaning of a passage. Neither profile is a Vietnamese transcription standard, a phonetic alphabet, or an exact reproduction of a particular chanting book.

`vi-study` is the default because it keeps the written long vowels `ā ī ū` visible. `vi-chant` offers a consistent selection of traditional-style Vietnamese chanting spellings. Both are deliberately approximate. Keep the original Pāli available beside the output; the original and the per-phoneme information preserve distinctions that the displayed reading merges.

The tables below specify this package's choices. References such as **S1** resolve to [docs/SOURCES.md](docs/SOURCES.md). A cited source motivates a choice; it does not certify the resulting package.

## 1. Vowels and reading marks

| Pāli vowel | `vi-study`, open syllable | `vi-study`, closed syllable | `vi-chant`, open syllable | `vi-chant`, closed syllable |
|---|---|---|---|---|
| `a` | `a` | `a` | `á` | `ă` |
| `ā` | `ā` | `ā` | `a` | `a` |
| `i` | `i` | `i` | `í` | `i` |
| `ī` | `ī` | `ī` | `i` | `i` |
| `u` | `u` | `u` | `ú` | `u` |
| `ū` | `ū` | `ū` | `u` | `u` |
| `e` | `ê` | `ê` | `ê` | `ê` |
| `o` | `ô` | `ô` | `ô` | `ô` |

The closed-syllable cells show the vowel **before** the stop-closure mark is added. A syllable rendered with a final stop `c`, `ch`, `t`, or `p` receives an acute accent on its vowel in both profiles: for example, `tassa` becomes `tát-xa` in study and `tắt-xá` in chant. Nasal codas do not receive this additional mark.

The acute is a reading cue. It does not assert a Pāli lexical tone, word stress, or chanting melody. The use of macrons in study is informed by PaliDict (**S1**); the short-open-vowel cues in chant are informed by Hộ Pháp (**S2**). Choosing one consistent closed-`a` rule for each profile is a package decision. Published chanting examples vary between `a`, `ă`, and accented spellings (**S2–S4**).

### Length and Unicode

An acute does not replace a macron. A long vowel in a stop-closed syllable retains both marks in study: `ā́`, `ī́`, `ū́`. Normalize the complete sequence to NFC. Some combinations still consist of more than one Unicode code point; neither JavaScript string length nor a single-character replacement table is sufficient to handle them.

**Chant has a visible length merger for closed `i/ī` and `u/ū`, including nasal and glide codas.** It removes the macron from the long vowels. With a stop coda, the reading cue then makes either `i` or `ī` display as `í`, and either `u` or `ū` as `ú`. With another coda, short and long forms can instead share plain `i` or `u`; for example, both `iy` and `īy` display as `iy`. The display alone cannot recover those quantities. Keep the original spelling and vowel-length metadata, and surface the merger information supplied by the renderer. Do not teach that every accented `í` or `ú` in this profile is short.

Written `ā ī ū` are long and `a i u` are short. The quantity of `e o` is contextual. The parser records these as contextual and supplies an open-syllable-long / closed-syllable-short default separately. That default is a practical heuristic: traditional descriptions and sandhi contexts have exceptions. It does not turn every heavy syllable into a long vowel, and it does not infer shortening from the next word or a display line break (**S5–S6**).

## 2. Onsets

These are the base mappings before the spelling adjustments below. Aspirated Pāli digraphs are single consonant tokens: `kh`, `gh`, `ch`, `jh`, `ṭh`, `ḍh`, `th`, `dh`, `ph`, `bh`.

| Pāli | `vi-study` | `vi-chant` | What needs to remain visible in metadata or a reading legend |
|---|---|---|---|
| `k` | `c` | `c` | Spelling changes to `k` before front vowels. |
| `kh` | `kh` | `kh` | Pāli aspiration cannot be inferred from ordinary Vietnamese spelling alone. |
| `g` | `g` | `g` | Spelling changes to `gh` before front vowels. |
| `gh` | `g` | `gh` | Study merges aspiration; chant retains a traditional `gh` cue. |
| `ṅ` | `ng` | `ng` | Spelling changes to `ngh` before front vowels. |
| `c` | `ch` | `ch` | Approximate palatal-series reading. |
| `ch` | `ch` | `ch` | Aspiration is merged with `c` in display. |
| `j` | `gi` | `ch` | Conventional cues; neither is a dialect-independent exact equivalent. |
| `jh` | `gi` | `ch` | Chant merges `c ch j jh` into `ch`, as the worked examples of **S2** do (`upajjhāya → ú-pắt-cha-giá`). |
| `ñ` | `nh` | `nh` | Onset mapping; the coda uses a separate rule. |
| `ṭ` | `t` | `t` | Retroflex distinction is merged in display. |
| `ṭh` | `th` | `th` | Retroflex distinction and aspiration require explanation. |
| `ḍ` | `đ` | `đ` | Retroflex distinction is merged in display. |
| `ḍh` | `đ` | `th` | Retroflex and aspiration/voicing distinctions are approximated. |
| `ṇ` | `n` | `n` | Retroflex distinction is merged in display. |
| `t` | `t` | `t` | Conventional dental-series cue. |
| `th` | `th` | `th` | Retain aspiration as a Pāli feature. |
| `d` | `đ` | `đ` | Conventional dental-series cue. |
| `dh` | `đ` | `th` | Study merges aspiration; chant also changes the voicing cue. |
| `n` | `n` | `n` | Dental-series nasal. |
| `p` | `p` | `p` | Pāli onset `p` is retained. |
| `ph` | `ph` | `ph` | Read with the Pāli legend: `p` plus breath, not ordinary Vietnamese `ph`. |
| `b` | `b` | `b` | Conventional labial-series cue. |
| `bh` | `b` | `ph` | Study merges aspiration; chant uses a traditional approximation. |
| `m` | `m` | `m` | Written `m` is not the niggahīta sign `ṃ`. |
| `y` | `y` | `gi` | A profile convention; Vietnamese realizations of these letters vary. |
| `r` | `r` | `r` | Learn the intended Pāli articulation separately. |
| `l` | `l` | `l` | Conventional lateral cue. |
| `ḷ` | `l` | `l` | Retroflex lateral distinction is merged in display. |
| `v` | `v` | `v` | Default. `labialV: 'glide'` selects the traditional w-like reading; see below. |
| `s` | `x` | `x` | Shared learner/traditional cue. |
| `h` | `h` | `h` | Retained consonant. |

Study's `j/jh → gi`, `bh → b`, and `dh → đ` follow observed PaliDict conventions (**S1**). Chant's `j → ch`, `bh → ph`, and `dh → th` are informed by Hộ Pháp's table (**S2**). That table prints `schá` for both `cha` and `jha`, but its worked examples write plain `ch` (`gắt-cha-mí`, `văn-cha`); version 0.2.0 follows the examples and no longer writes `sch`. Other published instruction uses alternatives, including `j → dz` and an explicit consonant-plus-breath explanation (**S3**). These differences are why the package exposes named profiles.

### Spelling adjustments

* `k` + `v` is spelled `qu` in both profiles: `kvaci → qua-chi` / `quá-chí` (**S2** `kvattho → quắt-thô`).
* With `labialV: 'glide'`, `v` is written as a Vietnamese medial glide: `o` before `a/ā`, `u` before `e/i/ī`, and `i` is then spelled `y`. A single `v` keeps its letter (`va → voa`, `ve → vuê`, `vi → vuy`); after another consonant in the same onset the glide replaces it (`dvā → đoa`, `tve → tuê`, `svā → xoa`). Before `o/u/ū` nothing changes. **S2**, **S3** and **S7** all show this w-like reading (`voa`, `quê`, `toa`). The southern `qu` spelling is not used for it, because northern readers pronounce `qu` with a `k`.

* Before source `i`, `ī`, or `e`, spell the velar onsets as `k`, `gh`, and `ngh`. In particular, `giri → ghi-ri` in study: spelling Pāli `g+i` as Vietnamese `gi` would collide with the reading assigned to `j`.
* In study, aspirated `gh` follows the same `g/gh` spelling adjustment as `g`. In chant, the literal `gh` cue is retained even where Vietnamese would normally use `g`.
* When a mapped onset `gi` precedes displayed short `i`, contract `gii` to `gi`. Preserve the macron in study: `jī → giī`, not `gi`. In chant, a mapped `gi` followed by the plain `i` from long `ī` also contracts to `gi`; the input quantity remains available in metadata.
* Spelling adjustment operates on parsed source tokens and the selected vowel. Do not repeatedly replace substrings in already generated output.

## 3. Codas

| Source coda | Both profiles | Decision and loss |
|---|---|---|
| `k`, `g` | `ch` after source `i`, `ī`, `e`; otherwise `c` | A Vietnamese reading convention, not an assertion that the Pāli place of articulation changed. |
| `c`, `j`, `ṭ`, `ḍ`, `t`, `d` | `t` | Several distinct Pāli codas merge. |
| `s` | `t` | Explicit approximation; the output no longer represents a sibilant coda. |
| `p`, `b` | `p` | Voicing distinction merges. |
| `ṅ` | `ng` | Velar nasal cue. |
| `ñ` | study `n`; chant `nh` after `a ā i ī e`, otherwise `n` | Chant follows **S2**, **S3**, **S7** (`panh-chá`, `anh nhá`). Vietnamese has the rimes `anh inh ênh` but not `unh ônh`. Before `nh`, short `a` is written `a`, not `ă`. |
| `n` before `k kh g gh` | `ng` | Editions without `ṅ` write `sangha`; reported as `N_BEFORE_VELAR`. |
| `ṇ`, `n` | `n` | Retroflex distinction merges. |
| `m` | `m` | Preserve written `m`; do not run the `ṃ` rule on it. |
| `ṃ` | See next section | Preserve the identity of the source sign in metadata. |
| `y` | Use the vowel-plus-glide rules below | The displayed `i` or `y` is a glide cue, not an extra syllable. |
| `l`, `ḷ` | study `l`; chant `n` | Vietnamese has no final `l`. **S2** and **S3** write `n` (`xan-lá`, `run há`). Reported as information, not as a warning. |
| `r`, `h`, `v`, or an unresolved coda cluster | Retain a cue with a review warning | Do not delete the consonant or supply an unwritten vowel; keep its original identity in metadata. |

Study's `ñ → n` coda choice is observed in PaliDict. Chant uses the `ñ → nh` taught by the Sangha appendix and written in Hộ Pháp's conjunct list (**S1–S3**). Similarly, `s → t` is a reading approximation, not Pāli phonology. These losses should be reported rather than hidden.

### Coda `y`: a glide within the existing syllable

Read a coda `y` as the smooth ending of the existing vowel, not as another syllable. Preserve a following onset `y` separately: the spelling of `kareyya` represents `ka-rey-ya`, not `ka-re-i-ya` or `ka-re-ya`.

| Source vowel + coda `y` | `vi-study` | `vi-chant` |
|---|---|---|
| `ay` | `ai` | `ây` |
| `āy` | `āi` | `ai` |
| `iy` | `iy` | `iy` |
| `īy` | `īy` | `iy` |
| `uy` | `ui` | `ui` |
| `ūy` | `ūi` | `ui` |
| `ey` | `êi` | `ây` |
| `oy` | `ôi` | `ôi` |

Study's `ay/ey/uy` cues and retention of `y` after `i` are observed in PaliDict (**S1**). Keeping `y` after `ī` also avoids an ambiguous second `i`. Chant's `ey → ây` is explicitly taught in the Sangha appendix and appears in Hộ Pháp's examples; `ay → ây` also appears in Phước Sơn chanting material (**S2–S4**). The remaining chant glide choices are a consistent package convention borrowed from the learner rendering, not a claim that every teaching source uses them.

Chant's short `ay → ây` rule overrides its ordinary closed-`a → ă` rule. Its `ey → ây` is an explicit traditional approximation, not a claim that Pāli `e` and `a` are the same vowel. These glide codas do not take a stop-closure acute mark. The source vowel and consonant remain separately identified in metadata, and no new nucleus or syllable is created.

## 3a. Syllable division, elision and input aliases

* One consonant between vowels begins the next syllable. Two consonants divide between them: `bud-dha`, `tas-mā`, `kat-vā`, `bhad-ra`. The first syllable is closed, which matches its metrical weight.
* Three consonants ending in `y r v l` after a stop or `s` keep that pair together: `in-dri-ya`, `gan-tvā`, `saṅ-khyā`, `bhas-trā`. Version 0.1.0 wrote `ind-ri-ya → ínt-ri-ya`; **S2** teaches `in-dri-giá` and `găn-tvoa`, and **S7** writes `tín drí giô`.
* `v` + `h` begin the next syllable (`ji-vhā`), following **S2** `á-vha`. This avoids a final `v`, which Vietnamese cannot spell.
* `h` + `m` (`brahma`) is read `m` + `h`: `bram-ha` in study, `brăm-há` in chant. The living recitation traditions say `bramha`, and Vietnamese cannot end a syllable in `h` (**S8**). **S2** prints `brah-má-ná`, which a Vietnamese reader cannot pronounce as written. The source text and the alignment keep `hm`; the result reports `HM_READ_AS_MH`.
* `v`, and `h` before `y r v l`, never close a syllable: `u-da-ya-vya-yaṃ`, `ā-ru-hya`, `ba-hvā-bā-dho`.
* Niggahīta always closes its syllable: `sī-saṃ-nhā-tā`.
* The conjuncts of the standard inventory, as listed in **S2**, are routine and raise no warning. A group outside it is still converted and flagged.
* An apostrophe (`'`, `’`, `ʼ`) directly after a consonant other than `ṃ` and directly before a letter marks an elided vowel. The two parts are one phonological word: `n’atthi → nat-thi`, `tatr’ime → tat-ri-me`. A space after the apostrophe, as older editions print it, makes no difference: `n' atthi`, `yass' indriyāni`. The apostrophe is not shown in the reading. After a vowel or `ṃ` the mark is treated as a quotation mark (`sutaṃ’ti`).
* A hyphen between two letters is editorial and is read through: `na-ppasahati → nap-pa-sa-ha-ti`, `eva-m-esa → e-va-me-sa`, `sammā-sambuddho`.
* A quotation mark between a vowel and a nasal that begins a cluster is sandhi and is read through: `unnata’nti → un-na-tan-ti`. The closing mark is not shown.
* Markdown footnote markers such as `[^f1]` are passed through unchanged.
* `ṁ` and the older `ŋ` are aliases of `ṃ`. The circumflex and macron vowels of older editions are aliases too: `â → ā`, `î → ī`, `û → ū`, `ê ē → e`, `ô ō ȏ → o`. No other spelling is repaired.

## 4. Niggahīta: `ṃ` and its spelling alias `ṁ`

The normalization layer accepts `ṁ` as an alias of `ṃ` while retaining the original input. Neither becomes ordinary source `m`.

| Situation | `vi-study` | `vi-chant` |
|---|---|---|
| Final `ṃ`, or no applicable following consonant class | `m` | `ng` |
| Before a velar stop or nasal in the same word | `ng` | `ng` |
| Before a palatal stop or nasal in the same word | `n` | `nh` after `a ā i ī e`, otherwise `n` |
| Before a dental or retroflex stop or nasal in the same word | `n` | `n` |
| Before a labial stop or nasal in the same word | `m` | `m` |

Within-word homorganic rendering is enabled by default and can be disabled. It selects a nasal spelling associated with the following consonant class; before a palatal it uses the profile's coda spelling for `ñ`. It does not rewrite the source or perform cross-word sandhi. With assimilation disabled, use the profile's default `m` or `ng` throughout.

Final `m` in study is informed by PaliDict; final `ng` in chant is supported by Vietnamese chanting instruction (**S1**, **S3–S4**). Neither convention alone fully describes every recitation tradition's nasal realization. Chant's `ing` and similar sequences are intentional hybrid cues, not claims of standard Vietnamese spelling.

## 5. Independently specified examples

The [reference cases](tests/fixtures/reference-cases.json) are hand-derived expectations for **these profiles**, independent of the renderer. They are not a licensed chant corpus, copied PaliDict records, or expert-certified pronunciation transcriptions.

| Input | `vi-study` | `vi-chant` |
|---|---|---|
| `buddhaṃ` | `bút-đam` | `bút-thăng` |
| `añña` | `an-nha` | `anh-nhá` |
| `indriya` | `in-đri-ya` | `in-đrí-giá` |
| `gantvā` | `gan-tvā` | `găn-tva` |
| `n’atthi` | `nát-thi` | `nắt-thí` |
| `giri` | `ghi-ri` | `ghí-rí` |
| `jīva` | `giī-va` | `chi-vá` |
| `saṃgha` | `xang-ga` | `xăng-ghá` |
| `svākkhāta` | `xvā́c-khā-ta` | `xvác-kha-tá` |
| `kareyya` | `ca-rêi-ya` | `cá-rây-giá` |
| `mayhaṃ` | `mai-ham` | `mây-hăng` |

The `svākkhāta` example intentionally retains a long vowel before a stop. It must not be rewritten to short `a` because the syllable is closed. Its initial cluster also warrants the parser's review flag.

## 6. Limits and review policy

The package's phoneme features describe conventional Pāli articulatory categories. They are not a measured, dialect-neutral IPA transcription: the palatal series, `v`, `h`, and other sounds can differ between recitation traditions. Vietnamese `gi`, `r`, `s/x`, and other written cues also have regional realizations. Displaying one of these spellings cannot settle those differences.

Keep a reading legend and the original Pāli accessible. Surface warnings about merged aspiration, retroflexes, approximate codas, contextual vowel length, and unresolved clusters. Aspiration means a consonant with an additional breath release; inserting an extra full vowel to explain it would change the syllable count (**S3**, **S5**).

Apply the rules to the exact input forms. Do not replace an inflected word with a dictionary headword's pronunciation. Do not infer missing long marks, silently repair unusual words, or claim that a successful conversion proves linguistic correctness. A corpus rollout needs review of flagged patterns and representative passages by the intended Vietnamese teaching community.

Any change that alters readings should change the profile version and the corresponding independent fixtures. Retain the profile ID and version with generated corpus data so that a later correction can be reproduced.


## 7. French and Portuguese profiles (`fr`, `pt`)

Added in engine 0.4.0. A French or Portuguese reader can already read Roman letters, so these profiles change only what that reader would otherwise say wrongly. They share the syllable division, elision handling, input aliases and the `hm → mh` reading of section 3a, and one renderer. **Neither has been reviewed by a French- or Portuguese-speaking Pāli teacher.**

One `pt` profile serves Brazil and Portugal. The differences between the two that matter for Pāli (Brazilian `ti`/`di`, initial `r`, final `l`; European vowel reduction) are things no Portuguese spelling can prevent, so they are handled in the legend, not by a second spelling.

### Vowels

| Pāli | `fr` | `pt` | Basis |
| --- | --- | --- | --- |
| `a` | `a` | `a` | |
| `ā` | `â` | `aa` | Long vowels last twice as long (**S9**). **S11** itself writes long vowels doubled (`ii`, `uu`). |
| `i`, `ī` | `i`, `î` | `i`, `ii` | |
| `u`, `ū` | `ou`, `oû` | `u`, `uu` | French `u` is another sound; "U … toujours prononcé OU" (**S9**). |
| `e` | `é` | `ê` | "E … toujours prononcé É" (**S9**); `e` as in `rei` (**S11**). The accent also stops a final `e` from being dropped or reduced. |
| `o` | `ô` | `ô` | "O … toujours long" (**S9**). `ô` stops Portuguese final `o` from becoming `u`. |

### Consonants at the start of a syllable

| Pāli | `fr` | `pt` | Basis |
| --- | --- | --- | --- |
| `c` | `tch` | `tch` | **S9**, **S10**. |
| `j` | `dj` | `dj` | **S9**, **S10**. |
| `ñ` | `gn` | `nh` | `mignon` (**S9**); `senha` (**S10**), `canhoto` (**S11**). |
| aspirates `kh gh ch jh ṭh ḍh th dh ph bh` | base + `ʰ` | base + `ʰ` | All three sources say the consonant is followed by an audible breath. The letters `ph`, `th`, `ch` already mean other sounds in both languages, so the breath is written `ʰ`: `pʰ`, `tʰ`, `tchʰ`, `bʰ`. Package spelling decision. |
| `g` before `i ī e` | `gu` | `gu` | Keeps `g` hard (`gihī → gui-hî`). Package spelling decision. |
| `ṭ ḍ ṇ ḷ` | `t d n l` | `t d n l` | Reported as `RETROFLEX_APPROXIMATION`. |
| `v` | `v` | `v` | `labialV: 'glide'` writes `w`, the reading both **S9** and **S11** give. |
| `ṅ` | `ng` | `ng` | Rare at the start of a syllable. |
| others (`k g t d n p b m y r l s h`) | unchanged | unchanged | "aproxima-se de sua pronúncia em português" (**S10**). |

### Consonants at the end of a syllable

| Pāli | Reading | Note |
| --- | --- | --- |
| a doubled or clustered stop | its plain letter: `k g t d p b` | `bud-dʰa`, `duk-kʰa`. `c` and `j` are `t` and `d`: `gacchāmi → gat-tchʰâ-mi`, `vijjā → vid-djâ`. |
| `ṅ ñ ṇ n` | `n` | `saṅgha → san-gʰa`, `pañca → pan-tcha`. **S10** describes `ṅ` and `ñ` before a stop as nasalising the vowel, as in `tanga`, `canja`. |
| `m` | `m` | |
| `ṃ` at the end of a word | `fr`: `ng`; `pt`: `m` | "comme dans le mot langue" (**S9**); a pure nasal as in `manga` (**S11**). Change with the `niggahita` option. |
| `ṃ` before a consonant in the same word | `m` before `p ph b bh m`, `n` before other stops and nasals, otherwise as at the end of a word | Same option as the Vietnamese profiles. |
| `y` | `fr`: `ï` after `a`, otherwise `y`; `pt`: `i` | `mayhaṃ → maï-hang` / `mai-ham`; `seyyo → séy-yô` / `sêi-yô`. |
| `s r l ḷ` | `s r l l` | |

### What these spellings cannot do

* **French:** a reader may turn `in`, `an`, `on` into nasal vowels and may leave `h` silent. The legend says not to; the spelling cannot enforce it.
* **Portuguese:** Brazilian readers tend to say `ti`/`di` as `tchi`/`dji`, a word-initial `r` as a breath, a syllable-final `l` as `u`, and to add a vowel after a syllable-final stop. European readers tend to reduce unstressed vowels. The legend addresses each.
* Dental and retroflex consonants are merged, as are the four nasals at the end of a syllable. The source text and the alignment keep the distinction.

### Examples

| Pāli | `fr` | `pt` |
| --- | --- | --- |
| `Namo tassa bhagavato arahato sammāsambuddhassa` | `Na-mô tas-sa bʰa-ga-va-tô a-ra-ha-tô sam-mâ-sam-boud-dʰas-sa` | `Na-mô tas-sa bʰa-ga-va-tô a-ra-ha-tô sam-maa-sam-bud-dʰas-sa` |
| `Buddhaṃ saraṇaṃ gacchāmi` | `Boud-dʰang sa-ra-nang gat-tchʰâ-mi` | `Bud-dʰam sa-ra-nam gat-tchʰaa-mi` |
| `pañca sīlāni` | `pan-tcha sî-lâ-ni` | `pan-tcha sii-laa-ni` |
| `mettā`, `ñāṇa`, `rūpa` | `mét-tâ`, `gnâ-na`, `roû-pa` | `mêt-taa`, `nhaa-na`, `ruu-pa` |
