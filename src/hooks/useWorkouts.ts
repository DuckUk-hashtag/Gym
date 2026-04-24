import { useLocalStorage } from './useLocalStorage';
import { WorkoutLog } from '../types';
import { STORAGE_WORKOUT_LOGS } from '../constants/storageKeys';
import { DateString, ID } from '../types';

export function useWorkouts() {
  const [logs, setLogs] = useLocalStorage<WorkoutLog[]>(STORAGE_WORKOUT_LOGS, []);

  const addWorkout = (log: WorkoutLog) => {
    setLogs(prev => [log, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
  };

  const updateWorkout = (id: ID, patch: Partial<WorkoutLog>) => {
    setLogs(prev => prev.map(l => l.id === id ? { ...l, ...patch } : l));
  };

  const deleteWorkout = (id: ID) => {
    setLogs(prev => prev.filter(l => l.id !== id));
  };

  const getWorkoutById = (id: ID): WorkoutLog | undefined => {
    return logs.find(l => l.id === id);
  };

  const getWorkoutsByDateRange = (from: DateString, to: DateString): WorkoutLog[] => {
    return logs.filter(l => l.date >= from && l.date <= to);
  };

  return { logs, addWorkout, updateWorkout, deleteWorkout, getWorkoutById, getWorkoutsByDateRange };
}
