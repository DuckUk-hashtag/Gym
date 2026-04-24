import { useLocalStorage } from './useLocalStorage';
import { Exercise } from '../types';
import { STORAGE_EXERCISES } from '../constants/storageKeys';
import { DEFAULT_EXERCISES } from '../constants/exerciseLibrary';
import { ID } from '../types';

export function useExercises() {
  const [exercises, setExercises] = useLocalStorage<Exercise[]>(
    STORAGE_EXERCISES,
    DEFAULT_EXERCISES
  );

  const addExercise = (exercise: Exercise) => {
    setExercises(prev => [...prev, exercise]);
  };

  const updateExercise = (id: ID, patch: Partial<Exercise>) => {
    setExercises(prev => prev.map(e => e.id === id ? { ...e, ...patch } : e));
  };

  const deleteExercise = (id: ID) => {
    setExercises(prev => prev.filter(e => e.id !== id));
  };

  const getById = (id: ID): Exercise | undefined => exercises.find(e => e.id === id);

  return { exercises, addExercise, updateExercise, deleteExercise, getById };
}
