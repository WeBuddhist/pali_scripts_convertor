import 'vietnamese.dart';

export 'vietnamese.dart';

class Scripts {
  static const String si = 'si';
  static const String hi = 'hi';
  static const String ro = 'ro';
  static const String thai = 'th';
  static const String laos = 'lo';
  static const String my = 'my';
  static const String km = 'km';
  static const String beng = 'be';
  static const String asse = 'as';
  static const String gurm = 'gm';
  static const String tham = 'tt';
  static const String guja = 'gj';
  static const String telu = 'te';
  static const String kann = 'ka';
  static const String mala = 'mm';
  static const String brah = 'br';
  static const String tibt = 'tb';
  static const String cyrl = 'cy';

  /// Lossy, one-way targets: pronunciation aids, not scripts.
  static const String vi = 'vi';
  static const String fr = 'fr';
  static const String pt = 'pt';
}

final Map<String, List<List<int>>> _scriptRanges = <String, List<List<int>>>{
  Scripts.si: <List<int>>[
    <int>[3456, 3583],
  ],
  Scripts.hi: <List<int>>[
    <int>[2304, 2431],
  ],
  Scripts.ro: <List<int>>[
    <int>[0, 383],
    <int>[7680, 7935],
  ],
  Scripts.thai: <List<int>>[
    <int>[3584, 3711],
    <int>[63247, 63247],
    <int>[63232, 63232],
  ],
  Scripts.laos: <List<int>>[
    <int>[3712, 3839],
  ],
  Scripts.my: <List<int>>[
    <int>[4096, 4223],
  ],
  Scripts.km: <List<int>>[
    <int>[6016, 6143],
  ],
  Scripts.beng: <List<int>>[
    <int>[2432, 2559],
  ],
  Scripts.asse: <List<int>>[],
  Scripts.gurm: <List<int>>[
    <int>[2560, 2687],
  ],
  Scripts.tham: <List<int>>[
    <int>[6688, 6831],
  ],
  Scripts.guja: <List<int>>[
    <int>[2688, 2815],
  ],
  Scripts.telu: <List<int>>[
    <int>[3072, 3199],
  ],
  Scripts.kann: <List<int>>[
    <int>[3200, 3327],
  ],
  Scripts.mala: <List<int>>[
    <int>[3328, 3455],
  ],
  Scripts.brah: <List<int>>[
    <int>[55300, 55300],
    <int>[56320, 56447],
  ],
  Scripts.tibt: <List<int>>[
    <int>[3840, 4095],
  ],
  Scripts.cyrl: <List<int>>[
    <int>[1024, 1279],
    <int>[768, 879],
  ],
};

String _detectScriptByCodePoint(int codePoint) {
  for (final MapEntry<String, List<List<int>>> entry in _scriptRanges.entries) {
    final String script = entry.key;
    for (final List<int> range in entry.value) {
      if (codePoint >= range[0] && codePoint <= range[1]) {
        return script;
      }
    }
  }
  return '-1';
}

const Map<String, int> _scriptIndex = <String, int>{
  Scripts.si: 0,
  Scripts.hi: 1,
  Scripts.ro: 2,
  Scripts.thai: 3,
  Scripts.laos: 4,
  Scripts.my: 5,
  Scripts.km: 6,
  Scripts.beng: 7,
  Scripts.asse: 7,
  Scripts.gurm: 8,
  Scripts.tham: 9,
  Scripts.guja: 10,
  Scripts.telu: 11,
  Scripts.kann: 12,
  Scripts.mala: 13,
  Scripts.brah: 14,
  Scripts.tibt: 15,
  Scripts.cyrl: 16,
};

const List<List<String>> _vowels = <List<String>>[
  <String>['අ', 'अ', 'a', 'อ', 'ອ', 'အ', 'អ', 'অ', 'ਅ', 'ᩋ', 'અ', 'అ', 'ಅ', 'അ', '𑀅', 'ཨ', 'а'],
  <String>['ආ', 'आ', 'ā', 'อา', 'ອາ', 'အာ', 'អា', 'আ', 'ਆ', 'ᩌ', 'આ', 'ఆ', 'ಆ', 'ആ', '𑀆', 'ཨཱ', 'а̄'],
  <String>['ඉ', 'इ', 'i', 'อิ', 'ອິ', 'ဣ', 'ឥ', 'ই', 'ਇ', 'ᩍ', 'ઇ', 'ఇ', 'ಇ', 'ഇ', '𑀇', 'ཨི', 'и'],
  <String>['ඊ', 'ई', 'ī', 'อี', 'ອີ', 'ဤ', 'ឦ', 'ঈ', 'ਈ', 'ᩎ', 'ઈ', 'ఈ', 'ಈ', 'ഈ', '𑀈', 'ཨཱི', 'ӣ'],
  <String>['උ', 'उ', 'u', 'อุ', 'ອຸ', 'ဥ', 'ឧ', 'উ', 'ਉ', 'ᩏ', 'ઉ', 'ఉ', 'ಉ', 'ഉ', '𑀉', 'ཨུ', 'у'],
  <String>['ඌ', 'ऊ', 'ū', 'อู', 'ອູ', 'ဦ', 'ឩ', 'ঊ', 'ਊ', 'ᩐ', 'ઊ', 'ఊ', 'ಊ', 'ഊ', '𑀊', 'ཨཱུ', 'ӯ'],
  <String>['එ', 'ए', 'e', 'อเ', 'ອເ', 'ဧ', 'ឯ', 'এ', 'ਏ', 'ᩑ', 'એ', 'ఏ', 'ಏ', 'ഏ', '𑀏', 'ཨེ', 'е'],
  <String>['ඔ', 'ओ', 'o', 'อโ', 'ອໂ', 'ဩ', 'ឱ', 'ও', 'ਓ', 'ᩒ', 'ઓ', 'ఓ', 'ಓ', 'ഓ', '𑀑', 'ཨོ', 'о'],
  <String>['ං', 'ं', 'ṃ', 'ํ', 'ໍ', 'ံ', 'ំ', 'ং', 'ਂ', 'ᩴ', 'ં', 'ం', 'ಂ', 'ം', '𑀁', 'ཾ', 'м̣'],
  <String>['ඃ', 'ः', 'ḥ', 'ะ', 'ະ', 'း', 'ះ', 'ঃ', 'ਃ', 'ᩡ', 'ઃ', 'ః', 'ಃ', 'ഃ', '𑀂', 'ཿ', 'х̣'],
  <String>['්', '्', '', 'ฺ', '຺', '္', '្', '্', '੍', '᩠', '્', '్', '್', '്', '𑁆', '྄', ''],
  <String>['0', '०', '0', '๐', '໐', '၀', '០', '০', '੦', '᪐', '૦', '౦', '೦', '൦', '𑁦', '༠', '0'],
  <String>['1', '१', '1', '๑', '໑', '၁', '១', '১', '੧', '᪑', '૧', '౧', '೧', '൧', '𑁧', '༡', '1'],
  <String>['2', '२', '2', '๒', '໒', '၂', '២', '২', '੨', '᪒', '૨', '౨', '೨', '൨', '𑁨', '༢', '2'],
  <String>['3', '३', '3', '๓', '໓', '၃', '៣', '৩', '੩', '᪓', '૩', '౩', '೩', '൩', '𑁩', '༣', '3'],
  <String>['4', '४', '4', '๔', '໔', '၄', '៤', '৪', '੪', '᪔', '૪', '౪', '೪', '൪', '𑁪', '༤', '4'],
  <String>['5', '५', '5', '๕', '໕', '၅', '៥', '৫', '੫', '᪕', '૫', '౫', '೫', '൫', '𑁫', '༥', '5'],
  <String>['6', '६', '6', '๖', '໖', '၆', '៦', '৬', '੬', '᪖', '૬', '౬', '೬', '൬', '𑁬', '༦', '6'],
  <String>['7', '७', '7', '๗', '໗', '၇', '៧', '৭', '੭', '᪗', '૭', '౭', '೭', '൭', '𑁭', '༧', '7'],
  <String>['8', '८', '8', '๘', '໘', '၈', '៨', '৮', '੮', '᪘', '૮', '౮', '೮', '൮', '𑁮', '༨', '8'],
  <String>['9', '९', '9', '๙', '໙', '၉', '៩', '৯', '੯', '᪙', '૯', '౯', '೯', '൯', '𑁯', '༩', '9'],
  <String>['ඓ', 'ऐ', 'ai'],
  <String>['ඖ', 'औ', 'au'],
  <String>['ඍ', 'ऋ', 'ṛ'],
  <String>['ඎ', 'ॠ', 'ṝ'],
  <String>['ඏ', 'ऌ', 'l̥'],
  <String>['ඐ', 'ॡ', 'ḹ'],
];

const List<List<String>> _consonants = <List<String>>[
  <String>['ක', 'क', 'k', 'ก', 'ກ', 'က', 'ក', 'ক', 'ਕ', 'ᨠ', 'ક', 'క', 'ಕ', 'ക', '𑀓', 'ཀ', 'к'],
  <String>['ඛ', 'ख', 'kh', 'ข', 'ຂ', 'ခ', 'ខ', 'খ', 'ਖ', 'ᨡ', 'ખ', 'ఖ', 'ಖ', 'ഖ', '𑀔', 'ཁ', 'кх'],
  <String>['ග', 'ग', 'g', 'ค', 'ຄ', 'ဂ', 'គ', 'গ', 'ਗ', 'ᨣ', 'ગ', 'గ', 'ಗ', 'ഗ', '𑀕', 'ག', 'г'],
  <String>['ඝ', 'घ', 'gh', 'ฆ', 'ຆ', 'ဃ', 'ឃ', 'ঘ', 'ਘ', 'ᨥ', 'ઘ', 'ఘ', 'ಘ', 'ഘ', '𑀖', 'གྷ', 'гх'],
  <String>['ඞ', 'ङ', 'ṅ', 'ง', 'ງ', 'င', 'ង', 'ঙ', 'ਙ', 'ᨦ', 'ઙ', 'ఙ', 'ಙ', 'ങ', '𑀗', 'ང', 'н̇'],
  <String>['ච', 'च', 'c', 'จ', 'ຈ', 'စ', 'ច', 'চ', 'ਚ', 'ᨧ', 'ચ', 'చ', 'ಚ', 'ച', '𑀘', 'ཙ', 'ч'],
  <String>['ඡ', 'छ', 'ch', 'ฉ', 'ຉ', 'ဆ', 'ឆ', 'ছ', 'ਛ', 'ᨨ', 'છ', 'ఛ', 'ಛ', 'ഛ', '𑀙', 'ཚ', 'чх'],
  <String>['ජ', 'ज', 'j', 'ช', 'ຊ', 'ဇ', 'ជ', 'জ', 'ਜ', 'ᨩ', 'જ', 'జ', 'ಜ', 'ജ', '𑀚', 'ཛ', 'дж'],
  <String>['ඣ', 'झ', 'jh', 'ฌ', 'ຌ', 'ဈ', 'ឈ', 'ঝ', 'ਝ', 'ᨫ', 'ઝ', 'ఝ', 'ಝ', 'ഝ', '𑀛', 'ཛྷ', 'джх'],
  <String>['ඤ', 'ञ', 'ñ', 'ญ', 'ຎ', 'ဉ', 'ញ', 'ঞ', 'ਞ', 'ᨬ', 'ઞ', 'ఞ', 'ಞ', 'ഞ', '𑀜', 'ཉ', 'н̃'],
  <String>['ට', 'ट', 'ṭ', 'ฏ', 'ຏ', 'ဋ', 'ដ', 'ট', 'ਟ', 'ᨭ', 'ટ', 'ట', 'ಟ', 'ട', '𑀝', 'ཊ', 'т̣'],
  <String>['ඨ', 'ठ', 'ṭh', 'ฐ', 'ຐ', 'ဌ', 'ឋ', 'ঠ', 'ਠ', 'ᨮ', 'ઠ', 'ఠ', 'ಠ', 'ഠ', '𑀞', 'ཋ', 'т̣х'],
  <String>['ඩ', 'ड', 'ḍ', 'ฑ', 'ຑ', 'ဍ', 'ឌ', 'ড', 'ਡ', 'ᨯ', 'ડ', 'డ', 'ಡ', 'ഡ', '𑀟', 'ཌ', 'д̣'],
  <String>['ඪ', 'ढ', 'ḍh', 'ฒ', 'ຒ', 'ဎ', 'ឍ', 'ঢ', 'ਢ', 'ᨰ', 'ઢ', 'ఢ', 'ಢ', 'ഢ', '𑀠', 'ཌྷ', 'д̣х'],
  <String>['ණ', 'ण', 'ṇ', 'ณ', 'ຓ', 'ဏ', 'ណ', 'ণ', 'ਣ', 'ᨱ', 'ણ', 'ణ', 'ಣ', 'ണ', '𑀡', 'ཎ', 'н̣'],
  <String>['ත', 'त', 't', 'ต', 'ຕ', 'တ', 'ត', 'ত', 'ਤ', 'ᨲ', 'ત', 'త', 'ತ', 'ത', '𑀢', 'ཏ', 'т'],
  <String>['ථ', 'थ', 'th', 'ถ', 'ຖ', 'ထ', 'ថ', 'থ', 'ਥ', 'ᨳ', 'થ', 'థ', 'ಥ', 'ഥ', '𑀣', 'ཐ', 'тх'],
  <String>['ද', 'द', 'd', 'ท', 'ທ', 'ဒ', 'ទ', 'দ', 'ਦ', 'ᨴ', 'દ', 'ద', 'ದ', 'ദ', '𑀤', 'ད', 'д'],
  <String>['ධ', 'ध', 'dh', 'ธ', 'ຘ', 'ဓ', 'ធ', 'ধ', 'ਧ', 'ᨵ', 'ધ', 'ధ', 'ಧ', 'ധ', '𑀥', 'དྷ', 'дх'],
  <String>['න', 'न', 'n', 'น', 'ນ', 'န', 'ន', 'ন', 'ਨ', 'ᨶ', 'ન', 'న', 'ನ', 'ന', '𑀦', 'ན', 'н'],
  <String>['ප', 'प', 'p', 'ป', 'ປ', 'ပ', 'ប', 'প', 'ਪ', 'ᨸ', 'પ', 'ప', 'ಪ', 'പ', '𑀧', 'པ', 'п'],
  <String>['ඵ', 'फ', 'ph', 'ผ', 'ຜ', 'ဖ', 'ផ', 'ফ', 'ਫ', 'ᨹ', 'ફ', 'ఫ', 'ಫ', 'ഫ', '𑀨', 'ཕ', 'пх'],
  <String>['බ', 'ब', 'b', 'พ', 'ພ', 'ဗ', 'ព', 'ব', 'ਬ', 'ᨻ', 'બ', 'బ', 'ಬ', 'ബ', '𑀩', 'བ', 'б'],
  <String>['භ', 'भ', 'bh', 'ภ', 'ຠ', 'ဘ', 'ភ', 'ভ', 'ਭ', 'ᨽ', 'ભ', 'భ', 'ಭ', 'ഭ', '𑀪', 'བྷ', 'бх'],
  <String>['ම', 'म', 'm', 'ม', 'ມ', 'မ', 'ម', 'ম', 'ਮ', 'ᨾ', 'મ', 'మ', 'ಮ', 'മ', '𑀫', 'མ', 'м'],
  <String>['ය', 'य', 'y', 'ย', 'ຍ', 'ယ', 'យ', 'য', 'ਯ', 'ᨿ', 'ય', 'య', 'ಯ', 'യ', '𑀬', 'ཡ', 'й'],
  <String>['ර', 'र', 'r', 'ร', 'ຣ', 'ရ', 'រ', 'র', 'ਰ', 'ᩁ', 'ર', 'ర', 'ರ', 'ര', '𑀭', 'ར', 'р'],
  <String>['ල', 'ल', 'l', 'ล', 'ລ', 'လ', 'ល', 'ল', 'ਲ', 'ᩃ', 'લ', 'ల', 'ಲ', 'ല', '𑀮', 'ལ', 'л'],
  <String>['ළ', 'ळ', 'ḷ', 'ฬ', 'ຬ', 'ဠ', 'ឡ', 'ল়', 'ਲ਼', 'ᩊ', 'ળ', 'ళ', 'ಳ', 'ള', '𑀴', 'ལ༹', 'л̣'],
  <String>['ව', 'व', 'v', 'ว', 'ວ', 'ဝ', 'វ', 'ৰ', 'ਵ', 'ᩅ', 'વ', 'వ', 'ವ', 'വ', '𑀯', 'ཝ', 'в'],
  <String>['ස', 'स', 's', 'ส', 'ສ', 'သ', 'ស', 'স', 'ਸ', 'ᩈ', 'સ', 'స', 'ಸ', 'സ', '𑀲', 'ས', 'с'],
  <String>['හ', 'ह', 'h', 'ห', 'ຫ', 'ဟ', 'ហ', 'হ', 'ਹ', 'ᩉ', 'હ', 'హ', 'ಹ', 'ഹ', '𑀳', 'ཧ', 'х'],
  <String>['ශ', 'श', 'ś'],
  <String>['ෂ', 'ष', 'ş'],
];

const List<List<String>> _vowelMarks = <List<String>>[
  <String>['ා', 'ा', 'ā', 'า', 'າ', 'ာ', 'ា', 'া', 'ਾ', 'ᩣ', 'ા', 'ా', 'ಾ', 'ാ', '𑀸', 'ཱ', 'а̄'],
  <String>['ි', 'ि', 'i', 'ิ', 'ິ', 'ိ', 'ិ', 'ি', 'ਿ', 'ᩥ', 'િ', 'ి', 'ಿ', 'ി', '𑀺', 'ི', 'и'],
  <String>['ී', 'ी', 'ī', 'ี', 'ີ', 'ီ', 'ី', 'ী', 'ੀ', 'ᩦ', 'ી', 'ీ', 'ೀ', 'ീ', '𑀻', 'ཱི', 'ӣ'],
  <String>['ු', 'ु', 'u', 'ุ', 'ຸ', 'ု', 'ុ', 'ু', 'ੁ', 'ᩩ', 'ુ', 'ు', 'ು', 'ു', '𑀼', 'ུ', 'у'],
  <String>['ූ', 'ू', 'ū', 'ู', 'ູ', 'ူ', 'ូ', 'ূ', 'ੂ', 'ᩪ', 'ૂ', 'ూ', 'ೂ', 'ൂ', '𑀽', 'ཱུ', 'ӯ'],
  <String>['ෙ', 'े', 'e', 'เ', 'ເ', 'ေ', 'េ', 'ে', 'ੇ', 'ᩮ', 'ે', 'ే', 'ೇ', 'േ', '𑁂', 'ེ', 'е'],
  <String>['ො', 'ो', 'o', 'โ', 'ໂ', 'ော', 'ោ', 'ো', 'ੋ', 'ᩮᩣ', 'ો', 'ో', 'ೋ', 'ോ', '𑁄', 'ོ', 'о'],
  <String>['ෛ', 'ै', 'ai'],
  <String>['ෞ', 'ौ', 'au'],
  <String>['ෘ', 'ृ', 'ṛ'],
  <String>['ෲ', 'ॄ', 'ṝ'],
  <String>['ෟ', 'ॢ', 'l̥'],
  <String>['ෳ', 'ॣ', 'ḹ'],
];

String _normalizePunctuation(String text, String script, [String style = '']) {
  if (style == 'cen') {
    text = text.replaceAll('॥', '');
  } else if (style.startsWith('ga')) {
    text = text.replaceAll('।', ';').replaceAll('॥', '.');
  }
  return text
      .replaceAll('॰…', '…')
      .replaceAll('॰', '·')
      .replaceAll(RegExp(r'[।॥]'), '.')
      .replaceAllMapped(RegExp(r'\s([\s,!;\?\.])'), (Match m) => m.group(1)!);
}

String _swapEO(String text, String script) {
  if (script == Scripts.thai) {
    return text.replaceAllMapped(RegExp(r'([ก-ฮ])([เโ])'), (Match m) => '${m.group(2)}${m.group(1)}');
  }
  if (script == Scripts.laos) {
    return text.replaceAllMapped(RegExp(r'([ກ-ຮ])([ເໂ])'), (Match m) => '${m.group(2)}${m.group(1)}');
  }
  throw ArgumentError('Unsupported script $script for swap_e_o method.');
}

String _unswapEO(String text, String script) {
  if (script == Scripts.thai) {
    return text.replaceAllMapped(RegExp(r'([เโ])([ก-ฮ])'), (Match m) => '${m.group(2)}${m.group(1)}');
  }
  if (script == Scripts.laos) {
    return text.replaceAllMapped(RegExp(r'([ເໂ])([ກ-ຮ])'), (Match m) => '${m.group(2)}${m.group(1)}');
  }
  throw ArgumentError('Unsupported script $script for un_swap_e_o method.');
}

String _stripZeroWidth(String text) => text.replaceAll(RegExp(r'[\u200C\u200D]'), '');

final Map<String, List<String Function(String, String, String)>> _toBeautifyRules =
    <String, List<String Function(String, String, String)>>{
  Scripts.si: <String Function(String, String, String)>[
    (String text, String _, String __) => text.replaceAllMapped(
          RegExp(r'\u0DCA([\u0DBA\u0DBB])'),
          (Match m) => '්‍${m.group(1)}',
        ),
    _normalizePunctuation,
  ],
  Scripts.ro: <String Function(String, String, String)>[
    _normalizePunctuation,
    (String text, String _, String __) {
      var out = text.replaceAllMapped(RegExp(r'^((?:<w>)?\S)'), (Match m) => m.group(1)!.toUpperCase());
      out = out.replaceAllMapped(RegExp(r'([\.\?]\s(?:<w>)?)(\S)'), (Match m) => '${m.group(1)}${m.group(2)!.toUpperCase()}');
      out = out.replaceAllMapped(RegExp(r'([\u201C‘](?:<w>)?)(\S)'), (Match m) => '${m.group(1)}${m.group(2)!.toUpperCase()}');
      return out;
    },
  ],
  Scripts.thai: <String Function(String, String, String)>[
    (String text, String script, String __) => _swapEO(text, script),
    (String text, String _, String __) => text.replaceAll('\u0E34\u0E4D', 'ึ').replaceAll('ญ', '').replaceAll('ฐ', ''),
    _normalizePunctuation,
  ],
  Scripts.laos: <String Function(String, String, String)>[
    (String text, String script, String __) => _swapEO(text, script),
    _normalizePunctuation,
  ],
  Scripts.my: <String Function(String, String, String)>[
    (String text, String _, String __) => text
        .replaceAll(RegExp(r'[,;]'), '၊')
        .replaceAll(RegExp(r'[\u2026\u0964\u0965]+'), '။')
        .replaceAll('ဉ္ဉ', 'ည')
        .replaceAll('သ္သ', 'ဿ')
        .replaceAllMapped(RegExp(r'င္([က-ဠ])'), (Match m) => 'င်္${m.group(1)}')
        .replaceAll('္ယ', 'ျ')
        .replaceAll('္ရ', 'ြ')
        .replaceAll('္ဝ', 'ွ')
        .replaceAll('္ဟ', 'ှ')
        .replaceAllMapped(RegExp(r'([ခဂငဒပဝ]ေ?)\u102c'), (Match m) => '${m.group(1)}ါ')
        .replaceAllMapped(RegExp(r'(က္ခ|န္ဒ|ပ္ပ|မ္ပ)(ေ?)\u102b'), (Match m) => '${m.group(1)}${m.group(2)}ာ')
        .replaceAllMapped(RegExp(r'(ဒ္ဓ|ဒွ)(ေ?)\u102c'), (Match m) => '${m.group(1)}${m.group(2)}ါ'),
    _normalizePunctuation,
  ],
  Scripts.km: <String Function(String, String, String)>[_normalizePunctuation],
  Scripts.tham: <String Function(String, String, String)>[
    (String text, String _, String __) =>
        text.replaceAll('\u1A60\u1A41', 'ᩕ').replaceAll('\u1A48\u1A60\u1A48', 'ᩔ').replaceAll('।', '᪨').replaceAll('॥', '᪩'),
  ],
  Scripts.guja: <String Function(String, String, String)>[_normalizePunctuation],
  Scripts.telu: <String Function(String, String, String)>[_normalizePunctuation],
  Scripts.mala: <String Function(String, String, String)>[_normalizePunctuation],
  Scripts.brah: <String Function(String, String, String)>[
    (String text, String _, String __) => text.replaceAll('।', '𑁇').replaceAll('॥', '𑁈').replaceAll('–', '𑁋'),
    _normalizePunctuation,
  ],
  Scripts.tibt: <String Function(String, String, String)>[
    (String text, String _, String __) {
      var out = text.replaceAll('।', '།').replaceAll('॥', '༎');
      for (var i = 0; i <= 39; i += 1) {
        out = out.replaceAll(String.fromCharCode(3972 + i), String.fromCharCode(3984 + i));
      }
      return out
          .replaceAll('\u0F61\u0FB1', 'ཡྻ')
          .replaceAll('\u0F5D\u0FAD', 'ཝྺ')
          .replaceAll('\u0F5B\u0FAC', 'ཛ྄ཛྷ')
          .replaceAll('\u0F61\u0FB7', 'ཡ྄ཧ')
          .replaceAll('\u0F5D\u0FB7', 'ཝ྄ཧ');
    },
  ],
  Scripts.cyrl: <String Function(String, String, String)>[_normalizePunctuation],
  Scripts.asse: <String Function(String, String, String)>[
    (String text, String _, String __) => text.replaceAll('ৰ', 'ৱ').replaceAll('র', 'ৰ').replaceAll('ল়', 'ড়'),
  ],
};

final Map<String, List<String Function(String, String)>> _fromPreRules = <String, List<String Function(String, String)>>{
  Scripts.si: <String Function(String, String)>[
    (String text, String _) => _stripZeroWidth(text),
    (String text, String _) => text.replaceAll('ඒ', 'එ').replaceAll('ඕ', 'ඔ').replaceAll('ේ', 'ෙ').replaceAll('ෝ', 'ො'),
  ],
  Scripts.hi: <String Function(String, String)>[
    (String text, String _) => _stripZeroWidth(text),
  ],
  Scripts.ro: <String Function(String, String)>[
    (String text, String _) => text.toLowerCase(),
  ],
  Scripts.thai: <String Function(String, String)>[
    (String text, String _) => text.replaceAll('ฎ', 'ฏ').replaceAll('\u0E36', 'ิํ').replaceAll('\uF70F', 'ญ').replaceAll('\uF700', 'ฐ'),
    _unswapEO,
  ],
  Scripts.laos: <String Function(String, String)>[_unswapEO],
  Scripts.km: <String Function(String, String)>[
    (String text, String _) => text.replaceAll('\u17B9', 'ិំ').replaceAll('\u17D1', '្'),
  ],
  Scripts.my: <String Function(String, String)>[
    (String text, String _) => text
        .replaceAll('\u102B', 'ာ')
        .replaceAll('ှ', '္ဟ')
        .replaceAll('ွ', '္ဝ')
        .replaceAll('ြ', '္ရ')
        .replaceAll('ျ', '္ယ')
        .replaceAll('\u103A', '')
        .replaceAll('ဿ', 'သ္သ')
        .replaceAll('ည', 'ဉ္ဉ')
        .replaceAll('သံဃ', 'သင္ဃ')
        .replaceAll('၊', ',')
        .replaceAll('။', '.'),
  ],
  Scripts.tibt: <String Function(String, String)>[
    (String text, String _) => text,
  ],
};

class _TokenMapGroup {
  _TokenMapGroup(this.tokenLen, this.tokenMap);
  final int tokenLen;
  final Map<String, String> tokenMap;
}

List<_TokenMapGroup> _buildMap(int fromIdx, int toIdx, {bool includeVowelMarks = true}) {
  final List<List<String>> all = <List<String>>[
    ..._consonants,
    ..._vowels,
    if (includeVowelMarks) ..._vowelMarks,
  ];
  final Map<int, Map<String, String>> grouped = <int, Map<String, String>>{};

  for (final List<String> row in all) {
    if (row.length > fromIdx && row[fromIdx].isNotEmpty) {
      final String fromToken = row[fromIdx];
      final String toToken = row.length > toIdx ? row[toIdx] : '';
      grouped.putIfAbsent(fromToken.length, () => <String, String>{})[fromToken] = toToken;
    }
  }

  final List<int> sortedLengths = grouped.keys.toList()..sort((int a, int b) => b.compareTo(a));
  return sortedLengths.map((int len) => _TokenMapGroup(len, grouped[len]!)).toList();
}

String _translateByMap(String text, List<_TokenMapGroup> mapGroups) {
  final StringBuffer out = StringBuffer();
  var cursor = 0;

  while (cursor < text.length) {
    var matched = false;
    for (final _TokenMapGroup group in mapGroups) {
      if (cursor + group.tokenLen > text.length) {
        continue;
      }
      final String token = text.substring(cursor, cursor + group.tokenLen);
      final String? mapped = group.tokenMap[token];
      if (mapped != null) {
        out.write(mapped);
        matched = true;
        cursor += group.tokenLen;
        break;
      }
    }
    if (!matched) {
      out.write(text[cursor]);
      cursor += 1;
    }
  }
  return out.toString();
}

String _addRomanInherentA(String text, String targetScript) {
  final String aChar = targetScript == Scripts.cyrl ? 'а' : 'a';
  final RegExp re = RegExp('([ක-ෆ])([^ා-ෟ්${RegExp.escape(aChar)}])');
  var out = text.replaceAllMapped(re, (Match m) => '${m.group(1)}$aChar${m.group(2)}');
  out = out.replaceAllMapped(re, (Match m) => '${m.group(1)}$aChar${m.group(2)}');
  out = out.replaceAllMapped(RegExp('([ක-ෆ])\$'), (Match m) => '${m.group(1)}$aChar');
  return out;
}

const Map<String, String> _sinhalaVowelMap = <String, String>{
  'අ': '',
  'ආ': 'ා',
  'ඉ': 'ි',
  'ඊ': 'ී',
  'උ': 'ු',
  'ඌ': 'ූ',
  'එ': 'ෙ',
  'ඔ': 'ො',
};

String _removeRomanInherentA(String text) {
  var out = text.replaceAllMapped(RegExp(r'([ක-ෆ])([^අආඉඊඋඌඑඔ\u0DCA])'), (Match m) => '${m.group(1)}්${m.group(2)}');
  out = out.replaceAllMapped(RegExp(r'([ක-ෆ])([^අආඉඊඋඌඑඔ\u0DCA])'), (Match m) => '${m.group(1)}්${m.group(2)}');
  out = out.replaceAllMapped(RegExp(r'([ක-ෆ])$'), (Match m) => '${m.group(1)}්');
  out = out.replaceAllMapped(RegExp(r'([ක-ෆ])([අආඉඊඋඌඑඔ])'), (Match m) => '${m.group(1)}${_sinhalaVowelMap[m.group(2)]}');
  return out;
}

String _toSinhala(String text, String fromScript) {
  final int? fromIdx = _scriptIndex[fromScript];
  final int? siIdx = _scriptIndex[Scripts.si];
  if (fromIdx == null || siIdx == null) {
    return text;
  }
  return _translateByMap(text, _buildMap(fromIdx, siIdx));
}

String _fromSinhala(String text, String toScript) {
  final int? toIdx = _scriptIndex[toScript];
  final int? siIdx = _scriptIndex[Scripts.si];
  if (toIdx == null || siIdx == null) {
    return text;
  }
  return _translateByMap(text, _buildMap(siIdx, toIdx));
}

String _fromToSinhalaWithoutMarks(String text, String fromScript) {
  final int? fromIdx = _scriptIndex[fromScript];
  final int? siIdx = _scriptIndex[Scripts.si];
  if (fromIdx == null || siIdx == null) {
    return text;
  }
  return _translateByMap(text, _buildMap(fromIdx, siIdx, includeVowelMarks: false));
}

class _PaliConverter {
  static String basicConvert(String text, String toScript) {
    var out = text;
    if (toScript == Scripts.ro || toScript == Scripts.cyrl) {
      out = _addRomanInherentA(out, toScript);
    }
    out = _fromSinhala(out, toScript);
    return out;
  }

  static String basicConvertFrom(String text, String fromScript) {
    if (fromScript == Scripts.ro || fromScript == Scripts.cyrl) {
      final String step1 = _fromToSinhalaWithoutMarks(text, fromScript).replaceAll('ṁ', 'ං');
      return _removeRomanInherentA(step1);
    }
    return _toSinhala(text, fromScript);
  }

  static String beautify(String text, String toScript, [String style = '']) {
    final List<String Function(String, String, String)> rules = _toBeautifyRules[toScript] ?? <String Function(String, String, String)>[];
    var out = text;
    for (final String Function(String, String, String) rule in rules) {
      out = rule(out, toScript, style);
    }
    return out;
  }

  static String convert(String text, String toScript, [String style = '']) {
    return beautify(basicConvert(text, toScript), toScript, style);
  }

  static String convertFrom(String text, String fromScript) {
    final List<String Function(String, String)> rules = _fromPreRules[fromScript] ?? <String Function(String, String)>[];
    var out = text;
    for (final String Function(String, String) rule in rules) {
      out = rule(out, fromScript);
    }
    return basicConvertFrom(out, fromScript);
  }

  static String convertFromMixed(String text) {
    final String input = '${_stripZeroWidth(text)} ';
    var prevScript = '-1';
    var buffer = '';
    final StringBuffer out = StringBuffer();

    for (var i = 0; i < input.length; i += 1) {
      final String currScript = _detectScriptByCodePoint(input.codeUnitAt(i));
      if (currScript != prevScript || i == input.length - 1) {
        out.write(convertFrom(buffer, prevScript));
        prevScript = currScript;
        buffer = input[i];
      } else {
        buffer += input[i];
      }
    }
    return out.toString();
  }
}

/// Targets that cannot be converted back. Several Pali sounds share one
/// Vietnamese spelling, so [Scripts.vi] is valid as `toScript` only.
const List<String> lossyScripts = <String>[Scripts.vi, Scripts.fr, Scripts.pt];

const Map<String, String> _lossyProfiles = <String, String>{Scripts.vi: 'vi-chant', Scripts.fr: 'fr', Scripts.pt: 'pt'};

bool isLossyScript(String? script) => lossyScripts.contains(script);

/// `convertPali(text, Scripts.vi)`: always a string, like every other target.
/// It uses the traditional chanting profile; a word that cannot be read is kept
/// as written. For profiles, options, warnings and alignment, call
/// [convertPaliToVietnamese].
String _pronunciationText(String text, String toScript, String? fromScript) {
  final VietnameseResult result = convertPaliToVietnamese(text, profile: _lossyProfiles[toScript]!, mode: 'preview', fromScript: fromScript);
  return result.alignment.map((VietnameseAlignmentUnit unit) => unit.kind == 'unresolved' ? unit.sourceText : unit.text).join();
}

String convertPali(String text, String toScript, [String? fromScript]) {
  if (isLossyScript(fromScript)) {
    throw ArgumentError('$fromScript is a lossy, one-way target and cannot be used as the source script');
  }
  if (isLossyScript(toScript)) {
    if (fromScript != null && !_scriptIndex.containsKey(fromScript)) {
      throw ArgumentError('Unsupported source script: $fromScript');
    }
    return _pronunciationText(text, toScript, fromScript);
  }
  if (!_scriptIndex.containsKey(toScript)) {
    throw ArgumentError('Unsupported target script: $toScript');
  }
  if (fromScript != null && !_scriptIndex.containsKey(fromScript)) {
    throw ArgumentError('Unsupported source script: $fromScript');
  }
  final String normalized = fromScript != null ? _PaliConverter.convertFrom(text, fromScript) : _PaliConverter.convertFromMixed(text);
  return _PaliConverter.convert(normalized, toScript);
}
