export type Grid = number[][]; // 6 rows x 22 cols of character codes

export interface Preset {
  id: string;
  name: string;
  text: string;
  characters?: Grid;
  createdAt: string;
}

export interface Schedule {
  id: string;
  label: string;
  text: string;
  characters?: Grid;
  /** Cron expression for recurring sends. Mutually exclusive with runAt. */
  cron?: string;
  /** ISO timestamp for a one-off send. Mutually exclusive with cron. */
  runAt?: string;
  createdAt: string;
  lastRunAt?: string;
}
