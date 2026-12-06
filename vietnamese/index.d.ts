export type ProfileId = 'vi-study' | 'vi-chant' | 'fr' | 'pt';
export type Severity = 'info' | 'warning' | 'error';
export interface ConvertOptions {
  profile?: ProfileId;
  mode?: 'strict' | 'preview';
  syllableSeparator?: string;
  niggahita?: 'profile' | 'm' | 'ng';
  /** Only affects ṃ before a consonant in the same written word. */
  assimilateNiggahita?: boolean;
  /** 'glide' selects the traditional w-like reading of v (va → voa, tvā → toa). Default 'v'. */
  labialV?: 'v' | 'glide';
}
export interface NormalizationSpan {
  normalizedStart: number; normalizedEnd: number; rawStart: number; rawEnd: number;
}
export interface NormalizationChange extends NormalizationSpan {
  before: string; after: string; kind: 'nfc' | 'niggahita-alias' | 'nfc-and-niggahita-alias';
}
export interface Issue {
  code: string; message: string; severity: Severity;
  sourceStart: number; sourceEnd: number; rawStart: number; rawEnd: number; phoneme?: string;
}
export interface Grapheme {
  text: string; value: string; kind: 'vowel' | 'consonant' | 'unknown';
  sourceStart: number; sourceEnd: number; rawStart: number; rawEnd: number;
}
export interface Syllable {
  text: string; onset: string; vowel: string; coda: string;
  vowelLength: 'short' | 'long' | 'contextual'; resolvedVowelLength: 'short' | 'long';
  vowelLengthBasis: string; sourceStart: number; sourceEnd: number; rawStart: number; rawEnd: number;
  onsetGraphemes: Grapheme[]; vowelGrapheme: Grapheme; codaGraphemes: Grapheme[];
  graphemes: Grapheme[]; issues: Issue[];
}
export interface SourceToken {
  type: 'word' | 'separator'; text: string; start: number; end: number; rawStart: number; rawEnd: number;
  graphemes?: Grapheme[]; syllables?: Syllable[]; issues?: Issue[];
}
export interface NormalizedPali { raw: string; normalized: string; spans: NormalizationSpan[]; }
export interface PaliAnalysis extends NormalizedPali { tokens: SourceToken[]; issues: Issue[]; }
export interface PhonemeFeature {
  pali: string; role: 'onset' | 'vowel' | 'coda'; sourceStart: number; sourceEnd: number;
  place?: string; manner: string; voiced?: boolean; aspirated?: boolean;
}
export interface AlignmentSpan {
  kind: 'syllable' | 'separator' | 'syllable-separator' | 'unresolved';
  sourceStart: number; sourceEnd: number; rawStart: number; rawEnd: number;
  outputStart: number; outputEnd: number; sourceText: string; text: string; ruleIds: string[];
  features?: {
    orthographicVowel: string; vowelLength: 'short' | 'long' | 'contextual';
    resolvedVowelLength: 'short' | 'long'; vowelLengthBasis: string;
    stopClosed: boolean; phonemes: PhonemeFeature[];
  };
}
export interface ConversionResult {
  sourceText: string; normalizedText: string; profile: ProfileId;
  profileVersion: string; engineVersion: string;
  conversionStatus: 'complete' | 'partial' | 'rejected'; reviewStatus: 'unreviewed';
  /** Indicates warning/error issues; false does not mean human approval. */
  needsReview: boolean;
  phoneticText: string | null; previewText: string;
  offsetUnit: 'unicode_code_point'; alignmentText: 'previewText';
  normalizationSpans: NormalizationSpan[]; normalizationChanges: NormalizationChange[];
  alignment: AlignmentSpan[]; issues: Issue[];
  configuration: Required<ConvertOptions> & { boundaryPolicy: 'within-word-only' };
  counts: {
    sourceCodePoints: number; normalizedCodePoints: number; outputCodePoints: number;
    words: number; convertedWords: number; unresolvedWords: number; syllables: number;
    errorCount: number; warningCount: number; infoCount: number;
  };
}
export interface Profile {
  readonly id: ProfileId; readonly version: string; readonly label: string; readonly description: string;
  readonly onsets: Readonly<Record<string, string>>; readonly vowels: Readonly<Record<string, string>>;
  readonly shortOpenAccent: boolean; readonly shortClosedA: string; readonly niggahita: 'm' | 'ng';
  readonly palatalNasalCoda: 'n' | 'nh'; readonly lateralCoda: 'l' | 'n';
  readonly legend: readonly string[];
}
export const ENGINE_VERSION: string;
export const PROFILES: Readonly<Record<ProfileId, Profile>>;
export function normalizePali(raw: string): NormalizedPali;
export function analyzePali(raw: string, options?: Record<string, never>): PaliAnalysis;
export function convertPaliToVietnamese(text: string, options?: ConvertOptions): ConversionResult;
