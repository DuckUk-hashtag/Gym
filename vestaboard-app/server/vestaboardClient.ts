import type { Grid } from './types.js';

const BASE_URL = 'https://rw.vestaboard.com/';

function requireKey(): string {
  const key = process.env.VESTABOARD_RW_KEY;
  if (!key) {
    throw new Error('VESTABOARD_RW_KEY is not set. Add it to your .env file.');
  }
  return key;
}

async function request(body: { text: string } | { characters: Grid }) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Vestaboard-Read-Write-Key': requireKey(),
    },
    body: JSON.stringify(body),
  });

  const raw = await res.text();
  let parsed: any = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    // Vestaboard returned a non-JSON body; surface the raw text instead.
  }

  if (!res.ok) {
    const message = parsed?.message || parsed?.error || raw || `HTTP ${res.status}`;
    throw new Error(`Vestaboard API error (${res.status}): ${message}`);
  }

  return parsed;
}

export function sendText(text: string) {
  return request({ text });
}

export function sendCharacters(characters: Grid) {
  return request({ characters });
}

export async function readCurrentMessage(): Promise<{ grid: Grid | null; raw: unknown }> {
  const res = await fetch(BASE_URL, {
    method: 'GET',
    headers: { 'X-Vestaboard-Read-Write-Key': requireKey() },
  });

  const raw = await res.text();
  let parsed: any = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    // ignore — surfaced below via raw
  }

  if (!res.ok) {
    const message = parsed?.message || parsed?.error || raw || `HTTP ${res.status}`;
    throw new Error(`Vestaboard API error (${res.status}): ${message}`);
  }

  // The API's response shape for "current message" has varied across versions
  // (e.g. `currentMessage.layout` as a JSON string, or a bare grid). Handle
  // the shapes we know about and fall back to returning the raw payload.
  const layoutSource =
    parsed?.currentMessage?.layout ?? parsed?.layout ?? parsed?.characters ?? parsed;

  let grid: Grid | null = null;
  if (typeof layoutSource === 'string') {
    try {
      grid = JSON.parse(layoutSource);
    } catch {
      grid = null;
    }
  } else if (Array.isArray(layoutSource)) {
    grid = layoutSource as Grid;
  }

  return { grid, raw: parsed };
}
