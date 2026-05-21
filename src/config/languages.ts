/**
 * 32 BCP47 language codes officially supported by the platform.
 * Used for the multi-language SanityTest pass (item #2 of the test plan).
 *
 * The list is intentionally sorted alphabetically so additions stay tidy.
 */
export const SUPPORTED_LANGUAGES: ReadonlyArray<string> = [
  'ar-SA',
  'bn-BD',
  'cs-CZ',
  'de-DE',
  'el-GR',
  'en-US',
  'es-ES',
  'fa-IR',
  'fi-FI',
  'fr-FR',
  'he-IL',
  'hi-IN',
  'hu-HU',
  'id-ID',
  'it-IT',
  'ja-JP',
  'km-KH',
  'ko-KR',
  'ms-MY',
  'nl-NL',
  'pl-PL',
  'pt-BR',
  'ro-RO',
  'ru-RU',
  'sv-SE',
  'th-TH',
  'tr-TR',
  'uk-UA',
  'ur-PK',
  'vi-VN',
  'zh-CN',
  'zh-TW',
];

export function isSupportedLanguage(code: string): boolean {
  return SUPPORTED_LANGUAGES.includes(code);
}
