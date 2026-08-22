import cron from 'node-cron';
import { store } from './store.js';
import { sendCharacters, sendText } from './vestaboardClient.js';
import type { Schedule } from './types.js';

const cronTasks = new Map<string, cron.ScheduledTask>();
let oneOffTimer: ReturnType<typeof setInterval> | null = null;

async function fire(schedule: Schedule) {
  try {
    if (schedule.characters) {
      await sendCharacters(schedule.characters);
    } else {
      await sendText(schedule.text);
    }
    schedule.lastRunAt = new Date().toISOString();
  } catch (err) {
    console.error(`[scheduler] failed to send schedule "${schedule.label}":`, err);
  }
}

function registerCron(schedule: Schedule) {
  if (!schedule.cron || !cron.validate(schedule.cron)) return;
  const task = cron.schedule(schedule.cron, () => fire(schedule));
  cronTasks.set(schedule.id, task);
}

function unregisterCron(id: string) {
  cronTasks.get(id)?.stop();
  cronTasks.delete(id);
}

async function checkOneOffSchedules() {
  const schedules = await store.readSchedules();
  const now = Date.now();
  let changed = false;

  for (const schedule of schedules as Schedule[]) {
    if (schedule.runAt && !schedule.lastRunAt && new Date(schedule.runAt).getTime() <= now) {
      await fire(schedule);
      changed = true;
    }
  }

  if (changed) {
    // Drop one-off schedules once they've fired; recurring ones stay.
    const remaining = (schedules as Schedule[]).filter((s) => !(s.runAt && s.lastRunAt));
    await store.writeSchedules(remaining);
  }
}

export async function startScheduler() {
  const schedules = (await store.readSchedules()) as Schedule[];
  for (const schedule of schedules) {
    if (schedule.cron) registerCron(schedule);
  }

  if (!oneOffTimer) {
    oneOffTimer = setInterval(checkOneOffSchedules, 30_000);
    checkOneOffSchedules();
  }
}

export function onScheduleCreated(schedule: Schedule) {
  if (schedule.cron) registerCron(schedule);
}

export function onScheduleDeleted(id: string) {
  unregisterCron(id);
}
