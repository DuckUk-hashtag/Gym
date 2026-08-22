import { useEffect, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { Preset } from '../types';

export function Presets() {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  async function load() {
    setPresets(await api.listPresets());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSend(preset: Preset) {
    setStatus(null);
    try {
      await api.send(preset.characters ? { characters: preset.characters } : { text: preset.text });
      setStatus(`Sent "${preset.name}".`);
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    }
  }

  async function handleDelete(id: string) {
    await api.deletePreset(id);
    load();
  }

  return (
    <div className="space-y-4 p-6">
      <h2 className="text-lg font-semibold">Saved presets</h2>
      {status && <p className="text-sm text-neutral-400">{status}</p>}
      {presets.length === 0 && (
        <p className="text-sm text-neutral-500">
          No presets yet — save one from the Compose page.
        </p>
      )}
      <ul className="divide-y divide-neutral-800 rounded-md border border-neutral-800">
        {presets.map((preset) => (
          <li key={preset.id} className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="font-medium">{preset.name}</p>
              <p className="truncate text-sm text-neutral-500">{preset.text || '(custom layout)'}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => handleSend(preset)}
                className="flex items-center gap-1 rounded-md bg-white px-3 py-1.5 text-sm font-medium text-black"
              >
                <Send size={14} />
                Send
              </button>
              <button
                onClick={() => handleDelete(preset.id)}
                className="flex items-center gap-1 rounded-md border border-neutral-800 px-3 py-1.5 text-sm text-neutral-300 hover:text-white"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
