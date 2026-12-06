/**
 * Research-derived reading conventions, not a universal Vietnamese Pali standard.
 * See MAPPING.md and docs/SOURCES.md for the basis of each choice.
 * Mapping dictionaries are data; there is no sequential global replacement of output.
 */
const commonOnsets = {
  k: 'c', kh: 'kh', g: 'g', gh: 'g', 'ṅ': 'ng',
  c: 'ch', ch: 'ch', j: 'gi', jh: 'gi', 'ñ': 'nh',
  'ṭ': 't', 'ṭh': 'th', 'ḍ': 'đ', 'ḍh': 'đ', 'ṇ': 'n',
  t: 't', th: 'th', d: 'đ', dh: 'đ', n: 'n',
  p: 'p', ph: 'ph', b: 'b', bh: 'b', m: 'm',
  y: 'y', r: 'r', l: 'l', v: 'v', s: 'x', h: 'h', 'ḷ': 'l'
};

function freezeProfile(profile) {
  Object.freeze(profile.onsets);
  Object.freeze(profile.vowels);
  Object.freeze(profile.legend);
  return Object.freeze(profile);
}

const PROFILES_MUTABLE = {
  'vi-study': freezeProfile({
    id: 'vi-study', version: '0.3.0', label: 'Vietnamese study aid',
    description: 'Hybrid Vietnamese/Pāli spelling retaining ā, ī, ū; inspired by existing learner readings, with explicit corrections and loss reporting.',
    onsets: {...commonOnsets},
    vowels: {a: 'a', 'ā': 'ā', i: 'i', 'ī': 'ī', u: 'u', 'ū': 'ū', e: 'ê', o: 'ô'},
    shortOpenAccent: false, shortClosedA: 'a', niggahita: 'm',
    palatalNasalCoda: 'n', lateralCoda: 'l',
    legend: [
      'ā, ī, ū retain the original long-vowel marks. Read them longer than a, i, u.',
      'An acute accent on a stop-closed syllable is a reading cue, not a Pāli lexical tone.',
      'gh before i/ī/e keeps Pāli g distinct from the Vietnamese gi spelling used for j.',
      'Aspirated and retroflex distinctions remain in phoneme metadata; these spellings approximate them.',
      'Final ṃ uses m in this profile. Written m and ṃ remain distinct in the source and metadata.',
      'kv is spelled qu. An elision apostrophe (n’atthi) is read through and not shown.'
    ]
  }),
  'vi-chant': freezeProfile({
    id: 'vi-chant', version: '0.3.0', label: 'Vietnamese chanting aid',
    description: 'A consistent traditional-style approximation informed by Hộ Pháp and Vietnamese chanting examples; not a verbatim reproduction of one book.',
    onsets: {...commonOnsets, gh: 'gh', j: 'ch', jh: 'ch', dh: 'th', 'ḍh': 'th', bh: 'ph', y: 'gi'},
    vowels: {a: 'a', 'ā': 'a', i: 'i', 'ī': 'i', u: 'u', 'ū': 'u', e: 'ê', o: 'ô'},
    shortOpenAccent: true, shortClosedA: 'ă', niggahita: 'ng',
    palatalNasalCoda: 'nh', lateralCoda: 'n',
    legend: [
      'Open short a, i, u use á, í, ú; long ā, ī, ū use a, i, u. Duration is also retained in metadata.',
      'Short a in a closed syllable uses ă. An acute accent also marks a stop closure.',
      'Traditional bh→ph and dh→th are approximations; learn aspiration and voicing with audio or a teacher.',
      'Final ṃ uses ng (ăng, ing, ung). The spelling ing is an intentional nasal cue.',
      'c, ch, j and jh all use ch; a syllable-final ñ uses nh after a, i, e (anh, inh, ênh) and a final l uses n.',
      'Vietnamese accent marks are reading cues, not a prescription for chant melody.'
    ]
  })
};

/**
 * French and Portuguese respellings share one renderer (family: 'latin').
 * A reader of these languages can already read Roman letters; the respelling
 * changes only what that reader would otherwise say wrongly (c, j, ñ, u, e, ṃ)
 * and marks every aspirate with ʰ, because ph, th and ch mean other sounds there.
 */
const latinOnsets = {
  k: 'k', kh: 'kʰ', g: 'g', gh: 'gʰ', 'ṅ': 'ng',
  c: 'tch', ch: 'tchʰ', j: 'dj', jh: 'djʰ', 'ñ': 'gn',
  'ṭ': 't', 'ṭh': 'tʰ', 'ḍ': 'd', 'ḍh': 'dʰ', 'ṇ': 'n',
  t: 't', th: 'tʰ', d: 'd', dh: 'dʰ', n: 'n',
  p: 'p', ph: 'pʰ', b: 'b', bh: 'bʰ', m: 'm',
  y: 'y', r: 'r', l: 'l', v: 'v', s: 's', h: 'h', 'ḷ': 'l'
};

Object.assign(PROFILES_MUTABLE, {
  fr: freezeProfile({
    id: 'fr', version: '0.4.0', label: 'French pronunciation aid', family: 'latin',
    description: 'A French respelling following the pronunciation notes of French-language chanting books: u → ou, e → é, c → tch, j → dj, ñ → gn, final ṃ → ng.',
    onsets: {...latinOnsets},
    vowels: {a: 'a', 'ā': 'â', i: 'i', 'ī': 'î', u: 'ou', 'ū': 'oû', e: 'é', o: 'ô'},
    niggahita: 'ng', hardGBeforeFrontVowel: 'gu', yCodaAfterA: 'ï', yCoda: 'y',
    legend: [
      'â, î, oû are long: hold them about twice as long as a, i, ou.',
      'ʰ marks an aspirated consonant: a clear breath after it. pʰ is never f, tʰ is never the English th, tchʰ is tch with a breath.',
      'h is always sounded. Double consonants are held: bud-dʰa, not bu-dʰa.',
      'tch as in tchèque, dj as in djinn, gn as in mignon. Final ng as in the word langue.',
      'Read each syllable as written; do not turn in, an, on into French nasal vowels.'
    ]
  }),
  pt: freezeProfile({
    id: 'pt', version: '0.4.0', label: 'Portuguese pronunciation aid', family: 'latin',
    description: 'A Portuguese respelling following Portuguese-language pronunciation notes: c → tch, j → dj, ñ → nh, long vowels doubled, ê and ô kept closed.',
    onsets: {...latinOnsets, 'ñ': 'nh'},
    vowels: {a: 'a', 'ā': 'aa', i: 'i', 'ī': 'ii', u: 'u', 'ū': 'uu', e: 'ê', o: 'ô'},
    niggahita: 'm', hardGBeforeFrontVowel: 'gu', yCodaAfterA: 'i', yCoda: 'i',
    legend: [
      'aa, ii, uu are long: hold them about twice as long as a, i, u.',
      'ʰ marks an aspirated consonant: a clear breath after it. pʰ is never f, tchʰ is tch with a breath.',
      'h is always sounded, like a light breath. Double consonants are held: bud-dʰa, with no vowel added between them.',
      'tch as in tchau, dj as in Djalma, nh as in senha. ê and ô stay closed, also at the end of a word; no vowel is reduced or dropped.',
      'For Brazilian readers: keep t and d hard before i (ti, di, never tchi, dji), say r as in caro even at the start of a word, and l as l at the end of a syllable.'
    ]
  })
});

/** Articulatory features preserve distinctions that a Vietnamese spelling may merge. */
export const PALI_FEATURES = Object.freeze(Object.fromEntries([
  ['k','velar','stop',false,false], ['kh','velar','stop',false,true],
  ['g','velar','stop',true,false], ['gh','velar','stop',true,true], ['ṅ','velar','nasal',true,false],
  ['c','palatal','stop',false,false], ['ch','palatal','stop',false,true],
  ['j','palatal','stop',true,false], ['jh','palatal','stop',true,true], ['ñ','palatal','nasal',true,false],
  ['ṭ','retroflex','stop',false,false], ['ṭh','retroflex','stop',false,true],
  ['ḍ','retroflex','stop',true,false], ['ḍh','retroflex','stop',true,true], ['ṇ','retroflex','nasal',true,false],
  ['t','dental','stop',false,false], ['th','dental','stop',false,true],
  ['d','dental','stop',true,false], ['dh','dental','stop',true,true], ['n','dental','nasal',true,false],
  ['p','labial','stop',false,false], ['ph','labial','stop',false,true],
  ['b','labial','stop',true,false], ['bh','labial','stop',true,true], ['m','labial','nasal',true,false],
  ['y','palatal','approximant',true,false], ['r','coronal','rhotic',true,false],
  ['l','dental','lateral',true,false], ['v','labial','approximant',true,false],
  ['s','dental','sibilant',false,false], ['h','glottal','fricative',true,false],
  ['ḷ','retroflex','lateral',true,false], ['ṃ','contextual','niggahita',true,false]
].map(([pali,place,manner,voiced,aspirated]) => [pali, Object.freeze({pali,place,manner,voiced,aspirated})])));

export function addAcute(vowel) {
  return (vowel.normalize('NFD') + '\u0301').normalize('NFC');
}

export const PROFILES = Object.freeze(PROFILES_MUTABLE);
