import { useNavigate } from 'react-router-dom';
import { Plus, Dumbbell, Trash2, ChevronRight } from 'lucide-react';
import { useWorkouts } from '../hooks/useWorkouts';
import { formatDate, formatDuration } from '../lib/dateUtils';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';

export default function WorkoutLog() {
  const navigate = useNavigate();
  const { logs, deleteWorkout } = useWorkouts();

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Delete this workout?')) deleteWorkout(id);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Workouts</h1>
        <Button onClick={() => navigate('/workouts/new')}>
          <Plus className="w-4 h-4" /> Log Workout
        </Button>
      </div>

      {logs.length === 0 ? (
        <EmptyState
          icon={<Dumbbell className="w-12 h-12" />}
          title="No workouts logged yet"
          description="Start tracking your sessions to see progress over time."
          action={
            <Button onClick={() => navigate('/workouts/new')}>
              <Plus className="w-4 h-4" /> Log Your First Workout
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {logs.map(log => (
            <Card
              key={log.id}
              className="cursor-pointer hover:border-gray-600 transition-colors group"
              onClick={() => navigate(`/workouts/${log.id}`)}
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gray-800 rounded-lg shrink-0">
                  <Dumbbell className="w-4 h-4 text-green-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm truncate">{log.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatDate(log.date)} · {log.exercises.length} exercise{log.exercises.length !== 1 ? 's' : ''} · {formatDuration(log.startTime, log.endTime)}
                  </p>
                  <div className="flex gap-3 mt-1">
                    {log.exercises.slice(0, 3).map(ex => (
                      <span key={ex.id} className="text-xs text-gray-500">{ex.exerciseSnapshot.name}</span>
                    ))}
                    {log.exercises.length > 3 && (
                      <span className="text-xs text-gray-600">+{log.exercises.length - 3} more</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-400">{log.totalVolumeKg > 0 ? `${log.totalVolumeKg.toLocaleString()} kg` : '—'}</p>
                    <p className="text-xs text-gray-500">volume</p>
                  </div>
                  <button
                    onClick={(e) => handleDelete(log.id, e)}
                    className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
