export type ID = string;
export type DateString = string; // "YYYY-MM-DD"
export type ISOTimestamp = string;

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core'
  | 'full_body'
  | 'cardio';

export type ExerciseCategory = 'strength' | 'cardio' | 'flexibility' | 'sport';
