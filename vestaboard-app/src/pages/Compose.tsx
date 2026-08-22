import { useEffect, useState } from 'react';
import { RefreshCw, Send, Save } from 'lucide-react';
import { BoardGrid } from '../components/BoardGrid';
import { api } from '../lib/api';
import { textToGrid } from '../lib/textLayout';
import type { Grid } from '../types';

export function Compose() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'auto' | 'custom'>('auto');
  const [status, setStatus] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [currentBoard, setCurrentBoard] = useState<Grid | null>(null);
  const [boardError, setBoardError] = useState<string | null>(null);
  const [presetName, setPresetName] = useState('');

  const preview = textToGrid(text);

  async function loadBoard() {
    setBoardError(null);
    try {
      const { grid } = await api.getBoard();
      setCurrentBoard(grid);
    } catch (err: any) {
      setBoardError(err.message);
    }
  }

  useEffect(() => {
    loadBoard();
  }, []);

  async function handleSend() {
    setSending(true);
    setStatus(null);
    try {
      await api.send(mode === 'custom' ? { characters: preview } : { text });
      setStatus('Sent to board.');
      loadBoard();
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  async function handleSavePreset() {
    if (!presetName.trim()) return;
    try {
      await api.createPreset({
        name: presetName.trim(),
        text,
        characters: mode === 'custom' ? preview : undefined,
      });
      setPresetName('');
      setStatus('Saved as preset.');
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    }
  }

  return (
    <div className="grid gap-8 p-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => setMode('auto')}
            className={`rounded-md px-3 py-1.5 ${mode === 'auto' ? 'bg-neutral-800' : 'text-neutral-400'}`}
          >
            Auto text
          </button>
          <button
            onClick={() => setMode('custom')}
            className={`rounded-md px-3 py-1.5 ${mode === 'custom' ? 'bg-neutral-800' : 'text-neutral-400'}`}
          >
            Custom layout
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder={
            mode === 'auto'
              ? 'Type your message. Vestaboard centers and wraps it automatically.'
              : "One line per row (max 6x22). Use {red} {orange} {yellow} {green} {blue} {violet} {white} {degree} {blank} for tiles."
          }
          className="w-full rounded-md border border-neutral-800 bg-neutral-900 p-3 text-sm outline-none focus:border-neutral-600"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSend}
            disabled={sending}
            className="flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
          >
            <Send size={16} />
            {sending ? 'Sending…' : 'Send to board'}
          </button>
          <div className="flex items-center gap-2">
            <input
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Preset name"
              className="rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-600"
            />
            <button
              onClick={handleSavePreset}
              className="flex items-center gap-2 rounded-md border border-neutral-800 px-3 py-2 text-sm text-neutral-300 hover:text-white"
            >
              <Save size={16} />
              Save
            </button>
          </div>
        </div>

        {status && <p className="text-sm text-neutral-400">{status}</p>}

        <div>
          <p className="mb-2 text-sm text-neutral-400">Preview (approximate)</p>
          <BoardGrid grid={preview} />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm text-neutral-400">Current board</p>
          <button onClick={loadBoard} className="flex items-center gap-1 text-sm text-neutral-400 hover:text-white">
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
        {boardError ? (
          <p className="text-sm text-red-400">{boardError}</p>
        ) : (
          <BoardGrid grid={currentBoard} />
        )}
      </div>
    </div>
  );
}
