import 'package:pali_script_convertor/pali_script_convertor.dart';
import 'package:test/test.dart';

void main() {
  test('Roman to Sinhala', () {
    expect(convertPali('buddho', Scripts.si, Scripts.ro), 'බුද්ධො');
  });

  test('Sinhala to Roman', () {
    expect(convertPali('බුද්ධො', Scripts.ro, Scripts.si), 'Buddho');
  });

  test('Auto detect source script', () {
    expect(convertPali('what is the meaning', Scripts.hi), 'wहत् इस् थे मेअनिन्ग्');
  });

  test('Unsupported target script throws', () {
    expect(() => convertPali('buddho', 'xx', Scripts.ro), throwsA(isA<ArgumentError>()));
  });
}
