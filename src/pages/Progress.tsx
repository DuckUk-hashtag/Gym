import { useState } from 'react';
import { TrendingUp, Search } from 'lucide-react';
import { useWorkouts } from '../hooks/useWorkouts';
import { useExercises } from '../hooks/useExercises';
import { getExerciseHistory, aggregateWeeklyVolume, ExerciseHistoryPoint } from '../lib/statsUtils';
import ExerciseProgressChart from '../components/charts/ExerciseProgressChart';
import VolumeChart from '../components/charts/VolumeChart';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';

type Metric = 'maxWeight' | 'estimated1RM' | 'totalVolume';

export default function Progress() {
  const { logs } = useWorkouts();
  const { exercises } = useExercises();
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('');
  const [metric, setMetric] = useState<Metric>('maxWeight');
  const [search, setSearch] = useState('');

  const weeklyVolume = aggregateWeeklyVolume(logs);

  const exercisesWithHistory = exercises.filter(ex =>
    logs.some(l => l.exercises.some(e => e.exerciseId === ex.id))
  );

  const filteredExercises = exercisesWithHistory.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  const history: ExerciseHistoryPoint[] = selectedExerciseId
    ? getExerciseHistory(logs, selectedExerciseId)
    : [];

  const selectedExercise = exercises.find(e => e.id === selectedExerciseId);

  const bestSet = history.length > 0
    ? history.reduce((best, point) => point.estimated1RM > best.estimated1RM ? point : best, history[0])
    : null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Progress</h1>

      {/* Volume Overview */}
      <Card>
        <h2 className="text-sm font-semibold text-gray-300 mb-3">Weekly Volume (last 12 weeks)</h2>
        <VolumeChart data={weeklyVolume} />
      </Card>

      {/* Exercise Progress */}
      <div>
        <h2 className="text-sm font-semibold text-gray-300 mb-3">Exercise Progress</h2>

        {exercisesWithHistory.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="w-10 h-10" />}
            title="No workout history yet"
            description="Log some workouts to see your progress charts."
          />
        ) : (
          <div className="space-y-4">
            {/* Exercise selector */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Filter exercises..."
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-green-500"
                />
              </div>
              <select
                value={selectedExerciseId}
                onChange={e => setSelectedExerciseId(e.target.value)}
                className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-green-500 sm:w-64"
              >
                <option value="">Select exercise…</option>
                {filteredExercises.map(ex => (
                  <option key={ex.id} value={ex.id}>{ex.name}</option>
                ))}
              </select>
            </div>

            {selectedExerciseId && (
              <>
                {/* Personal records */}
                {bestSet && (
                  <div className="grid grid-cols-3 gap-3">
                    <Card>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Best Weight</p>
                      <p className="text-xl font-bold text-white mt-1">{bestSet.maxWeight} kg</p>
                    </Card>
                    <Card>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Est. 1RM</p>
                      <p className="text-xl font-bold text-green-400 mt-1">{bestSet.estimated1RM} kg</p>
                    </Card>
                    <Card>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Best Volume</p>
                      <p className="text-xl font-bold text-white mt-1">{Math.max(...history.map(h => h.totalVolume))} kg</p>
                    </Card>
                  </div>
                )}

                <Card>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-300">
                      {selectedExercise?.name}
                    </h3>
                    <div className="flex gap-1">
                      {(['maxWeight', 'estimated1RM', 'totalVolume'] as Metric[]).map(m => (
                        <button
                          key={m}
                          onClick={() => setMetric(m)}
                          className={`text-xs px-2 py-1 rounded-md transition-colors ${
                            metric === m
                              ? 'bg-green-500/20 text-green-400'
                              : 'text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          {m === 'maxWeight' ? 'Weight' : m === 'estimated1RM' ? '1RM' : 'Volume'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <ExerciseProgressChart data={history} metric={metric} />
                </Card>

                {/* History table */}
                <Card>
                  <h3 className="text-sm font-semibold text-gray-300 mb-3">Session History</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-xs text-gray-500 border-b border-gray-800">
                          <th className="text-left pb-2">Date</th>
                          <th className="text-right pb-2">Max Weight</th>
                          <th className="text-right pb-2">Est. 1RM</th>
                          <th className="text-right pb-2">Volume</th>
                          <th className="text-right pb-2">Reps</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...history].reverse().map((point, i) => (
                          <tr key={i} className="border-b border-gray-800/50 text-gray-300">
                            <td className="py-2">{point.date}</td>
                            <td className="py-2 text-right">{point.maxWeight} kg</td>
                            <td className="py-2 text-right text-green-400">{point.estimated1RM} kg</td>
                            <td className="py-2 text-right">{point.totalVolume} kg</td>
                            <td className="py-2 text-right">{point.totalReps}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
