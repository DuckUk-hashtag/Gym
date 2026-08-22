import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import cronValidator from 'node-cron';
import path from 'path';
import { fileURLToPath } from 'url';
import { store } from './store.js';
import { sendText, sendCharacters, readCurrentMessage } from './vestaboardClient.js';
import { startScheduler, onScheduleCreated, onScheduleDeleted } from './scheduler.js';
import type { Preset, Schedule } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

// --- Board ---

app.get('/api/board', async (_req, res) => {
  try {
    const result = await readCurrentMessage();
    res.json(result);
  } catch (err: any) {
    res.status(502).json({ error: err.message });
  }
});

app.post('/api/send', async (req, res) => {
  const { text, characters } = req.body ?? {};
  try {
    const result = characters ? await sendCharacters(characters) : await sendText(text ?? '');
    res.json(result ?? { ok: true });
  } catch (err: any) {
    res.status(502).json({ error: err.message });
  }
});

// --- Presets ---

app.get('/api/presets', async (_req, res) => {
  res.json(await store.readPresets());
});

app.post('/api/presets', async (req, res) => {
  const { name, text, characters } = req.body ?? {};
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'name is required' });
  }
  const presets = (await store.readPresets()) as Preset[];
  const preset: Preset = {
    id: nanoid(),
    name,
    text: text ?? '',
    characters,
    createdAt: new Date().toISOString(),
  };
  presets.push(preset);
  await store.writePresets(presets);
  res.status(201).json(preset);
});

app.delete('/api/presets/:id', async (req, res) => {
  const presets = (await store.readPresets()) as Preset[];
  const next = presets.filter((p) => p.id !== req.params.id);
  await store.writePresets(next);
  res.status(204).end();
});

// --- Schedules ---

app.get('/api/schedules', async (_req, res) => {
  res.json(await store.readSchedules());
});

app.post('/api/schedules', async (req, res) => {
  const { label, text, characters, cron, runAt } = req.body ?? {};
  if (!label || typeof label !== 'string') {
    return res.status(400).json({ error: 'label is required' });
  }
  if (!cron && !runAt) {
    return res.status(400).json({ error: 'either cron or runAt is required' });
  }
  if (cron && !cronValidator.validate(cron)) {
    return res.status(400).json({ error: 'invalid cron expression' });
  }
  const schedules = (await store.readSchedules()) as Schedule[];
  const schedule: Schedule = {
    id: nanoid(),
    label,
    text: text ?? '',
    characters,
    cron,
    runAt,
    createdAt: new Date().toISOString(),
  };
  schedules.push(schedule);
  await store.writeSchedules(schedules);
  onScheduleCreated(schedule);
  res.status(201).json(schedule);
});

app.delete('/api/schedules/:id', async (req, res) => {
  const schedules = (await store.readSchedules()) as Schedule[];
  const next = schedules.filter((s) => s.id !== req.params.id);
  await store.writeSchedules(next);
  onScheduleDeleted(req.params.id);
  res.status(204).end();
});

// --- Static frontend (production build) ---

const distDir = path.join(__dirname, '..', '..', 'dist');
app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) res.status(404).send('Run "npm run build" to produce the frontend, or use "npm run dev".');
  });
});

const PORT = Number(process.env.PORT) || 4000;

startScheduler()
  .catch((err) => console.error('[scheduler] failed to start:', err))
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`Vestaboard control server listening on http://localhost:${PORT}`);
    });
  });
