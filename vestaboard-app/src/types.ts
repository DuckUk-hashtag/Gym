export type Grid = number[][];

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
  cron?: string;
  runAt?: string;
  createdAt: string;
  lastRunAt?: string;
}
