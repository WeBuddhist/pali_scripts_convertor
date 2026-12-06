import 'dart:convert';
import 'dart:io';

import 'package:pali_script_convertor/pali_script_convertor.dart';
import 'package:test/test.dart';

VietnameseResult _run(String text, Map<String, dynamic> options) {
  return convertPaliToVietnamese(
    text,
    profile: (options['profile'] as String?) ?? 'vi-study',
    mode: (options['mode'] as String?) ?? 'strict',
    syllableSeparator: (options['syllableSeparator'] as String?) ?? '-',
    niggahita: (options['niggahita'] as String?) ?? 'profile',
    assimilateNiggahita: (options['assimilateNiggahita'] as bool?) ?? true,
    labialV: (options['labialV'] as String?) ?? 'v',
    fromScript: options['fromScript'] as String?,
  );
}

void main() {
  test('basic readings', () {
    expect(convertPaliToVietnamese('Buddhaṃ saraṇaṃ gacchāmi', profile: 'vi-chant').phoneticText, 'Bút-thăng xá-rá-năng gắt-cha-mí');
    expect(convertPaliToVietnamese('Buddhaṃ saraṇaṃ gacchāmi').phoneticText, 'Bút-đam xa-ra-nam gát-chā-mi');
    expect(convertPaliToVietnamese('बुद्धं सरणं गच्छामि', profile: 'vi-chant').phoneticText, 'Bút-thăng xá-rá-năng gắt-cha-mí');
    expect(convertPaliToVietnamese('katvā dvāraṃ', profile: 'vi-chant', labialV: 'glide').phoneticText, 'cắt-voa đoa-răng');
  });

  test('strict mode rejects unreadable words and preview marks them', () {
    final VietnameseResult strict = convertPaliToVietnamese('buddho xyz');
    expect(strict.phoneticText, isNull);
    expect(strict.conversionStatus, 'rejected');
    final VietnameseResult preview = convertPaliToVietnamese('buddho xyz', mode: 'preview');
    expect(preview.phoneticText, 'bút-đô ⟦xyz⟧');
    expect(preview.conversionStatus, 'partial');
    expect(preview.reviewStatus, 'unreviewed');
  });

  test('bad arguments throw', () {
    expect(() => convertPaliToVietnamese('buddho', profile: 'nope'), throwsA(isA<ArgumentError>()));
    expect(() => convertPaliToVietnamese('buddho', mode: 'loose'), throwsA(isA<ArgumentError>()));
    expect(() => convertPaliToVietnamese('buddho', labialV: 'w'), throwsA(isA<ArgumentError>()));
    expect(() => convertPaliToVietnamese('buddho', fromScript: 'xx'), throwsA(isA<ArgumentError>()));
  });

  test('the alignment rebuilds the output and points at the source', () {
    final VietnameseResult result = convertPaliToVietnamese('Gantvā dvāraṃ', profile: 'vi-chant');
    expect(result.alignment.map((VietnameseAlignmentUnit u) => u.text).join(), result.previewText);
    final List<String> sources =
        result.alignment.where((VietnameseAlignmentUnit u) => u.kind == 'syllable').map((VietnameseAlignmentUnit u) => u.sourceText).toList();
    expect(sources, <String>['Gan', 'tvā', 'dvā', 'raṃ']);
    final List<int> runes = result.normalizedText.runes.toList();
    for (final VietnameseAlignmentUnit unit in result.alignment.where((VietnameseAlignmentUnit u) => u.kind == 'syllable')) {
      expect(String.fromCharCodes(runes.sublist(unit.sourceStart, unit.sourceEnd)), unit.sourceText);
    }
  });

  test('Scripts.vi is a lossy, one-way target of convertPali', () {
    expect(Scripts.vi, 'vi');
    expect(lossyScripts, <String>['vi', 'fr', 'pt']);
    expect(isLossyScript(Scripts.vi), isTrue);
    expect(isLossyScript(Scripts.hi), isFalse);
    expect(convertPali('Buddhaṃ saraṇaṃ gacchāmi', Scripts.vi), 'Bút-thăng xá-rá-năng gắt-cha-mí');
    expect(convertPali('Buddhaṃ saraṇaṃ gacchāmi', Scripts.vi, Scripts.ro), 'Bút-thăng xá-rá-năng gắt-cha-mí');
    expect(convertPali('बुद्धं सरणं गच्छामि', Scripts.vi, Scripts.hi), 'Bút-thăng xá-rá-năng gắt-cha-mí');
    expect(convertPali('बुद्धं सरणं गच्छामि', Scripts.vi), 'Bút-thăng xá-rá-năng gắt-cha-mí');
    expect(convertPali('Chapter 1: buddho', Scripts.vi), 'Chắp-têr 1: bút-thô');
    expect(convertPali('buddho xyz', Scripts.vi), 'bút-thô xyz');
    expect(convertPali('', Scripts.vi), '');
    expect(() => convertPali('bút-thô', Scripts.ro, Scripts.vi), throwsA(isA<ArgumentError>()));
    expect(() => convertPali('buddho', Scripts.vi, 'xx'), throwsA(isA<ArgumentError>()));
  });

  test('French and Portuguese are lossy targets of convertPali', () {
    expect(convertPali('Buddhaṃ saraṇaṃ gacchāmi', Scripts.fr), 'Boud-dʰang sa-ra-nang gat-tchʰâ-mi');
    expect(convertPali('Buddhaṃ saraṇaṃ gacchāmi', Scripts.pt), 'Bud-dʰam sa-ra-nam gat-tchʰaa-mi');
    expect(convertPali('बुद्धं सरणं गच्छामि', Scripts.fr, Scripts.hi), 'Boud-dʰang sa-ra-nang gat-tchʰâ-mi');
    expect(convertPaliToPronunciation('Pañca sīlāni, ñāṇaṃ', profile: 'fr').phoneticText, 'Pan-tcha sî-lâ-ni, gnâ-nang');
    expect(convertPaliToPronunciation('Pañca sīlāni, ñāṇaṃ', profile: 'pt').phoneticText, 'Pan-tcha sii-laa-ni, nhaa-nam');
    expect(convertPaliToPronunciation('vandāmi', profile: 'fr', labialV: 'glide').phoneticText, 'wan-dâ-mi');
    expect(() => convertPali('buddho', Scripts.ro, Scripts.fr), throwsA(isA<ArgumentError>()));
    expect(pronunciationProfiles.keys.toList(), <String>['vi-study', 'vi-chant', 'fr', 'pt']);
  });

  test('matches the JavaScript engine on every golden case', () {
    final Map<String, dynamic> golden =
        jsonDecode(File('test/vietnamese_golden.json').readAsStringSync()) as Map<String, dynamic>;
    expect(golden['engineVersion'], vietnameseEngineVersion);
    final List<dynamic> cases = golden['cases'] as List<dynamic>;
    final List<String> failures = <String>[];
    void fail(Map<String, dynamic> item, String what, Object? got, Object? want) {
      if (failures.length < 40) failures.add('$what\n  text: ${item['text']}\n  options: ${item['options']}\n  got:  $got\n  want: $want');
    }

    var mismatched = 0;
    for (final dynamic entry in cases) {
      final Map<String, dynamic> item = entry as Map<String, dynamic>;
      final VietnameseResult result = _run(item['text'] as String, item['options'] as Map<String, dynamic>);
      final int before = failures.length;
      if (result.previewText != item['previewText']) fail(item, 'previewText', result.previewText, item['previewText']);
      if (result.phoneticText != item['phoneticText']) fail(item, 'phoneticText', result.phoneticText, item['phoneticText']);
      if (result.conversionStatus != item['status']) fail(item, 'status', result.conversionStatus, item['status']);
      if (result.needsReview != item['needsReview']) fail(item, 'needsReview', result.needsReview, item['needsReview']);
      if (result.words != item['words'] || result.syllables != item['syllables']) {
        fail(item, 'counts', '${result.words}/${result.syllables}', '${item['words']}/${item['syllables']}');
      }
      final Map<String, int> codes = <String, int>{};
      for (final VietnameseIssue issue in result.issues) {
        codes[issue.code] = (codes[issue.code] ?? 0) + 1;
      }
      final Map<String, dynamic> wantCodes = item['issueCodes'] as Map<String, dynamic>;
      if (codes.length != wantCodes.length || codes.entries.any((MapEntry<String, int> e) => wantCodes[e.key] != e.value)) {
        fail(item, 'issueCodes', codes, wantCodes);
      }
      if (item['alignment'] != null) {
        final List<List<Object>> got = result.alignment
            .map((VietnameseAlignmentUnit u) => <Object>[u.kind, u.sourceStart, u.sourceEnd, u.outputStart, u.outputEnd, u.sourceText, u.text])
            .toList();
        if (jsonEncode(got) != jsonEncode(item['alignment'])) fail(item, 'alignment', jsonEncode(got), jsonEncode(item['alignment']));
      }
      if (failures.length > before) mismatched++;
    }
    expect(failures, isEmpty, reason: '$mismatched of ${cases.length} golden cases differ:\n${failures.join('\n')}');
  });
}
