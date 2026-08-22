import { codeToDisplay, colorCodeToCss, isColorCode } from '../lib/characterCodes';
import { emptyGrid } from '../lib/textLayout';
import type { Grid } from '../types';

export function BoardGrid({ grid }: { grid: Grid | null }) {
  const rows = grid ?? emptyGrid();

  return (
    <div className="inline-grid grid-rows-6 gap-[3px] rounded-md bg-neutral-800 p-2">
      {rows.map((row, r) => (
        <div key={r} className="grid gap-[3px]" style={{ gridTemplateColumns: 'repeat(22, 1.4rem)' }}>
          {row.map((code, c) => {
            const color = isColorCode(code) ? colorCodeToCss(code) : null;
            return (
              <div
                key={c}
                className="flex h-7 w-[1.4rem] items-center justify-center rounded-sm text-xs font-semibold"
                style={{
                  backgroundColor: color ?? (code === 0 ? '#111' : '#e5e5e5'),
                  color: color ? 'transparent' : '#111',
                }}
              >
                {color ? '' : codeToDisplay(code)}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
