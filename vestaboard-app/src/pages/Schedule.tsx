import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { api } from '../lib/api';
import type { Schedule as ScheduleType } from '../types';

const CRON_PRESETS = [
  { label: 'Every day at 8am', value: '0 8 * * *' },
  { label: 'Every weekday at 9am', value: '0 9 * * 1-5' },
  { label: 'Every hour', value: '0 * * * *' },
];

export function Schedule() {
  const [schedules, setSchedules] = useState<ScheduleType[]>([]);
  const [label, setLabel] = useState('');
  const [text, setText] = useState('');
  const [kind, setKind] = useState<'once' | 'recurring'>('once');
  const [runAt, setRunAt] = useState('');
  const [cron, setCron] = useState(CRON_PRESETS[0].value);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setSchedules(await api.listSchedules());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate() {
    setError(null);
    if (!label.trim() || !text.trim()) {
      setError('Label and message text are required.');
      return;
    }
    try {
      await api.createSchedule({
        label: label.trim(),
        text,
        cron: kind === 'recurring' ? cron : undefined,
        runAt: kind === 'once' ? new Date(runAt).toISOString() : undefined,
      });
      setLabel('');
      setText('');
      setRunAt('');
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleDelete(id: string) {
    await api.deleteSchedule(id);
    load();
  }

  return (
    <div className="space-y-6 p-6">
      <div className="space-y-3 rounded-md border border-neutral-800 p-4">
        <h2 className="text-lg font-semibold">New scheduled send</h2>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Label"
          className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-600"
        />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Message text"
          className="w-full rounded-md border border-neutral-800 bg-neutral-900 p-3 text-sm outline-none focus:border-neutral-600"
        />

        <div className="flex gap-2 text-sm">
          <button
            onClick={() => setKind('once')}
            className={`rounded-md px-3 py-1.5 ${kind === 'once' ? 'bg-neutral-800' : 'text-neutral-400'}`}
          >
            One-time
          </button>
          <button
            onClick={() => setKind('recurring')}
            className={`rounded-md px-3 py-1.5 ${kind === 'recurring' ? 'bg-neutral-800' : 'text-neutral-400'}`}
          >
            Recurring
          </button>
        </div>

        {kind === 'once' ? (
          <input
            type="datetime-local"
            value={runAt}
            onChange={(e) => setRunAt(e.target.value)}
            className="rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-600"
          />
        ) : (
          <div className="space-y-2">
            <select
              value={cron}
              onChange={(e) => setCron(e.target.value)}
              className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-600"
            >
              {CRON_PRESETS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              value={cron}
              onChange={(e) => setCron(e.target.value)}
              placeholder="Custom cron expression"
              className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-600"
            />
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          onClick={handleCreate}
          className="flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-medium text-black"
        >
          <Plus size={16} />
          Create schedule
        </button>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Upcoming</h2>
        {schedules.length === 0 && <p className="text-sm text-neutral-500">No schedules yet.</p>}
        <ul className="divide-y divide-neutral-800 rounded-md border border-neutral-800">
          {schedules.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="font-medium">{s.label}</p>
                <p className="truncate text-sm text-neutral-500">
                  {s.cron ? `Recurring: ${s.cron}` : `Once: ${new Date(s.runAt!).toLocaleString()}`}
                  {s.lastRunAt ? ` · last sent ${new Date(s.lastRunAt).toLocaleString()}` : ''}
                </p>
              </div>
              <button
                onClick={() => handleDelete(s.id)}
                className="flex shrink-0 items-center gap-1 rounded-md border border-neutral-800 px-3 py-1.5 text-sm text-neutral-300 hover:text-white"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
