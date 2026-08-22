import type { Grid, Preset, Schedule } from '../types';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getBoard: () => request<{ grid: Grid | null; raw: unknown }>('/board'),
  send: (payload: { text?: string; characters?: Grid }) =>
    request('/send', { method: 'POST', body: JSON.stringify(payload) }),

  listPresets: () => request<Preset[]>('/presets'),
  createPreset: (payload: { name: string; text: string; characters?: Grid }) =>
    request<Preset>('/presets', { method: 'POST', body: JSON.stringify(payload) }),
  deletePreset: (id: string) => request<void>(`/presets/${id}`, { method: 'DELETE' }),

  listSchedules: () => request<Schedule[]>('/schedules'),
  createSchedule: (payload: {
    label: string;
    text?: string;
    characters?: Grid;
    cron?: string;
    runAt?: string;
  }) => request<Schedule>('/schedules', { method: 'POST', body: JSON.stringify(payload) }),
  deleteSchedule: (id: string) => request<void>(`/schedules/${id}`, { method: 'DELETE' }),
};
