import { ID, DateString, ISOTimestamp, MuscleGroup, ExerciseCategory } from './common';

export interface Exercise {
  id: ID;
  name: string;
  category: ExerciseCategory;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  isCustom: boolean;
  notes?: string;
}

export interface SetEntry {
  id: ID;
  setNumber: number;
  reps?: number;
  weight?: number;
  duration?: number;
  rpe?: number;
  isWarmup: boolean;
  completed: boolean;
}

export interface WorkoutExercise {
  id: ID;
  exerciseId: ID;
  exerciseSnapshot: Pick<Exercise, 'name' | 'category' | 'primaryMuscle'>;
  sets: SetEntry[];
  notes?: string;
}

export interface WorkoutLog {
  id: ID;
  date: DateString;
  startTime: ISOTimestamp;
  endTime?: ISOTimestamp;
  name: string;
  exercises: WorkoutExercise[];
  notes?: string;
  totalVolumeKg: number;
}

export interface WorkoutTemplate {
  id: ID;
  name: string;
  description?: string;
  exercises: Array<{
    exerciseId: ID;
    exerciseSnapshot: Pick<Exercise, 'name' | 'category' | 'primaryMuscle'>;
    defaultSets: number;
    defaultReps: number;
    defaultWeight?: number;
  }>;
  createdAt: ISOTimestamp;
}
