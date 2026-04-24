import { useState } from 'react';
import { Plus, Search, Trash2, BookOpen } from 'lucide-react';
import { useExercises } from '../hooks/useExercises';
import { Exercise, MuscleGroup, ExerciseCategory } from '../types';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Badge, { muscleColor } from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

const muscles: MuscleGroup[] = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
  'quads', 'hamstrings', 'glutes', 'calves', 'core', 'full_body', 'cardio',
];

const categoryColor: Record<ExerciseCategory, string> = {
  strength: 'text-green-400',
  cardio: 'text-red-400',
  flexibility: 'text-blue-400',
  sport: 'text-purple-400',
};

export default function ExerciseLibrary() {
  const { exercises, addExercise, deleteExercise } = useExercises();
  const [search, setSearch] = useState('');
  const [filterMuscle, setFilterMuscle] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'strength' as ExerciseCategory,
    primaryMuscle: 'chest' as MuscleGroup,
    notes: '',
  });

  const filtered = exercises.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchMuscle = filterMuscle === 'all' || e.primaryMuscle === filterMuscle;
    const matchCat = filterCategory === 'all' || e.category === filterCategory;
    return matchSearch && matchMuscle && matchCat;
  });

  const handleAdd = () => {
    if (!form.name.trim()) return;
    addExercise({
      id: crypto.randomUUID(),
      name: form.name.trim(),
      category: form.category,
      primaryMuscle: form.primaryMuscle,
      secondaryMuscles: [],
      isCustom: true,
      notes: form.notes.trim() || undefined,
    });
    setForm({ name: '', category: 'strength', primaryMuscle: 'chest', notes: '' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Exercise Library</h1>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="w-4 h-4" /> Add Exercise
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search exercises..."
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-green-500"
          />
        </div>
        <select
          value={filterMuscle}
          onChange={e => setFilterMuscle(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-green-500"
        >
          <option value="all">All muscles</option>
          {muscles.map(m => (
            <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-green-500"
        >
          <option value="all">All types</option>
          <option value="strength">Strength</option>
          <option value="cardio">Cardio</option>
          <option value="flexibility">Flexibility</option>
          <option value="sport">Sport</option>
        </select>
      </div>

      <p className="text-xs text-gray-500">{filtered.length} exercise{filtered.length !== 1 ? 's' : ''}</p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-10 h-10" />}
          title="No exercises found"
          description="Try adjusting your search or filters."
        />
      ) : (
        <div className="space-y-1">
          {filtered.map(ex => (
            <Card key={ex.id} className="flex items-center gap-3 group py-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-gray-100 text-sm">{ex.name}</p>
                  {ex.isCustom && (
                    <span className="text-xs text-green-400 border border-green-500/30 rounded px-1">custom</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                  <span className={`text-xs font-medium capitalize ${categoryColor[ex.category]}`}>{ex.category}</span>
                  <span className="text-gray-600">·</span>
                  <Badge color={muscleColor(ex.primaryMuscle)}>{ex.primaryMuscle}</Badge>
                  {ex.secondaryMuscles.slice(0, 2).map(m => (
                    <Badge key={m} color="gray">{m}</Badge>
                  ))}
                </div>
              </div>
              {ex.isCustom && (
                <button
                  onClick={() => { if (window.confirm(`Delete "${ex.name}"?`)) deleteExercise(ex.id); }}
                  className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Custom Exercise">
        <div className="p-4 space-y-4">
          <Input
            label="Exercise Name"
            value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            placeholder="e.g. Bulgarian Split Squat"
            autoFocus
          />
          <Select
            label="Category"
            value={form.category}
            onChange={e => setForm(p => ({ ...p, category: e.target.value as ExerciseCategory }))}
          >
            <option value="strength">Strength</option>
            <option value="cardio">Cardio</option>
            <option value="flexibility">Flexibility</option>
            <option value="sport">Sport</option>
          </Select>
          <Select
            label="Primary Muscle"
            value={form.primaryMuscle}
            onChange={e => setForm(p => ({ ...p, primaryMuscle: e.target.value as MuscleGroup }))}
          >
            {muscles.map(m => (
              <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>
            ))}
          </Select>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-300">Notes (optional)</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-green-500 resize-none"
              rows={2}
              placeholder="Cues, variations..."
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!form.name.trim()}>Add Exercise</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
