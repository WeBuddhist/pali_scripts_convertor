/// Pali to Vietnamese pronunciation aid.
///
/// A Dart port of the engine in `vietnamese/src` of the JavaScript package
/// (engine 0.3.0). The rules and their sources are documented in
/// `vietnamese/MAPPING.md` on the main branch. `test/vietnamese_golden.json`
/// holds readings produced by the JavaScript engine; the Dart tests require
/// this port to give the same output.
///
/// Offsets count Unicode code points of [VietnameseResult.normalizedText].
library;

import 'pali_script_convertor.dart' show Scripts, convertPali;

const String vietnameseEngineVersion = '0.4.0';

class VietnameseProfile {
  const VietnameseProfile({
    required this.id,
    required this.version,
    required this.label,
    required this.onsets,
    required this.vowels,
    required this.shortOpenAccent,
    required this.shortClosedA,
    required this.niggahita,
    required this.palatalNasalCoda,
    required this.lateralCoda,
    this.family = 'vietnamese',
    this.hardGBeforeFrontVowel = 'gu',
    this.yCodaAfterA = 'i',
    this.yCoda = 'i',
  });

  final String id;
  final String version;
  final String label;
  final Map<String, String> onsets;
  final Map<String, String> vowels;
  final bool shortOpenAccent;
  final String shortClosedA;
  final String niggahita;
  final String palatalNasalCoda;
  final String lateralCoda;

  /// `vietnamese`, or `latin` for the French and Portuguese respellings.
  final String family;
  final String hardGBeforeFrontVowel;
  final String yCodaAfterA;
  final String yCoda;
}

/// French and Portuguese share these onsets; every aspirate is marked with ʰ.
const Map<String, String> _latinOnsets = <String, String>{
  'k': 'k', 'kh': 'kʰ', 'g': 'g', 'gh': 'gʰ', 'ṅ': 'ng',
  'c': 'tch', 'ch': 'tchʰ', 'j': 'dj', 'jh': 'djʰ', 'ñ': 'gn',
  'ṭ': 't', 'ṭh': 'tʰ', 'ḍ': 'd', 'ḍh': 'dʰ', 'ṇ': 'n',
  't': 't', 'th': 'tʰ', 'd': 'd', 'dh': 'dʰ', 'n': 'n',
  'p': 'p', 'ph': 'pʰ', 'b': 'b', 'bh': 'bʰ', 'm': 'm',
  'y': 'y', 'r': 'r', 'l': 'l', 'v': 'v', 's': 's', 'h': 'h', 'ḷ': 'l',
};

const Map<String, String> _latinStopCodas = <String, String>{
  'k': 'k', 'kh': 'k', 'g': 'g', 'gh': 'g', 'c': 't', 'ch': 't', 'j': 'd', 'jh': 'd',
  'ṭ': 't', 'ṭh': 't', 'ḍ': 'd', 'ḍh': 'd', 't': 't', 'th': 't', 'd': 'd', 'dh': 'd',
  'p': 'p', 'ph': 'p', 'b': 'b', 'bh': 'b',
};

const Map<String, String> _commonOnsets = <String, String>{
  'k': 'c', 'kh': 'kh', 'g': 'g', 'gh': 'g', 'ṅ': 'ng',
  'c': 'ch', 'ch': 'ch', 'j': 'gi', 'jh': 'gi', 'ñ': 'nh',
  'ṭ': 't', 'ṭh': 'th', 'ḍ': 'đ', 'ḍh': 'đ', 'ṇ': 'n',
  't': 't', 'th': 'th', 'd': 'đ', 'dh': 'đ', 'n': 'n',
  'p': 'p', 'ph': 'ph', 'b': 'b', 'bh': 'b', 'm': 'm',
  'y': 'y', 'r': 'r', 'l': 'l', 'v': 'v', 's': 'x', 'h': 'h', 'ḷ': 'l',
};

/// The reading profiles: `vi-study` (default), `vi-chant`, `fr` and `pt`.
final Map<String, VietnameseProfile> vietnameseProfiles = <String, VietnameseProfile>{
  'vi-study': const VietnameseProfile(
    id: 'vi-study',
    version: '0.3.0',
    label: 'Vietnamese study aid',
    onsets: _commonOnsets,
    vowels: <String, String>{'a': 'a', 'ā': 'ā', 'i': 'i', 'ī': 'ī', 'u': 'u', 'ū': 'ū', 'e': 'ê', 'o': 'ô'},
    shortOpenAccent: false,
    shortClosedA: 'a',
    niggahita: 'm',
    palatalNasalCoda: 'n',
    lateralCoda: 'l',
  ),
  'vi-chant': VietnameseProfile(
    id: 'vi-chant',
    version: '0.3.0',
    label: 'Vietnamese chanting aid',
    onsets: <String, String>{
      ..._commonOnsets,
      'gh': 'gh', 'j': 'ch', 'jh': 'ch', 'dh': 'th', 'ḍh': 'th', 'bh': 'ph', 'y': 'gi',
    },
    vowels: const <String, String>{'a': 'a', 'ā': 'a', 'i': 'i', 'ī': 'i', 'u': 'u', 'ū': 'u', 'e': 'ê', 'o': 'ô'},
    shortOpenAccent: true,
    shortClosedA: 'ă',
    niggahita: 'ng',
    palatalNasalCoda: 'nh',
    lateralCoda: 'n',
  ),
  'fr': const VietnameseProfile(
    id: 'fr',
    version: '0.4.0',
    label: 'French pronunciation aid',
    family: 'latin',
    onsets: _latinOnsets,
    vowels: <String, String>{'a': 'a', 'ā': 'â', 'i': 'i', 'ī': 'î', 'u': 'ou', 'ū': 'oû', 'e': 'é', 'o': 'ô'},
    shortOpenAccent: false,
    shortClosedA: 'a',
    niggahita: 'ng',
    palatalNasalCoda: 'n',
    lateralCoda: 'l',
    yCodaAfterA: 'ï',
    yCoda: 'y',
  ),
  'pt': VietnameseProfile(
    id: 'pt',
    version: '0.4.0',
    label: 'Portuguese pronunciation aid',
    family: 'latin',
    onsets: <String, String>{..._latinOnsets, 'ñ': 'nh'},
    vowels: const <String, String>{'a': 'a', 'ā': 'aa', 'i': 'i', 'ī': 'ii', 'u': 'u', 'ū': 'uu', 'e': 'ê', 'o': 'ô'},
    shortOpenAccent: false,
    shortClosedA: 'a',
    niggahita: 'm',
    palatalNasalCoda: 'n',
    lateralCoda: 'l',
  ),
};

/// The same map under a language-neutral name.
Map<String, VietnameseProfile> get pronunciationProfiles => vietnameseProfiles;

class VietnameseIssue {
  const VietnameseIssue(this.code, this.message, this.severity, this.sourceStart, this.sourceEnd);

  final String code;
  final String message;

  /// `error`, `warning` or `info`.
  final String severity;
  final int sourceStart;
  final int sourceEnd;

  @override
  String toString() => '$severity $code [$sourceStart, $sourceEnd): $message';
}

class VietnameseAlignmentUnit {
  const VietnameseAlignmentUnit({
    required this.kind,
    required this.sourceStart,
    required this.sourceEnd,
    required this.outputStart,
    required this.outputEnd,
    required this.sourceText,
    required this.text,
  });

  /// `syllable`, `syllable-separator`, `separator` or `unresolved`.
  final String kind;
  final int sourceStart;
  final int sourceEnd;
  final int outputStart;
  final int outputEnd;
  final String sourceText;
  final String text;
}

class VietnameseResult {
  const VietnameseResult({
    required this.inputText,
    required this.romanText,
    required this.normalizedText,
    required this.profile,
    required this.conversionStatus,
    required this.needsReview,
    required this.phoneticText,
    required this.previewText,
    required this.alignment,
    required this.issues,
    required this.words,
    required this.syllables,
  });

  /// The text passed in.
  final String inputText;

  /// The Roman text that was read (equal to [inputText] for Roman input).
  final String romanText;

  /// [romanText] with composed letters and spelling aliases applied. Offsets refer to it.
  final String normalizedText;
  final String profile;

  /// `complete`, `partial` or `rejected`.
  final String conversionStatus;
  final bool needsReview;

  /// The reading, or null when a strict conversion is rejected.
  final String? phoneticText;

  /// The reading with unreadable words marked as ⟦…⟧.
  final String previewText;
  final List<VietnameseAlignmentUnit> alignment;
  final List<VietnameseIssue> issues;
  final int words;
  final int syllables;

  String get engineVersion => vietnameseEngineVersion;

  /// Always `unreviewed`: no teacher has approved automatic output.
  String get reviewStatus => 'unreviewed';
  int get errorCount => issues.where((VietnameseIssue i) => i.severity == 'error').length;
  int get warningCount => issues.where((VietnameseIssue i) => i.severity == 'warning').length;
}

const Set<String> _vowels = <String>{'a', 'ā', 'i', 'ī', 'u', 'ū', 'e', 'o'};
const Set<String> _digraphs = <String>{'kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh'};
const Set<String> _consonants = <String>{
  'k', 'kh', 'g', 'gh', 'ṅ', 'c', 'ch', 'j', 'jh', 'ñ',
  'ṭ', 'ṭh', 'ḍ', 'ḍh', 'ṇ', 't', 'th', 'd', 'dh', 'n',
  'p', 'ph', 'b', 'bh', 'm', 'y', 'r', 'l', 'v', 's', 'h', 'ḷ', 'ṃ',
};
const Map<String, Set<String>> _homorganicStops = <String, Set<String>>{
  'ṅ': <String>{'k', 'kh', 'g', 'gh'},
  'ñ': <String>{'c', 'ch', 'j', 'jh'},
  'ṇ': <String>{'ṭ', 'ṭh', 'ḍ', 'ḍh'},
  'n': <String>{'t', 'th', 'd', 'dh'},
  'm': <String>{'p', 'ph', 'b', 'bh'},
};
const Set<String> _glides = <String>{'y', 'r', 'v', 'l'};
const Set<String> _obstruents = <String>{
  'k', 'kh', 'g', 'gh', 'c', 'ch', 'j', 'jh', 'ṭ', 'ṭh', 'ḍ', 'ḍh',
  't', 'th', 'd', 'dh', 'p', 'ph', 'b', 'bh', 's',
};
const Set<String> _hPartners = <String>{'ñ', 'ṇ', 'n', 'm', 'y', 'l', 'ḷ', 'v'};
const Set<String> _afterH = <String>{'m', 'n', 'ṇ', 'v', 'y'};
const Set<String> _sandhiFinals = <String>{'m', 'd', 'n', 't', 'r', 'ñ'};
const Set<String> _elisionMarks = <String>{"'", '’', 'ʼ'};
const Set<String> _hyphens = <String>{'-', '‐'};
const Set<String> _closingQuotes = <String>{"'", '’', '"', '”'};
const Set<String> _inlineSpaces = <String>{' ', '\t', ' '};
const Set<String> _nasalLetters = <String>{'n', 'ñ', 'ṅ', 'm'};
const Map<String, String> _aliases = <String, String>{
  'ṁ': 'ṃ', 'ŋ': 'ṃ', 'Ṁ': 'Ṃ', 'Ŋ': 'Ṃ',
  'â': 'ā', 'î': 'ī', 'û': 'ū', 'ê': 'e', 'ô': 'o', 'ō': 'o', 'ȏ': 'o', 'ē': 'e',
  'Â': 'Ā', 'Î': 'Ī', 'Û': 'Ū', 'Ê': 'E', 'Ô': 'O', 'Ō': 'O', 'Ȏ': 'O', 'Ē': 'E',
};

/// Base letter + combining mark → composed letter, for the letters Pali uses.
const Map<String, String> _compositions = <String, String>{
  'ā': 'ā', 'ī': 'ī', 'ū': 'ū', 'ē': 'ē', 'ō': 'ō',
  'Ā': 'Ā', 'Ī': 'Ī', 'Ū': 'Ū', 'Ē': 'Ē', 'Ō': 'Ō',
  'ṃ': 'ṃ', 'Ṃ': 'Ṃ', 'ṁ': 'ṁ', 'Ṁ': 'Ṁ',
  'ṅ': 'ṅ', 'Ṅ': 'Ṅ', 'ñ': 'ñ', 'Ñ': 'Ñ', 'ṇ': 'ṇ', 'Ṇ': 'Ṇ',
  'ṭ': 'ṭ', 'Ṭ': 'Ṭ', 'ḍ': 'ḍ', 'Ḍ': 'Ḍ', 'ḷ': 'ḷ', 'Ḷ': 'Ḷ',
  'â': 'â', 'î': 'î', 'û': 'û', 'ê': 'ê', 'ô': 'ô',
  'Â': 'Â', 'Î': 'Î', 'Û': 'Û', 'Ê': 'Ê', 'Ô': 'Ô',
};
const Map<String, String> _acute = <String, String>{
  'a': 'á', 'ă': 'ắ', 'â': 'ấ', 'e': 'é', 'ê': 'ế', 'i': 'í', 'o': 'ó', 'ô': 'ố', 'u': 'ú', 'y': 'ý',
  'ā': 'ā́', 'ī': 'ī́', 'ū': 'ū́', 'ȳ': 'ȳ́',
};
const Set<String> _aspirates = _digraphs;
const Set<String> _retroflexes = <String>{'ṭ', 'ṭh', 'ḍ', 'ḍh', 'ṇ', 'ḷ'};
const Set<String> _frontVowels = <String>{'i', 'ī', 'e'};
const Set<String> _velars = <String>{'k', 'kh', 'g', 'gh'};
const Set<String> _palatals = <String>{'c', 'ch', 'j', 'jh'};
const Set<String> _dentalsRetroflexes = <String>{'t', 'th', 'd', 'dh', 'ṭ', 'ṭh', 'ḍ', 'ḍh'};
const Set<String> _labials = <String>{'p', 'ph', 'b', 'bh'};
const Set<String> _palatalRimeVowels = <String>{'a', 'ā', 'i', 'ī', 'e'};
const Map<String, String> _glideMedial = <String, String>{'a': 'o', 'ā': 'o', 'e': 'u', 'i': 'u', 'ī': 'u'};
const Set<String> _nasals = <String>{'ṅ', 'ñ', 'ṇ', 'n', 'm', 'ṃ'};

final RegExp _letter = RegExp(r'\p{L}', unicode: true);
final RegExp _mark = RegExp(r'\p{M}', unicode: true);
final RegExp _whitespace = RegExp(r'\s', unicode: true);
final RegExp _separatorForbidden = RegExp(r'[\p{L}\p{M}\p{N}\r\n]', unicode: true);

List<String> _points(String text) => text.runes.map(String.fromCharCode).toList();

String _normalize(String raw) {
  final List<String> out = <String>[];
  for (final String point in _points(raw)) {
    if (out.isNotEmpty) {
      final String? composed = _compositions['${out.last}$point'];
      if (composed != null) {
        out[out.length - 1] = composed;
        continue;
      }
    }
    out.add(point);
  }
  return out.map((String p) => _aliases[p] ?? p).join();
}

class _Grapheme {
  _Grapheme(this.text, this.value, this.kind, this.start, this.end);
  final String text;
  final String value;
  final String kind;
  final int start;
  final int end;
}

class _Syllable {
  _Syllable(this.onset, this.vowel, this.coda);
  final List<_Grapheme> onset;
  final _Grapheme vowel;
  final List<_Grapheme> coda;
  List<_Grapheme> get members => <_Grapheme>[...onset, vowel, ...coda];
  int get start => members.first.start;
  int get end => members.last.end;
  String get text => members.map((_Grapheme g) => g.text).join();
}

class _Token {
  _Token(this.word, this.text, this.start, this.end);
  final bool word;
  final String text;
  final int start;
  final int end;
  List<_Syllable> syllables = <_Syllable>[];
  List<VietnameseIssue> issues = <VietnameseIssue>[];
}

List<bool> _wordFlags(List<String> points) {
  final List<bool> flags = List<bool>.filled(points.length, false);
  for (var i = 0; i < points.length; i++) {
    if (_letter.hasMatch(points[i])) {
      flags[i] = true;
    } else if (_mark.hasMatch(points[i])) {
      // A mark belongs to a word when it follows one, or starts the text.
      flags[i] = i == 0 || flags[i - 1];
    }
  }
  // Markdown footnote references such as [^f1] are not Pali.
  for (var i = 0; i < points.length - 2; i++) {
    if (points[i] != '[' || points[i + 1] != '^') continue;
    var end = i + 2;
    while (end < points.length && end - i <= 24 && points[end] != ']' && !_whitespace.hasMatch(points[end])) {
      end++;
    }
    if (end < points.length && points[end] == ']') {
      for (var j = i; j <= end; j++) {
        flags[j] = false;
      }
    }
  }
  bool letterAt(int index) => index >= 0 && index < points.length && flags[index] && _letter.hasMatch(points[index]);
  for (var i = 1; i < points.length - 1; i++) {
    if (flags[i] || !letterAt(i - 1)) continue;
    final String before = points[i - 1].toLowerCase();
    if (_elisionMarks.contains(points[i]) && _consonants.contains(before) && before != 'ṃ') {
      var next = i + 1;
      while (next < points.length && _inlineSpaces.contains(points[next])) {
        next++;
      }
      if (letterAt(next)) {
        for (var j = i; j < next; j++) {
          flags[j] = true;
        }
        continue;
      }
    }
    if (_hyphens.contains(points[i]) && letterAt(i + 1)) {
      flags[i] = true;
      continue;
    }
    if (_closingQuotes.contains(points[i]) &&
        _vowels.contains(before) &&
        letterAt(i + 1) &&
        letterAt(i + 2) &&
        _nasalLetters.contains(points[i + 1].toLowerCase()) &&
        !_vowels.contains(points[i + 2].toLowerCase())) {
      flags[i] = true;
    }
  }
  return flags;
}

List<_Grapheme> _readGraphemes(List<String> points, int start, int end) {
  final List<_Grapheme> graphemes = <_Grapheme>[];
  for (var i = start; i < end;) {
    final String pair = points.sublist(i, i + 2 > end ? end : i + 2).join().toLowerCase();
    final int width = _digraphs.contains(pair) ? 2 : 1;
    final String text = points.sublist(i, i + width).join();
    final String value = text.toLowerCase();
    final String kind = _vowels.contains(value)
        ? 'vowel'
        : _consonants.contains(value)
            ? 'consonant'
            : (_elisionMarks.contains(value) ||
                    _hyphens.contains(value) ||
                    _closingQuotes.contains(value) ||
                    _inlineSpaces.contains(value))
                ? 'elision'
                : 'unknown';
    graphemes.add(_Grapheme(text, value, kind, i, i + width));
    i += width;
  }
  return graphemes;
}

bool _routineMedialPair(String left, String right) {
  return left == right ||
      (_digraphs.contains(right) && right.substring(0, right.length - 1) == left) ||
      (_homorganicStops[left]?.contains(right) ?? false) ||
      left == 'ṃ' ||
      (left == 'n' && _homorganicStops['ṅ']!.contains(right)) ||
      (_glides.contains(right) && left != 'ṃ') ||
      left == 's' ||
      (right == 'h' && _hPartners.contains(left)) ||
      (left == 'h' && _afterH.contains(right));
}

bool _routineOnset(List<_Grapheme> onset) {
  final List<String> values = onset.map((_Grapheme g) => g.value).toList();
  if (values.length == 2) {
    return (_glides.contains(values[1]) && values[0] != 'ṃ') ||
        values[0] == 's' ||
        (values[1] == 'h' && _hPartners.contains(values[0]));
  }
  return values.length == 3 && values[0] == 's' && _obstruents.contains(values[1]) && _glides.contains(values[2]);
}

List<_Syllable> _syllabify(List<_Grapheme> graphemes, List<VietnameseIssue> issues) {
  final List<int> vowelIndexes = <int>[];
  for (var i = 0; i < graphemes.length; i++) {
    if (graphemes[i].kind == 'vowel') vowelIndexes.add(i);
  }
  void add(String code, String message, String severity, List<_Grapheme> group) {
    issues.add(VietnameseIssue(code, message, severity, group.first.start, group.last.end));
  }

  if (vowelIndexes.isEmpty) {
    add('NO_VOWEL', 'No written Pāli vowel; the sequence is preserved without an invented pronunciation.', 'error', graphemes);
    return <_Syllable>[];
  }
  var onset = graphemes.sublist(0, vowelIndexes[0]);
  if (onset.any((_Grapheme g) => g.value == 'ṃ')) {
    add('NIGGAHITA_ONSET', 'Niggahīta occurs before the first vowel and cannot be treated as an ordinary onset.', 'error', onset);
  }
  if (onset.length > 1 && !_routineOnset(onset)) {
    add('COMPLEX_ONSET', 'An unusual initial consonant cluster is preserved; its pronunciation needs profile review.', 'warning', onset);
  }
  final List<_Syllable> syllables = <_Syllable>[];
  for (var i = 0; i < vowelIndexes.length; i++) {
    final _Grapheme vowel = graphemes[vowelIndexes[i]];
    final bool last = i + 1 >= vowelIndexes.length;
    final List<_Grapheme> between = graphemes.sublist(vowelIndexes[i] + 1, last ? graphemes.length : vowelIndexes[i + 1]);
    var coda = <_Grapheme>[];
    var nextOnset = <_Grapheme>[];
    if (last) {
      coda = between;
      if (coda.length > 1) {
        add('COMPLEX_FINAL_CLUSTER', 'A final consonant cluster is preserved; check elision, source spelling, or missing vowels.', 'warning', coda);
      } else if (coda.length == 1 && coda[0].value != 'ṃ') {
        final bool sandhi = _sandhiFinals.contains(coda[0].value);
        add(
            'FINAL_CONSONANT',
            sandhi
                ? 'A word-final sandhi consonant is preserved as written.'
                : 'A final consonant other than niggahīta is preserved; check source spelling or elision.',
            sandhi ? 'info' : 'warning',
            coda);
      }
    } else if (between.length == 1) {
      if (between[0].value == 'ṃ') {
        coda = between;
        add('NIGGAHITA_BEFORE_VOWEL', 'Niggahīta before a following vowel is retained as a coda; review this boundary.', 'warning', between);
      } else {
        nextOnset = between;
      }
    } else if (between.length >= 2) {
      if (between.last.value == 'ṃ') {
        coda = between;
        add('NIGGAHITA_POSITION', 'A consonant sequence ending in niggahīta before a vowel needs source review.', 'error', between);
      } else {
        final List<String> values = between.map((_Grapheme g) => g.value).toList();
        final bool afterNiggahita = values.length > 2 && values[0] == 'ṃ';
        final bool keepPair = (values.length == 3 && _glides.contains(values[2]) && _obstruents.contains(values[1])) ||
            (values.length == 2 && (values[0] == 'v' || (values[0] == 'h' && _glides.contains(values[1]))));
        final int cut = afterNiggahita ? 1 : between.length - (keepPair ? 2 : 1);
        coda = between.sublist(0, cut);
        nextOnset = between.sublist(cut);
        if (between.length > 2) {
          final bool routine = afterNiggahita ? _routineOnset(nextOnset) : keepPair && _routineMedialPair(values[0], values[1]);
          if (!routine) {
            add('COMPLEX_CLUSTER', 'A cluster of three or more consonant graphemes is provisionally split; review the boundary.', 'warning', between);
          }
        } else if (!_routineMedialPair(values[0], values[1])) {
          add('CLUSTER_REVIEW', 'This consonant pair is provisionally split across syllables; review profile-specific pronunciation.', 'warning', between);
        }
        if (coda.skip(1).any((_Grapheme g) => g.value == 'ṃ')) {
          add('NIGGAHITA_POSITION', 'Niggahīta follows another consonant inside a provisional coda; review the source.', 'error', coda);
        }
      }
    }
    syllables.add(_Syllable(onset, vowel, coda));
    onset = nextOnset;
  }
  return syllables;
}

List<_Token> _analyze(List<String> points, List<VietnameseIssue> issues) {
  final List<bool> flags = _wordFlags(points);
  final List<_Token> tokens = <_Token>[];
  for (var start = 0; start < points.length;) {
    final bool word = flags[start];
    var end = start + 1;
    while (end < points.length && flags[end] == word) {
      end++;
    }
    final _Token token = _Token(word, points.sublist(start, end).join(), start, end);
    if (word) {
      final List<_Grapheme> graphemes = _readGraphemes(points, start, end);
      for (final _Grapheme g in graphemes) {
        if (g.kind != 'unknown') continue;
        final bool isLetter = _letter.hasMatch(g.text);
        token.issues.add(VietnameseIssue(
            isLetter ? 'UNSUPPORTED_LETTER' : 'UNSUPPORTED_MARK',
            'Unsupported ${isLetter ? 'letter' : 'combining mark'} "${g.text}"; the word is preserved.',
            'error',
            g.start,
            g.end));
      }
      if (token.issues.isEmpty) {
        final List<_Grapheme> sounds = graphemes.where((_Grapheme g) => g.kind != 'elision').toList();
        token.syllables = _syllabify(sounds, token.issues);
      }
      issues.addAll(token.issues);
    }
    tokens.add(token);
    start = end;
  }
  return tokens;
}

class _Coda {
  _Coda(this.text, this.stop);
  String text;
  final bool stop;
}

class _Config {
  _Config(this.niggahita, this.assimilate, this.labialV);
  final String niggahita;
  final bool assimilate;
  final String labialV;
}

String _palatalNasal(String vowel, VietnameseProfile profile) =>
    profile.palatalNasalCoda == 'nh' && _palatalRimeVowels.contains(vowel) ? 'nh' : 'n';

String _onsetReading(_Grapheme g, String vowel, bool adjacent, VietnameseProfile profile, List<VietnameseIssue> issues) {
  final String p = g.value;
  String? text = profile.onsets[p];
  if (text == null) {
    issues.add(VietnameseIssue('UNMAPPED_ONSET', 'This onset has no pronunciation rule.', 'error', g.start, g.end));
    return '';
  }
  if (_aspirates.contains(p)) {
    issues.add(VietnameseIssue('ASPIRATION_APPROXIMATION',
        'Vietnamese spelling does not fully specify this aspirated Pāli consonant; use the pronunciation legend.', 'info', g.start, g.end));
  }
  if (_retroflexes.contains(p)) {
    issues.add(VietnameseIssue('RETROFLEX_APPROXIMATION',
        'The reading aid uses an approximate Vietnamese consonant; retain the retroflex tongue position.', 'info', g.start, g.end));
  }
  if (p == 'j' || p == 'jh' || p == 'y' || p == 'v') {
    issues.add(VietnameseIssue('REGIONAL_READING_CUE',
        'This Vietnamese cue is convention- and accent-dependent; its Pāli sound is retained in the source.', 'info', g.start, g.end));
  }
  if (adjacent && _frontVowels.contains(vowel)) {
    if (p == 'k') text = 'k';
    if (p == 'g' || (p == 'gh' && profile.id == 'vi-study')) text = 'gh';
    if (p == 'ṅ') text = 'ngh';
  }
  return text;
}

_Coda _codaReading(_Grapheme g, String vowel, String? nextOnset, VietnameseProfile profile, _Config config, List<VietnameseIssue> issues) {
  final String p = g.value;
  void note(String code, String message, String severity) {
    issues.add(VietnameseIssue(code, message, severity, g.start, g.end));
  }

  if (p == 'ṃ') {
    final String fallback = config.niggahita == 'profile' ? profile.niggahita : config.niggahita;
    if (!config.assimilate || nextOnset == null) return _Coda(fallback, false);
    if (_velars.contains(nextOnset) || nextOnset == 'ṅ') return _Coda('ng', false);
    if (_palatals.contains(nextOnset) || nextOnset == 'ñ') return _Coda(_palatalNasal(vowel, profile), false);
    if (_dentalsRetroflexes.contains(nextOnset) || nextOnset == 'n' || nextOnset == 'ṇ') return _Coda('n', false);
    if (_labials.contains(nextOnset) || nextOnset == 'm') return _Coda('m', false);
    return _Coda(fallback, false);
  }
  if (_velars.contains(p)) return _Coda(_frontVowels.contains(vowel) ? 'ch' : 'c', true);
  if (_palatals.contains(p) || _dentalsRetroflexes.contains(p) || p == 's') {
    if (p == 's') {
      note('S_CODA_APPROXIMATION', 'A syllable-final s uses the traditional stop-like t reading cue; it is not an IPA transcription.', 'info');
    }
    return _Coda('t', true);
  }
  if (_labials.contains(p)) return _Coda('p', true);
  if (_nasals.contains(p)) {
    if (p == 'n' && nextOnset != null && _velars.contains(nextOnset)) {
      note('N_BEFORE_VELAR', 'Written n before a velar stop is read as the velar nasal ng (the source probably stands for ṅ).', 'info');
      return _Coda('ng', false);
    }
    final String text = p == 'ṅ'
        ? 'ng'
        : p == 'm'
            ? 'm'
            : p == 'ñ'
                ? _palatalNasal(vowel, profile)
                : 'n';
    if ((p == 'ñ' && text == 'n') || p == 'ṇ') {
      note('NASAL_PLACE_APPROXIMATION', 'This nasal uses n in the selected reading convention; the original place of articulation is in the source.', 'info');
    }
    return _Coda(text, false);
  }
  if (p == 'y') return _Coda(vowel == 'i' || vowel == 'ī' ? 'y' : 'i', false);
  if (p == 'h' && nextOnset == 'm') {
    note('HM_READ_AS_MH', 'Written hm is read mh, as in traditional recitation (brahma → bram-ha).', 'info');
    return _Coda('m', false);
  }
  if (p == 'l' || p == 'ḷ') {
    note(
        'LATERAL_CODA_APPROXIMATION',
        profile.lateralCoda == 'n'
            ? 'A syllable-final l uses the traditional n cue; keep the tongue in the l position.'
            : 'A syllable-final l is kept as written; Vietnamese spelling has no final l.',
        'info');
    return _Coda(profile.lateralCoda, false);
  }
  if (p == 'r' || p == 'h' || p == 'v') {
    note('NON_VIETNAMESE_CODA',
        'This coda has no ordinary Vietnamese spelling equivalent. It is retained rather than deleted or supplied with a vowel.', 'warning');
    return _Coda(p, false);
  }
  note('UNMAPPED_CODA', 'This coda has no pronunciation rule.', 'error');
  return _Coda('', false);
}

/// French and Portuguese respelling: same syllables, different letters.
String _renderLatinSyllable(_Syllable s, _Syllable? next, _Syllable? previous, VietnameseProfile profile, _Config config, List<VietnameseIssue> issues) {
  final String vowel = s.vowel.value;
  final String? nextOnset = next != null && next.onset.isNotEmpty ? next.onset.first.value : null;
  final List<String> onsetParts = <String>[];
  for (var i = 0; i < s.onset.length; i++) {
    final _Grapheme g = s.onset[i];
    final String p = g.value;
    if (_retroflexes.contains(p)) {
      issues.add(VietnameseIssue('RETROFLEX_APPROXIMATION',
          'The reading aid uses the plain consonant; curl the tongue back for the retroflex sound.', 'info', g.start, g.end));
    }
    if (p == 'v' && config.labialV == 'glide') {
      onsetParts.add('w');
    } else if (p == 'g' && i == s.onset.length - 1 && _frontVowels.contains(vowel)) {
      onsetParts.add(profile.hardGBeforeFrontVowel);
    } else {
      onsetParts.add(profile.onsets[p]!);
    }
  }
  if (onsetParts.length == 1 && s.onset[0].value == 'm' && previous != null && previous.coda.isNotEmpty && previous.coda.last.value == 'h') {
    onsetParts[0] = 'h';
  }
  final StringBuffer coda = StringBuffer();
  for (final _Grapheme g in s.coda) {
    final String p = g.value;
    if (p == 'ṃ') {
      final String fallback = config.niggahita == 'profile' ? profile.niggahita : config.niggahita;
      if (!config.assimilate || nextOnset == null) {
        coda.write(fallback);
      } else if (_labials.contains(nextOnset) || nextOnset == 'm') {
        coda.write('m');
      } else if (_velars.contains(nextOnset) ||
          _palatals.contains(nextOnset) ||
          _dentalsRetroflexes.contains(nextOnset) ||
          nextOnset == 'ṅ' ||
          nextOnset == 'ñ' ||
          nextOnset == 'n' ||
          nextOnset == 'ṇ') {
        coda.write('n');
      } else {
        coda.write(fallback);
      }
    } else if (_latinStopCodas.containsKey(p)) {
      coda.write(_latinStopCodas[p]);
    } else if (p == 'm') {
      coda.write('m');
    } else if (_nasals.contains(p)) {
      coda.write('n');
    } else if (p == 'y') {
      coda.write(vowel == 'i' || vowel == 'ī' ? 'y' : (vowel == 'a' || vowel == 'ā' ? profile.yCodaAfterA : profile.yCoda));
    } else if (p == 'h' && nextOnset == 'm') {
      issues.add(VietnameseIssue('HM_READ_AS_MH', 'Written hm is read mh, as in traditional recitation (brahma → bram-ha).', 'info', g.start, g.end));
      coda.write('m');
    } else if (p == 'l' || p == 'ḷ') {
      coda.write('l');
    } else if (p == 's' || p == 'r') {
      coda.write(p);
    } else if (p == 'h' || p == 'v') {
      issues.add(VietnameseIssue('UNUSUAL_CODA',
          'This consonant closes a syllable, which is unusual in Pāli; it is kept as written.', 'warning', g.start, g.end));
      coda.write(p);
    } else {
      issues.add(VietnameseIssue('UNMAPPED_CODA', 'This coda has no pronunciation rule.', 'error', g.start, g.end));
    }
  }
  return onsetParts.join() + profile.vowels[vowel]! + coda.toString();
}

String _renderSyllable(_Syllable s, _Syllable? next, _Syllable? previous, VietnameseProfile profile, _Config config, List<VietnameseIssue> issues) {
  if (profile.family == 'latin') return _renderLatinSyllable(s, next, previous, profile, config, issues);
  final String vowel = s.vowel.value;
  final String? nextOnset = next != null && next.onset.isNotEmpty ? next.onset.first.value : null;
  final List<String> onsetValues = s.onset.map((_Grapheme g) => g.value).toList();
  final List<String> onsetParts = <String>[
    for (var i = 0; i < s.onset.length; i++) _onsetReading(s.onset[i], vowel, i == s.onset.length - 1, profile, issues),
  ];
  final int lastOnset = onsetValues.length - 1;
  if (onsetValues.length == 1 && onsetValues[0] == 'm' && previous != null && previous.coda.isNotEmpty && previous.coda.last.value == 'h') {
    onsetParts[0] = 'h';
  }
  var medial = '';
  if (config.labialV == 'glide' && lastOnset >= 0 && onsetValues[lastOnset] == 'v' && _glideMedial.containsKey(vowel)) {
    medial = _glideMedial[vowel]!;
    if (lastOnset > 0) onsetParts[lastOnset] = '';
  }
  if (lastOnset > 0 && onsetValues[lastOnset] == 'v' && onsetValues[lastOnset - 1] == 'k') {
    onsetParts[lastOnset - 1] = 'q';
    onsetParts[lastOnset] = 'u';
    medial = '';
  }
  var onset = onsetParts.join() + medial;
  final List<_Coda> coda = s.coda.map((_Grapheme g) => _codaReading(g, vowel, nextOnset, profile, config, issues)).toList();
  var nucleus = profile.vowels[vowel]!;
  if (vowel == 'a' && coda.isNotEmpty) {
    nucleus = coda[0].text == 'nh' ? 'a' : profile.shortClosedA;
  }
  if (medial == 'u' && (vowel == 'i' || vowel == 'ī') && !(coda.isNotEmpty && coda[0].text == 'y')) {
    nucleus = nucleus.replaceFirst('i', 'y').replaceFirst('ī', 'ȳ');
  }
  if (profile.id == 'vi-chant' && s.coda.length == 1 && s.coda[0].value == 'y' && (vowel == 'a' || vowel == 'e')) {
    nucleus = 'â';
    coda[0].text = 'y';
    issues.add(VietnameseIssue('GLIDE_NUCLEUS_APPROXIMATION',
        'This traditional ây cue approximates an a/e plus y sequence; the original vowel remains in the source.', 'info', s.start, s.end));
  }
  final bool stopClosed = coda.any((_Coda c) => c.stop);
  final bool shortOpen = profile.shortOpenAccent && coda.isEmpty && (vowel == 'a' || vowel == 'i' || vowel == 'u');
  if (stopClosed || shortOpen) nucleus = _acute[nucleus] ?? nucleus;
  if (profile.id == 'vi-chant' && coda.isNotEmpty && (vowel == 'ī' || vowel == 'ū')) {
    issues.add(VietnameseIssue('VOWEL_LENGTH_DISPLAY_MERGER',
        'This traditional spelling can look identical to a short-vowel syllable. Read the long vowel indicated in the original.', 'info',
        s.vowel.start, s.vowel.end));
  }
  if (onset.endsWith('gi') && (vowel == 'i' || (vowel == 'ī' && profile.id == 'vi-chant'))) {
    onset = onset.substring(0, onset.length - 1);
  }
  return onset + nucleus + coda.map((_Coda c) => c.text).join();
}

List<String> _displayCase(List<String> parts, String sourceWord) {
  final List<String> letters = _points(sourceWord).where((String c) => _letter.hasMatch(c)).toList();
  if (letters.isEmpty) return parts;
  bool isUpper(String c) => c == c.toUpperCase() && c != c.toLowerCase();
  final bool allUpper = letters.every(isUpper);
  final bool initialUpper = isUpper(letters.first);
  return <String>[
    for (var i = 0; i < parts.length; i++)
      if (allUpper)
        parts[i].toUpperCase()
      else if (initialUpper && i == 0 && parts[i].isNotEmpty)
        () {
          final List<String> cp = _points(parts[i]);
          return cp.first.toUpperCase() + cp.skip(1).join();
        }()
      else
        parts[i],
  ];
}

bool _hasNonRomanScript(String text) {
  for (final int rune in text.runes) {
    if (rune < 0x0370 || (rune >= 0x1E00 && rune <= 0x1EFF) || (rune >= 0x2000 && rune <= 0x206F)) continue;
    if (_letter.hasMatch(String.fromCharCode(rune)) || _mark.hasMatch(String.fromCharCode(rune))) return true;
  }
  return false;
}

/// The language-neutral name of [convertPaliToVietnamese]: pass `profile: 'fr'`,
/// `'pt'`, `'vi-chant'` or `'vi-study'`.
VietnameseResult convertPaliToPronunciation(
  String text, {
  String profile = 'vi-study',
  String mode = 'strict',
  String syllableSeparator = '-',
  String niggahita = 'profile',
  bool assimilateNiggahita = true,
  String labialV = 'v',
  String? fromScript,
}) =>
    convertPaliToVietnamese(text,
        profile: profile,
        mode: mode,
        syllableSeparator: syllableSeparator,
        niggahita: niggahita,
        assimilateNiggahita: assimilateNiggahita,
        labialV: labialV,
        fromScript: fromScript);

/// Converts Pali in any supported script into a pronunciation aid (Vietnamese, French or Portuguese).
///
/// Text in another script is first converted to Roman with [convertPali];
/// Roman input is read exactly as given.
///
/// - [profile]: `vi-study` (default, keeps ā ī ū), `vi-chant` (traditional chanting style),
///   `fr` (French) or `pt` (Portuguese).
/// - [mode]: `strict` (default) returns a null [VietnameseResult.phoneticText] if any word
///   cannot be read; `preview` marks such words as ⟦…⟧.
/// - [niggahita]: `profile`, `m` or `ng` for final ṃ.
/// - [labialV]: `v`, or `glide` for the traditional w-like v (voa, toa, đoa).
VietnameseResult convertPaliToVietnamese(
  String text, {
  String profile = 'vi-study',
  String mode = 'strict',
  String syllableSeparator = '-',
  String niggahita = 'profile',
  bool assimilateNiggahita = true,
  String labialV = 'v',
  String? fromScript,
}) {
  final VietnameseProfile? selected = vietnameseProfiles[profile];
  if (selected == null) throw ArgumentError('Unsupported pronunciation profile: $profile');
  if (mode != 'strict' && mode != 'preview') throw ArgumentError('Unsupported mode: $mode');
  if (niggahita != 'profile' && niggahita != 'm' && niggahita != 'ng') {
    throw ArgumentError('niggahita must be profile, m, or ng');
  }
  if (labialV != 'v' && labialV != 'glide') throw ArgumentError('labialV must be v or glide');
  if (syllableSeparator.runes.length > 8 || _separatorForbidden.hasMatch(syllableSeparator)) {
    throw ArgumentError('syllableSeparator must be at most eight punctuation/space characters, without line breaks');
  }

  var romanText = text;
  if (fromScript != null && fromScript != Scripts.ro) {
    romanText = convertPali(text, Scripts.ro, fromScript);
  } else if (fromScript == null && _hasNonRomanScript(_normalize(text))) {
    romanText = convertPali(text, Scripts.ro);
  }

  final String normalized = _normalize(romanText);
  final List<String> points = _points(normalized);
  final List<VietnameseIssue> issues = <VietnameseIssue>[];
  final List<_Token> tokens = _analyze(points, issues);
  final _Config config = _Config(niggahita, assimilateNiggahita, labialV);
  final List<VietnameseAlignmentUnit> alignment = <VietnameseAlignmentUnit>[];
  final StringBuffer output = StringBuffer();
  var outputOffset = 0;
  var words = 0;
  var syllableCount = 0;

  void append(String piece, int sourceStart, int sourceEnd, String sourceText, String kind) {
    final int start = outputOffset;
    outputOffset += piece.runes.length;
    output.write(piece);
    alignment.add(VietnameseAlignmentUnit(
        kind: kind, sourceStart: sourceStart, sourceEnd: sourceEnd, outputStart: start, outputEnd: outputOffset, sourceText: sourceText, text: piece));
  }

  for (final _Token token in tokens) {
    if (!token.word) {
      append(token.text, token.start, token.end, token.text, 'separator');
      continue;
    }
    words++;
    if (token.issues.any((VietnameseIssue i) => i.severity == 'error') || token.syllables.isEmpty) {
      append('⟦${token.text}⟧', token.start, token.end, token.text, 'unresolved');
      continue;
    }
    final List<VietnameseIssue> rendered = <VietnameseIssue>[];
    final List<String> parts = <String>[
      for (var i = 0; i < token.syllables.length; i++)
        _renderSyllable(token.syllables[i], i + 1 < token.syllables.length ? token.syllables[i + 1] : null,
            i > 0 ? token.syllables[i - 1] : null, selected, config, rendered),
    ];
    issues.addAll(rendered);
    if (rendered.any((VietnameseIssue i) => i.severity == 'error')) {
      append('⟦${token.text}⟧', token.start, token.end, token.text, 'unresolved');
      continue;
    }
    final List<String> cased = _displayCase(parts, token.text);
    for (var i = 0; i < cased.length; i++) {
      final _Syllable s = token.syllables[i];
      if (i > 0 && syllableSeparator.isNotEmpty) {
        append(syllableSeparator, s.start, s.start, '', 'syllable-separator');
      }
      append(cased[i], s.start, s.end, s.text, 'syllable');
      syllableCount++;
    }
  }

  final String previewText = output.toString();
  final bool hasError = issues.any((VietnameseIssue i) => i.severity == 'error');
  final bool hasWarning = issues.any((VietnameseIssue i) => i.severity == 'warning');
  return VietnameseResult(
    inputText: text,
    romanText: romanText,
    normalizedText: normalized,
    profile: selected.id,
    conversionStatus: hasError ? (mode == 'strict' ? 'rejected' : 'partial') : 'complete',
    needsReview: hasError || hasWarning,
    phoneticText: hasError && mode == 'strict' ? null : previewText,
    previewText: previewText,
    alignment: alignment,
    issues: issues,
    words: words,
    syllables: syllableCount,
  );
}
