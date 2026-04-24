import { useState } from 'react';
import { useBodyStats } from '../hooks/useBodyStats';
import { WeightUnit, MeasurementUnit } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';

export default function Settings() {
  const { profile, updateProfile } = useBodyStats();
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: profile.name,
    heightCm: profile.heightCm?.toString() ?? '',
    birthDate: profile.birthDate ?? '',
    preferredWeightUnit: profile.preferredWeightUnit,
    preferredMeasurementUnit: profile.preferredMeasurementUnit,
    calories: profile.nutritionTargets.calories.toString(),
    proteinG: profile.nutritionTargets.proteinG.toString(),
    carbsG: profile.nutritionTargets.carbsG.toString(),
    fatG: profile.nutritionTargets.fatG.toString(),
  });

  const handleSave = () => {
    updateProfile({
      name: form.name.trim(),
      heightCm: form.heightCm ? Number(form.heightCm) : undefined,
      birthDate: form.birthDate || undefined,
      preferredWeightUnit: form.preferredWeightUnit as WeightUnit,
      preferredMeasurementUnit: form.preferredMeasurementUnit as MeasurementUnit,
      nutritionTargets: {
        calories: Number(form.calories),
        proteinG: Number(form.proteinG),
        carbsG: Number(form.carbsG),
        fatG: Number(form.fatG),
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const clearAll = () => {
    if (window.confirm('This will permanently delete ALL your data (workouts, nutrition, stats). Are you sure?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const exportData = () => {
    const data: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      if (key.startsWith('gym_')) {
        try { data[key] = JSON.parse(localStorage.getItem(key)!); } catch { data[key] = localStorage.getItem(key); }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gymtracker-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          for (const [key, value] of Object.entries(data)) {
            localStorage.setItem(key, JSON.stringify(value));
          }
          window.location.reload();
        } catch {
          alert('Invalid file format.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Settings</h1>

      {/* Profile */}
      <Card>
        <h2 className="text-sm font-semibold text-gray-300 mb-4">Profile</h2>
        <div className="space-y-3">
          <Input
            label="Name"
            value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            placeholder="Your name"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Height (cm)"
              type="number"
              value={form.heightCm}
              onChange={e => setForm(p => ({ ...p, heightCm: e.target.value }))}
              placeholder="175"
            />
            <Input
              label="Date of Birth"
              type="date"
              value={form.birthDate}
              onChange={e => setForm(p => ({ ...p, birthDate: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Weight Unit"
              value={form.preferredWeightUnit}
              onChange={e => setForm(p => ({ ...p, preferredWeightUnit: e.target.value as WeightUnit }))}
            >
              <option value="kg">kg</option>
              <option value="lb">lb</option>
            </Select>
            <Select
              label="Measurement Unit"
              value={form.preferredMeasurementUnit}
              onChange={e => setForm(p => ({ ...p, preferredMeasurementUnit: e.target.value as MeasurementUnit }))}
            >
              <option value="cm">cm</option>
              <option value="in">inches</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Nutrition Targets */}
      <Card>
        <h2 className="text-sm font-semibold text-gray-300 mb-4">Daily Nutrition Targets</h2>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Calories (kcal)"
            type="number"
            value={form.calories}
            onChange={e => setForm(p => ({ ...p, calories: e.target.value }))}
          />
          <Input
            label="Protein (g)"
            type="number"
            value={form.proteinG}
            onChange={e => setForm(p => ({ ...p, proteinG: e.target.value }))}
          />
          <Input
            label="Carbs (g)"
            type="number"
            value={form.carbsG}
            onChange={e => setForm(p => ({ ...p, carbsG: e.target.value }))}
          />
          <Input
            label="Fat (g)"
            type="number"
            value={form.fatG}
            onChange={e => setForm(p => ({ ...p, fatG: e.target.value }))}
          />
        </div>
      </Card>

      <Button onClick={handleSave} size="lg" className="w-full justify-center">
        {saved ? '✓ Saved!' : 'Save Changes'}
      </Button>

      {/* Data management */}
      <Card>
        <h2 className="text-sm font-semibold text-gray-300 mb-4">Data</h2>
        <div className="space-y-2">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-gray-200">Export Data</p>
              <p className="text-xs text-gray-500">Download all your data as JSON</p>
            </div>
            <Button variant="secondary" size="sm" onClick={exportData}>Export</Button>
          </div>
          <div className="flex items-center justify-between py-2 border-t border-gray-800">
            <div>
              <p className="text-sm font-medium text-gray-200">Import Data</p>
              <p className="text-xs text-gray-500">Restore from a backup file</p>
            </div>
            <Button variant="secondary" size="sm" onClick={importData}>Import</Button>
          </div>
          <div className="flex items-center justify-between py-2 border-t border-gray-800">
            <div>
              <p className="text-sm font-medium text-red-400">Clear All Data</p>
              <p className="text-xs text-gray-500">Permanently delete everything</p>
            </div>
            <Button variant="danger" size="sm" onClick={clearAll}>Clear All</Button>
          </div>
        </div>
      </Card>

      <p className="text-xs text-gray-600 text-center">
        GymTracker · Data stored locally in your browser
      </p>
    </div>
  );
}
