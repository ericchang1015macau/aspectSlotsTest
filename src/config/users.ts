/**
 * Test usernames follow the convention `aspect_{currency}`.
 * Each currency may have its own stake rate; multi-currency tests should
 * iterate over this list.
 */
export const TEST_CURRENCIES: ReadonlyArray<string> = [
  'USD',
  'EUR',
  'JPY',
  'KRW',
  'CNY',
  'TWD',
  'HKD',
  'INR',
  'IDR',
  'VND',
  'THB',
  'BRL',
];

export function usernameForCurrency(currency: string): string {
  return `aspect_${currency.toUpperCase()}`;
}
