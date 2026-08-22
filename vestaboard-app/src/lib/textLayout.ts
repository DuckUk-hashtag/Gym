import { charToCode, BLANK, COLORS } from './characterCodes';
import type { Grid } from '../types';

export const ROWS = 6;
export const COLS = 22;

export function emptyGrid(): Grid {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(BLANK));
}

const TOKEN_TO_CODE: Record<string, number> = { blank: BLANK, degree: 62 };
for (const { name, code } of COLORS) TOKEN_TO_CODE[name.toLowerCase()] = code;

/**
 * Best-effort conversion of raw text (with optional {red}/{blank}/{63} style
 * tokens) into a 6x22 code grid, for local preview and "custom layout" sends.
 * The Vestaboard API does its own (better) auto-formatting when sending
 * plain {text}; this is only an approximation of that.
 */
export function textToGrid(text: string): Grid {
  const grid = emptyGrid();
  const lines = text.split('\n').slice(0, ROWS);

  lines.forEach((line, row) => {
    const codes: number[] = [];
    let i = 0;
    while (i < line.length && codes.length < COLS) {
      const ch = line[i];
      if (ch === '{') {
        const end = line.indexOf('}', i);
        if (end !== -1) {
          const token = line.slice(i + 1, end).trim().toLowerCase();
          const code = TOKEN_TO_CODE[token] ?? (Number.isFinite(Number(token)) ? Number(token) : BLANK);
          codes.push(code);
          i = end + 1;
          continue;
        }
      }
      codes.push(charToCode(ch));
      i += 1;
    }
    for (let col = 0; col < COLS; col++) {
      grid[row][col] = codes[col] ?? BLANK;
    }
  });

  return grid;
}
