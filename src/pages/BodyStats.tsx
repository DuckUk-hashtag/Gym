import { useState } from 'react';
import { Plus, Trash2, Activity } from 'lucide-react';
import { useBodyStats } from '../hooks/useBodyStats';
import { BodyStats as BodyStatsType, Measurements } from '../types';
import { today, formatDate } from '../lib/dateUtils';
import { getWeightTrend, calculateBMI, bmiCategory } from '../lib/statsUtils';
import BodyWeightChart from '../components/charts/BodyWeightChart';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/ui/StatCard';

const MEASUREMENT_LABELS: Record<keyof Measurements, string> = {
  chestCm: 'Chest',
  waistCm: 'Waist',
  hipsCm: 'Hips',
  neckCm: 'Neck',
  leftBicepCm: 'Left Bicep',
  rightBicepCm: 'Right Bicep',
  leftThighCm: 'Left Thigh',
  rightThighCm: 'Right Thigh',
  bodyFatPercent: 'Body Fat %',
};

export default function BodyStats() {
  const { stats, profile, addStat, deleteStat } = useBodyStats();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    date: today(),
    weightKg: '',
    chestCm: '', waistCm: '', hipsCm: '', neckCm: '',
    leftBicepCm: '', rightBicepCm: '',
    leftThighCm: '', rightThighCm: '',
    bodyFatPercent: '',
    notes: '',
  });

  const weightData = getWeightTrend(stats, 90);
  const latestStat = stats[0];
  const latestWeight = latestStat?.weightKg;
  const bmi = latestWeight && profile.heightCm
    ? calculateBMI(latestWeight, profile.heightCm)
    : null;

  const displayWeight = (kg: number) =>
    profile.preferredWeightUnit === 'lb'
      ? `${(kg * 2.20462).toFixed(1)} lb`
      : `${kg} kg`;

  const handleSave = () => {
    const measurements: Measurements = {};
    const measurementKeys: (keyof Measurements)[] = [
      'chestCm', 'waistCm', 'hipsCm', 'neckCm',
      'leftBicepCm', 'rightBicepCm', 'leftThighCm', 'rightThighCm', 'bodyFatPercent',
    ];
    let hasMeasurements = false;
    for (const k of measurementKeys) {
      const val = form[k as keyof typeof form];
      if (val !== '') {
        (measurements as Record<string, number>)[k] = Number(val);
        hasMeasurements = true;
      }
    }

    const stat: BodyStatsType = {
      id: crypto.randomUUID(),
      date: form.date,
      loggedAt: new Date().toISOString(),
      weightKg: form.weightKg !== '' ? Number(form.weightKg) : undefined,
      measurements: hasMeasurements ? measurements : undefined,
      notes: form.notes.trim() || undefined,
    };

    addStat(stat);
    setShowAdd(false);
    setForm({ date: today(), weightKg: '', chestCm: '', waistCm: '', hipsCm: '', neckCm: '', leftBicepCm: '', rightBicepCm: '', leftThighCm: '', rightThighCm: '', bodyFatPercent: '', notes: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Body Stats</h1>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="w-4 h-4" /> Log Stats
        </Button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatCard
          label="Current Weight"
          value={latestWeight ? displayWeight(latestWeight) : '—'}
          sub={latestStat ? formatDate(latestStat.date) : undefined}
          icon={<Activity className="w-4 h-4" />}
        />
        {bmi && (
          <StatCard
            label="BMI"
            value={bmi}
            sub={bmiCategory(bmi)}
            icon={<Activity className="w-4 h-4" />}
          />
        )}
        {latestStat?.measurements?.bodyFatPercent && (
          <StatCard
            label="Body Fat"
            value={`${latestStat.measurements.bodyFatPercent}%`}
            icon={<Activity className="w-4 h-4" />}
          />
        )}
      </div>

      {/* Weight chart */}
      <Card>
        <h2 className="text-sm font-semibold text-gray-300 mb-3">Weight — Last 90 Days</h2>
        <BodyWeightChart data={weightData} unit={profile.preferredWeightUnit} />
      </Card>

      {/* History */}
      {stats.length === 0 ? (
        <EmptyState
          icon={<Activity className="w-10 h-10" />}
          title="No stats logged yet"
          description="Track your weight and measurements to see your progress."
          action={
            <Button onClick={() => setShowAdd(true)}>
              <Plus className="w-4 h-4" /> Log First Entry
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {stats.map(stat => (
            <Card key={stat.id} className="group">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="text-sm font-semibold text-white">{formatDate(stat.date)}</p>
                    {stat.weightKg && (
                      <span className="text-green-400 font-bold">{displayWeight(stat.weightKg)}</span>
                    )}
                    {stat.measurements?.bodyFatPercent && (
                      <span className="text-gray-300 text-sm">{stat.measurements.bodyFatPercent}% BF</span>
                    )}
                  </div>
                  {stat.measurements && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {(Object.entries(stat.measurements) as [keyof Measurements, number][])
                        .filter(([k]) => k !== 'bodyFatPercent')
                        .map(([key, value]) => (
                          <span key={key} className="text-xs text-gray-400">
                            {MEASUREMENT_LABELS[key]}: <span className="text-gray-200">{value} cm</span>
                          </span>
                        ))}
                    </div>
                  )}
                  {stat.notes && <p className="text-xs text-gray-500 mt-1">{stat.notes}</p>}
                </div>
                <button
                  onClick={() => { if (window.confirm('Delete this entry?')) deleteStat(stat.id); }}
                  className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all shrink-0 ml-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Stats Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Log Body Stats" maxWidth="max-w-md">
        <div className="p-4 space-y-4">
          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
          />
          <Input
            label={`Weight (${profile.preferredWeightUnit === 'lb' ? 'lb' : 'kg'})`}
            type="number"
            step="0.1"
            value={form.weightKg}
            onChange={e => setForm(p => ({ ...p, weightKg: e.target.value }))}
            placeholder="Optional"
          />

          <div>
            <p className="text-sm font-medium text-gray-300 mb-2">Measurements (cm)</p>
            <div className="grid grid-cols-2 gap-2">
              {(['chestCm', 'waistCm', 'hipsCm', 'neckCm', 'leftBicepCm', 'rightBicepCm', 'leftThighCm', 'rightThighCm'] as const).map(k => (
                <Input
                  key={k}
                  label={MEASUREMENT_LABELS[k]}
                  type="number"
                  step="0.1"
                  value={form[k]}
                  onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                  placeholder="—"
                />
              ))}
            </div>
          </div>

          <Input
            label="Body Fat %"
            type="number"
            step="0.1"
            min="0"
            max="70"
            value={form.bodyFatPercent}
            onChange={e => setForm(p => ({ ...p, bodyFatPercent: e.target.value }))}
            placeholder="Optional"
          />

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-300">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-green-500 resize-none"
              rows={2}
              placeholder="Optional notes..."
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Entry</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
