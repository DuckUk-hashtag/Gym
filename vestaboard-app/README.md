# Vestaboard Control

A small standalone app for composing, presetting, and scheduling messages to
a Vestaboard via the [Read/Write API](https://docs.vestaboard.com/docs/read-write-api/introduction).

## Setup

1. `cp .env.example .env` and fill in `VESTABOARD_RW_KEY` (enable the
   Read/Write API for your board from the Vestaboard mobile app or
   developer web app to get this key).
2. `npm install`
3. `npm run dev` — starts the Express API on `:4000` and the Vite dev
   server on `:5173` (proxying `/api` requests to the backend).

Open http://localhost:5173.

## Production

`npm run build` compiles the backend to `dist-server/` and the frontend to
`dist/`, then `npm start` runs a single Express server that serves both.

## Features

- **Compose** — write a message and send it as-is (Vestaboard auto-formats
  and centers plain text), or switch to "custom layout" mode to control
  exact rows/colors using `{red}`, `{orange}`, `{yellow}`, `{green}`,
  `{blue}`, `{violet}`, `{white}`, `{degree}`, `{blank}` tokens. Shows an
  approximate live preview and the board's current state.
- **Presets** — save frequently-sent messages/layouts and re-send with one
  click.
- **Schedule** — queue a one-time send for a future date/time, or a
  recurring send on a cron schedule. Schedules persist to disk
  (`data/schedules.json`) and are re-armed automatically if the server
  restarts.

## Notes

- The Read/Write API key is only ever used server-side (`server/`) — it's
  never sent to the browser.
- Data (presets/schedules) is stored as JSON files in `data/`, which is
  gitignored.
- Character code mappings in `src/lib/characterCodes.ts` cover blank,
  A-Z, 0-9, core punctuation, and the 7 color tiles. If Vestaboard's API
  response shape for reading the current board differs from what's handled
  in `server/vestaboardClient.ts`, check the raw response returned by
  `GET /api/board` and adjust the parsing there.
