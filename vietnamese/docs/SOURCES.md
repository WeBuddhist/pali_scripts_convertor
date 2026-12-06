# Sources and design provenance

Research checked on **5 December 2026**. These are references for the package's linguistic choices, not endorsements of the implementation. The package contains original conversion code and small hand-derived test cases. It does not bundle the cited dictionaries, databases, chanting books, or recordings.

## S1 — PaliDict: an existing Vietnamese learner-reading convention

* Project: <https://github.com/babyskill/palidict>
* Author's description, section 3.2: <https://github.com/babyskill/palidict/blob/main/WHITEPAPER.md>
* Public Lite database inspected for research: <https://raw.githubusercontent.com/babyskill/palidict/main/data/lite_final.db>

Kiên Lê / Giác Ngộ describes automatically generated syllable readings, Vietnamese stop-closure accent cues, retained `ā ī ū`, and contextual handling of `ṃ`. The author explicitly describes the output as approximate and refers users to DPD audio.

We also inspected the `pronunciation` table joined to `headwords`. Observed choices motivate study's `j/jh → gi`, `bh → b`, `dh → đ`, final `ṃ → m`, and coda `ñ → n`. Observed glides include `ay → ai`, `ey → êi`, `uy → ui`, and retained `iy`. The package is not PaliDict-compatible: it deliberately distinguishes `g+i` with `ghi`, uses `ṭ → t`, and implements its own parser. Dictionary readings can describe a lemma rather than the separately displayed inflected form; they are not safe substitutions for running text.

The public application repository does not establish a general-purpose Vietnamese conversion API. The inspected database is not redistributed here. Its data provenance and permissions are separate from this package's code license.

## S2 — Hộ Pháp: traditional Vietnamese cues

* Author's site, “Cách Phát Âm Mẫu Tự Pāḷi”: <https://nentangphatgiao.com/phan-phu-luc-cach-phat-am-mau-tu-pa%E1%B8%B7i/>
* Book PDF with the pronunciation appendix: <https://trungtamhotong.org/NoiDung/ThuVien/PDF/NenTangPhatGiao/Patimokkhuddesa.pdf>
* Accessible mirror of related appendix text: <https://www.budsas.org/uni/u-nentangpg/q2c42.htm>
* Hộ Pháp's *Quy Y Tam Bảo*, with `eyy` chanting examples: <https://www.trungtamhotong.org/NoiDung/ThuVien/QuyYTamBao/TamBao3.htm>

This teaching table distinguishes short vowels from doubled-duration long vowels and provides Vietnamese cues for consonant rows. It motivates chant's short open `á í ú`, `j → ch`, `jh → sch`, `bh → ph`, and `dh → th`. The discussion distinguishes dental and retroflex tongue positions even where their Vietnamese cues look alike.

The book's examples and general table do not constitute a complete deterministic converter. This package chooses consistent rules and is not a verbatim implementation of Hộ Pháp's teaching. In particular, its fixed `v → v` and handling of closed syllables are explicit design choices. The author presents the transcription as approximate and recommends learning the articulation directly.

The *Quy Y Tam Bảo* examples use `nây` for the `ney` syllable in `āhuneyyo` and `pāhuneyyo`; this supports a traditional `ey → ây` reading cue.

## S3 — Giáo Hội Tăng Già Nguyên Thủy Việt Nam: onset/coda distinction

* “Nghi Thức Tụng Niệm,” appendix 1, “Cách phát âm Phạn ngữ Pāli”: <https://www.budsas.org/uni/u-nghithuc-tung/nthuc60.htm>
* Earlier encoded version of the same appendix: <https://budsas.org/uni/u-nghithuc-tung/nthuc06.htm>

This institutionally attributed teaching text supplies separate onset and coda rules. It supports `e → ê`, `o → ô`, short `a` cues using `ă`, final stop approximations, and final `ṃ → ng`. It describes aspirates with a consonant-plus-breath explanation and explicitly says retroflex consonants lack direct Vietnamese equivalents.

It also demonstrates that there is no single shared mapping across the sources consulted: its `j → dz`, `y → d`, `v → qu`, and coda `ñ → nh` differ from choices in this package. The package therefore reports the selected convention and its losses rather than calling all these renderings equivalent. The coda `ñ → n` choice is attributed to the learner convention, not to this source.

It explicitly teaches the `ey → ây` combination. That is a vowel-plus-glide cue, not an instruction to insert another syllable.

## S4 — Phước Sơn: real chanting examples

* “Kinh Tụng Nam Tông Theravāda,” published PDF: <https://phuocson.org/wp-content/uploads/2023/08/110823-kinh-tung-nam-tong-therevada.pdf>
* Current media URL: <https://phuocson.org/media/w1apamq0/110823-kinh-tung-nam-tong-therevada.pdf>

This is evidence that Vietnamese pronunciation lines are already used alongside Pāli in actual chanting material. Its short-vowel cues, nasal spellings, and `v`, `y`, and aspirate renderings vary with the examples. It is useful for teaching-community review, but not as an automatic exact-output test for a newly specified profile.

Printed page 2 (PDF page 3) renders the first syllable of `mayhañca` as `mây`, supporting the traditional short-`ay → ây` cue as well.

No chant collection is included in this package. The small fixture outputs are computed by hand from the documented package conventions, not copied from this PDF.

## S5 — Ānandajoti Bhikkhu: Pāli articulation and quantity

* “A Guide to the Pronunciation of Pāḷi”: <https://ancient-buddhist-texts.net/Textual-Studies/Grammar/The-Pronunciation-of-Pali.htm>

This source supports preserving vowel-length, aspiration, dental/retroflex, nasal-place, and doubled-consonant distinctions. Its aspirate examples explain a consonant followed by breath: `ph` must not simply be learned as the sound in “photo.” It describes normally long `e/o`, their usual shortening before conjuncts, and a sandhi exception.

These are reasons to retain source phonemes and quantities separately from the Vietnamese display. The package's feature labels use conventional categories; they are not a universal narrow phonetic transcription of every chanting tradition.

## S6 — Contextual `e/o` quantity and traditional differences

* “Light on Pali Pronunciation,” traditional discussion with editorial notes: <https://ancient-buddhist-texts.net/Textual-Studies/Grammar/Light-on-Pali-Pronunciation.htm>
* Pariyatti, “An Elementary Pāli Course,” pronunciation lesson: <https://learning.pariyatti.org/mod/page/view.php?id=2173>

These sources support treating `e/o` quantity as contextual. The traditional discussion records qualifications and disagreement between grammatical descriptions. This package consequently labels its open/closed quantity result as a default inference, preserves the written vowel, and does not pretend that orthography resolves every sandhi or recitation choice.

## S7 — kinh-pali reader: published chant readings used for comparison

* Structured chanting reader: <https://github.com/kinh-pali/kinh-pali.github.io>
* Its public data: <https://raw.githubusercontent.com/kinh-pali/kinh-pali.github.io/main/content-1.json>

Seventeen of its twenty entries carry a separate Vietnamese pronunciation field. From version 0.2.0 these lines are compared with the chant profile syllable by syllable (`scripts/compare-chant-reference.mjs`). The spellings are southern and not uniform (`quê` and `vê`, `ba` and `pa`, `gắc` and `găch` for the same sounds), so the data shows which conventions are in real use; it is not a gold standard. It supports coda `ñ → nh` (`ănh nhăng`, `pănh chă`), the w-like `v` (`voá`, `quê`, `đoa`), `n-dr` division (`tín drí giô`) and `ng` for a written `n` before a velar (`Sanghaṃ → Xăng khăng`). The data is not bundled.

## What version 0.2.0 took from S2 and S3

Hộ Pháp's appendix has a list of about a hundred conjuncts with a Vietnamese reading for each, which version 0.1.0 did not use. It is the basis for the 0.2.0 syllable division (`in-dri-giá`, `găn-tvoa`, `á-vha`), for `kv → qu` (`quắt-thô`), for coda `l → n` (`xan-lá`, `can-gia-ná`) and for coda `ñ → nh` (`panh-chá`, `panh-ha`). The Sangha appendix independently gives `anh nhá` for `añña` and `run há` for `-rūḷha`. Where the two disagree with each other or with themselves (for example `xăn-ghá` beside `xăng-khăng` for `saṅgha`), the package keeps its 0.1.0 choice.

## S8 — the reading of `hm` in `brahma`

* Pāli study list, "Pronunciation of H after a vowel, as in brahma": <https://wrdingham.co.uk/palistudy/msg/042/49.html>
* Indology list, "Pronunciation of Brahma" (1997): <https://list.indology.info/pipermail/indology/1997-April/007925.html>

Both threads report that `brahma` is traditionally recited as `bramha`, and the first lists Asokan spellings with `mh` (`bamhana`, `bramhaṇa`). From version 0.3.0 both profiles read written `hm` as `mh`. One contributor to the second thread argues that the `mh` reading is later than the spelling; the package follows current recitation practice and keeps `hm` in the source and alignment.

## S9 — Dhamma de la Forêt: French chanting book

* "Puja. Chants Palis (phonétique et traduction en français)": <http://www.dhammadelaforet.org/sommaire/puja/puja.pdf>

Its page "Prononciation du pāli" is the basis of the `fr` profile: `E` is always `É`, `O` is always long, `U` is always `OU`, the vowels with a macron are long, `C` is `TCH`, `J` is `DJ`, `Ñ` is as in `mignon`, `V` is like a `W`, `Ṅ` and `Ṁ` are as in the word `langue`, and a consonant followed by `H` is aspirated. Only this pronunciation page was read (through a search excerpt; the file itself could not be downloaded when the profile was written), so the profile follows its stated rules, not the spelling of its chant lines.

## S10 — Brazilian transliteration and pronunciation note

* "Nota sobre transliteração e pronúncia", in a Universidade Federal de Juiz de Fora thesis: <https://repositorio.ufjf.br/jspui/bitstream/ufjf/1186/1/matheuslandaudecarvalho.pdf>

Written for Sanskrit in IAST, which shares these letters with Pāli. Basis of the `pt` profile for `c → tch` (as in `tchê`), `j → dj` (as in `Djalma`), `ñ → nh` before a vowel (as in `senha`) and a nasalised vowel before a palatal stop (as in `canja`), `ṅ` before a velar as in `tanga`, the aspirates as the consonant plus a breath, and `r` as in `caro`. It describes `h` as a strong aspirated `r`; the profile keeps the letter `h` and explains it in the legend, because `rr` means a different sound in Portugal.

## S11 — Sumedhārāma (Portugal): Pāli pronunciation appendix

* "Código de Disciplina Monástica dos Bhikkhus: Um Guia para Leigos", Apêndice C, Pronúncia em Pali: <https://sumedharama.pt/wp-content/uploads/Publications/01-2009-codigo-monastico/Codigo-Monastico-Um-Guia-Para-Leigos.pdf>

A European Portuguese source from a Theravāda monastery. Basis for `e` as in `rei`, `ñ` as in `canhoto`, `ṃ` as a pure nasal as in `manga`, `v` as in `Wilson`, the aspirates as the consonant followed by an audible `h`, and long `ī`, `ū` written doubled (`ii`, `uu`), which the profile extends to `aa`.

## Related software inspected

These links explain why the implementation is a separate Vietnamese reading layer rather than a new name for an existing Indic-script target:

* Path Nirvana / Janaka converter: <https://github.com/pnfo/pali-converter>
* Earlier Path Nirvana script converter: <https://github.com/pnfo/pali-script-converter>
* Its actual historical mapping source: <https://github.com/pnfo/pali-script-converter/blob/master/src/pali-script.js>
* Siong-Ui Te's converter source: <https://github.com/siongui/pali-transliteration/blob/master/translit.go>
* `paliscript` source: <https://github.com/5w0rdf15h/paliscript/blob/main/paliscript.py>

The versions inspected offered useful script-conversion examples, but did not expose a Vietnamese phonetic target. This is a bounded finding about the inspected code, not a claim that no Vietnamese attempt exists. PaliDict is a concrete counterexample to that broader claim. No source code from these projects was copied into this package.

## Additional concrete Vietnamese attempts

* Structured chanting reader: <https://github.com/kinh-pali/kinh-pali.github.io>
* Its public data: <https://raw.githubusercontent.com/kinh-pali/kinh-pali.github.io/main/content-1.json>
* Pāḷi Path app listing: <https://play.google.com/store/apps/details?gl=us&id=org.giacngo.pali_path>

The inspected chanting JSON has 20 entries, 17 with a separate `pronunciation` field. Its reader displays stored text rather than offering an arbitrary-text conversion function. It contains varied spellings, so we used it to identify real conventions and review cases rather than to establish one definitive mapping.

Pāḷi Path's listing describes Vietnamese and English phonetic lines for nine guided chants. This is a concrete product using Vietnamese phonetic aids; the listing does not supply the generator or establish full-canon coverage. These findings support investigating existing work before assuming that Vietnamese pronunciation has never been attempted.

## Reuse boundaries

The package's code license applies to its own implementation. It does not license a Tipiṭaka edition, dictionary, chanting publication, or audio recording. Record the edition and permissions of a corpus separately before distributing generated corpus files. Referenced database content was inspected for research and is not part of this deliverable.
