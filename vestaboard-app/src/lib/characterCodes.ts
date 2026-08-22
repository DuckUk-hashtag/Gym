// Vestaboard character code table. Codes 0-55 (blank, A-Z, 0-9, core
// punctuation) and 62-69 (degree symbol + color tiles) are stable across
// Vestaboard's SDKs/docs; anything not listed below renders as blank.
export const BLANK = 0;

export const COLORS = [
  { name: 'Red', code: 63 },
  { name: 'Orange', code: 64 },
  { name: 'Yellow', code: 65 },
  { name: 'Green', code: 66 },
  { name: 'Blue', code: 67 },
  { name: 'Violet', code: 68 },
  { name: 'White', code: 69 },
] as const;

const CHAR_TO_CODE: Record<string, number> = { ' ': BLANK };

for (let i = 0; i < 26; i++) {
  CHAR_TO_CODE[String.fromCharCode(65 + i)] = i + 1; // A-Z -> 1-26
}
for (let i = 1; i <= 9; i++) {
  CHAR_TO_CODE[String(i)] = 26 + i; // 1-9 -> 27-35
}
CHAR_TO_CODE['0'] = 36;

const PUNCTUATION: Record<string, number> = {
  '!': 37,
  '@': 38,
  '#': 39,
  $: 40,
  '(': 41,
  ')': 42,
  '-': 43,
  '+': 44,
  '&': 45,
  '=': 46,
  ';': 47,
  ':': 48,
  "'": 49,
  '"': 50,
  '%': 51,
  ',': 52,
  '.': 53,
  '/': 54,
  '?': 55,
  '°': 62,
};
Object.assign(CHAR_TO_CODE, PUNCTUATION);

export function charToCode(ch: string): number {
  const upper = ch.toUpperCase();
  return CHAR_TO_CODE[upper] ?? BLANK;
}

const CODE_TO_DISPLAY: Record<number, string> = {};
for (const [ch, code] of Object.entries(CHAR_TO_CODE)) {
  if (!(code in CODE_TO_DISPLAY)) CODE_TO_DISPLAY[code] = ch;
}

export function codeToDisplay(code: number): string {
  return CODE_TO_DISPLAY[code] ?? '';
}

export function isColorCode(code: number): boolean {
  return code >= 63 && code <= 69;
}

export function colorCodeToCss(code: number): string {
  switch (code) {
    case 63:
      return '#c1272d';
    case 64:
      return '#f7941e';
    case 65:
      return '#fff200';
    case 66:
      return '#39b54a';
    case 67:
      return '#2166ac';
    case 68:
      return '#662d91';
    case 69:
      return '#f5f5f5';
    default:
      return 'transparent';
  }
}
