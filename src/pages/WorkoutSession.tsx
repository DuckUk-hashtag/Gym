import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Check, ChevronDown, ChevronUp, Search, Timer } from 'lucide-react';
import { useWorkouts } from '../hooks/useWorkouts';
import { useExercises } from '../hooks/useExercises';
import { WorkoutLog, WorkoutExercise, SetEntry, Exercise } from '../types';
import { today, nowISO, formatDuration } from '../lib/dateUtils';
import { calculateTotalVolume } from '../lib/statsUtils';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import Badge, { muscleColor } from '../components/ui/Badge';

function newSet(setNumber: number): SetEntry {
  return { id: crypto.randomUUID(), setNumber, reps: undefined, weight: undefined, isWarmup: false, completed: false };
}

export default function WorkoutSession() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { addWorkout, updateWorkout, getWorkoutById } = useWorkouts();
  const { exercises } = useExercises();

  const existing = id ? getWorkoutById(id) : undefined;
  const isView = !!existing;

  const [name, setName] = useState(existing?.name ?? '');
  const [startTime] = useState(existing?.startTime ?? nowISO());
  const [workoutExercises, setWorkoutExercises] = useState<WorkoutExercise[]>(existing?.exercises ?? []);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [elapsed, setElapsed] = useState('0:00');

  useEffect(() => {
    if (isView) return;
    const start = new Date(startTime).getTime();
    const tick = () => {
      const s = Math.floor((Date.now() - start) / 1000);
      const m = Math.floor(s / 60);
      const sec = s % 60;
      setElapsed(`${m}:${sec.toString().padStart(2, '0')}`);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isView, startTime]);

  const filteredExercises = exercises.filter(e =>
    e.name.toLowerCase().includes(exerciseSearch.toLowerCase()) ||
    e.primaryMuscle.includes(exerciseSearch.toLowerCase())
  );

  const addExerciseToWorkout = (exercise: Exercise) => {
    const we: WorkoutExercise = {
      id: crypto.randomUUID(),
      exerciseId: exercise.id,
      exerciseSnapshot: { name: exercise.name, category: exercise.category, primaryMuscle: exercise.primaryMuscle },
      sets: [newSet(1)],
    };
    setWorkoutExercises(prev => [...prev, we]);
    setShowAddExercise(false);
    setExerciseSearch('');
  };

  const removeExercise = (exId: string) => {
    setWorkoutExercises(prev => prev.filter(e => e.id !== exId));
  };

  const addSet = (exId: string) => {
    setWorkoutExercises(prev => prev.map(e =>
      e.id === exId
        ? { ...e, sets: [...e.sets, newSet(e.sets.length + 1)] }
        : e
    ));
  };

  const removeSet = (exId: string, setId: string) => {
    setWorkoutExercises(prev => prev.map(e =>
      e.id === exId
        ? { ...e, sets: e.sets.filter(s => s.id !== setId).map((s, i) => ({ ...s, setNumber: i + 1 })) }
        : e
    ));
  };

  const updateSet = (exId: string, setId: string, patch: Partial<SetEntry>) => {
    setWorkoutExercises(prev => prev.map(e =>
      e.id === exId
        ? { ...e, sets: e.sets.map(s => s.id === setId ? { ...s, ...patch } : s) }
        : e
    ));
  };

  const toggleSet = (exId: string, setId: string) => {
    setWorkoutExercises(prev => prev.map(e =>
      e.id === exId
        ? { ...e, sets: e.sets.map(s => s.id === setId ? { ...s, completed: !s.completed } : s) }
        : e
    ));
  };

  const handleSave = () => {
    if (!name.trim()) { alert('Please give this workout a name.'); return; }
    const endTime = nowISO();
    const log: WorkoutLog = {
      id: existing?.id ?? crypto.randomUUID(),
      date: today(),
      startTime,
      endTime,
      name: name.trim(),
      exercises: workoutExercises,
      notes: notes.trim() || undefined,
      totalVolumeKg: 0,
    };
    log.totalVolumeKg = calculateTotalVolume(log);

    if (existing) {
      updateWorkout(log.id, log);
    } else {
      addWorkout(log);
    }
    navigate('/workouts');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Workout name (e.g. Push Day)"
            readOnly={isView}
            className="bg-transparent text-2xl font-bold text-white placeholder-gray-600 focus:outline-none w-full"
          />
        </div>
        {!isView && (
          <div className="flex items-center gap-2 text-green-400 shrink-0">
            <Timer className="w-4 h-4" />
            <span className="font-mono text-sm">{elapsed}</span>
          </div>
        )}
      </div>

      {workoutExercises.map(we => (
        <Card key={we.id}>
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="font-semibold text-white">{we.exerciseSnapshot.name}</h3>
              <Badge color={muscleColor(we.exerciseSnapshot.primaryMuscle)}>
                {we.exerciseSnapshot.primaryMuscle}
              </Badge>
            </div>
            {!isView && (
              <button onClick={() => removeExercise(we.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Set headers */}
          <div className="grid grid-cols-[32px_1fr_1fr_1fr_32px] gap-2 text-xs text-gray-500 mb-1 px-1">
            <span>Set</span>
            <span>Weight (kg)</span>
            <span>Reps</span>
            <span>RPE</span>
            <span></span>
          </div>

          {we.sets.map(set => (
            <div
              key={set.id}
              className={`grid grid-cols-[32px_1fr_1fr_1fr_32px] gap-2 items-center mb-1.5 rounded-lg px-1 py-1 transition-colors ${
                set.completed ? 'bg-green-500/5' : ''
              }`}
            >
              <button
                onClick={() => !isView && toggleSet(we.id, set.id)}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                  set.completed
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'border-gray-600 text-gray-500 hover:border-green-500'
                }`}
              >
                {set.completed ? <Check className="w-3.5 h-3.5" /> : set.setNumber}
              </button>
              <input
                type="number"
                min={0}
                step={0.5}
                value={set.weight ?? ''}
                readOnly={isView}
                onChange={e => updateSet(we.id, set.id, { weight: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="—"
                className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm text-center text-gray-100 focus:outline-none focus:border-green-500 w-full"
              />
              <input
                type="number"
                min={0}
                step={1}
                value={set.reps ?? ''}
                readOnly={isView}
                onChange={e => updateSet(we.id, set.id, { reps: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="—"
                className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm text-center text-gray-100 focus:outline-none focus:border-green-500 w-full"
              />
              <input
                type="number"
                min={1}
                max={10}
                step={0.5}
                value={set.rpe ?? ''}
                readOnly={isView}
                onChange={e => updateSet(we.id, set.id, { rpe: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="—"
                className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm text-center text-gray-100 focus:outline-none focus:border-green-500 w-full"
              />
              {!isView ? (
                <button onClick={() => removeSet(we.id, set.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : <span />}
            </div>
          ))}

          {!isView && (
            <button
              onClick={() => addSet(we.id)}
              className="mt-2 text-xs text-green-400 hover:text-green-300 flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Set
            </button>
          )}
        </Card>
      ))}

      {!isView && (
        <>
          <Button variant="secondary" className="w-full justify-center" onClick={() => setShowAddExercise(true)}>
            <Plus className="w-4 h-4" /> Add Exercise
          </Button>

          <div className="flex flex-col gap-2">
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Session notes (optional)..."
              rows={2}
              className="bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-green-500 resize-none"
            />
            <Button onClick={handleSave} size="lg" className="w-full justify-center">
              <Check className="w-4 h-4" /> Finish Workout
            </Button>
          </div>
        </>
      )}

      {isView && (
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => navigate('/workouts')} className="flex-1 justify-center">
            Back
          </Button>
          <Button variant="danger" onClick={() => { if (window.confirm('Delete this workout?')) { navigate('/workouts'); } }} className="justify-center">
            Delete
          </Button>
        </div>
      )}

      {/* Add Exercise Modal */}
      <Modal isOpen={showAddExercise} onClose={() => setShowAddExercise(false)} title="Add Exercise" maxWidth="max-w-md">
        <div className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              autoFocus
              value={exerciseSearch}
              onChange={e => setExerciseSearch(e.target.value)}
              placeholder="Search exercises..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
          </div>
          <div className="space-y-1 max-h-80 overflow-y-auto">
            {filteredExercises.map(ex => (
              <button
                key={ex.id}
                onClick={() => addExerciseToWorkout(ex)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-gray-800 transition-colors text-left"
              >
                <div>
                  <p className="text-sm font-medium text-gray-100">{ex.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{ex.primaryMuscle.replace(/_/g, ' ')}</p>
                </div>
                <Badge color={muscleColor(ex.primaryMuscle)}>{ex.primaryMuscle}</Badge>
              </button>
            ))}
            {filteredExercises.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-4">No exercises found</p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
