import { WorkoutLog, NutritionLog, BodyStats, Macros, ID } from '../types';
import { lastNDays, formatDateShort } from './dateUtils';

export const estimate1RM = (weight: number, reps: number): number => {
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
};

export const calculateTotalVolume = (log: WorkoutLog): number => {
  return log.exercises.reduce((total, ex) => {
    return total + ex.sets
      .filter(s => s.completed && !s.isWarmup && s.reps && s.weight)
      .reduce((sum, s) => sum + (s.reps! * s.weight!), 0);
  }, 0);
};

export interface ExerciseHistoryPoint {
  date: string;
  maxWeight: number;
  totalVolume: number;
  estimated1RM: number;
  totalReps: number;
}

export const getExerciseHistory = (logs: WorkoutLog[], exerciseId: ID): ExerciseHistoryPoint[] => {
  const points: ExerciseHistoryPoint[] = [];

  for (const log of [...logs].sort((a, b) => a.date.localeCompare(b.date))) {
    const ex = log.exercises.find(e => e.exerciseId === exerciseId);
    if (!ex) continue;

    const workingSets = ex.sets.filter(s => s.completed && !s.isWarmup && s.reps && s.weight);
    if (workingSets.length === 0) continue;

    const maxWeight = Math.max(...workingSets.map(s => s.weight!));
    const bestSet = workingSets.find(s => s.weight === maxWeight)!;
    const totalVolume = workingSets.reduce((sum, s) => sum + s.reps! * s.weight!, 0);
    const totalReps = workingSets.reduce((sum, s) => sum + s.reps!, 0);

    points.push({
      date: formatDateShort(log.date),
      maxWeight,
      totalVolume,
      estimated1RM: estimate1RM(bestSet.weight!, bestSet.reps!),
      totalReps,
    });
  }

  return points;
};

export interface WeeklyVolumePoint {
  week: string;
  volume: number;
  sessions: number;
}

export const aggregateWeeklyVolume = (logs: WorkoutLog[]): WeeklyVolumePoint[] => {
  const map = new Map<string, { volume: number; sessions: number }>();

  for (const log of logs) {
    const d = new Date(log.date + 'T12:00:00');
    const dayOfWeek = d.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(d);
    monday.setDate(d.getDate() + mondayOffset);
    const weekKey = monday.toISOString().slice(0, 10);

    const existing = map.get(weekKey) ?? { volume: 0, sessions: 0 };
    map.set(weekKey, {
      volume: existing.volume + log.totalVolumeKg,
      sessions: existing.sessions + 1,
    });
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([week, data]) => ({
      week: formatDateShort(week),
      ...data,
    }));
};

export const calculateDayMacros = (log: NutritionLog): Macros => {
  return log.entries.reduce(
    (totals, entry) => {
      const m = entry.foodSnapshot.macrosPerServing;
      const s = entry.servings;
      return {
        calories: totals.calories + m.calories * s,
        proteinG: totals.proteinG + m.proteinG * s,
        carbsG: totals.carbsG + m.carbsG * s,
        fatG: totals.fatG + m.fatG * s,
        fiberG: (totals.fiberG ?? 0) + (m.fiberG ?? 0) * s,
      };
    },
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 }
  );
};

export interface CaloriePoint {
  date: string;
  calories: number;
  target: number;
}

export const getCalorieHistory = (
  logs: NutritionLog[],
  days: number,
  target: number
): CaloriePoint[] => {
  const dayList = lastNDays(days);
  const logMap = new Map(logs.map(l => [l.date, l]));

  return dayList.map(date => {
    const log = logMap.get(date);
    const calories = log ? calculateDayMacros(log).calories : 0;
    return { date: formatDateShort(date), calories: Math.round(calories), target };
  });
};

export interface BodyWeightPoint {
  date: string;
  weight: number;
}

export const getWeightTrend = (stats: BodyStats[], days: number): BodyWeightPoint[] => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  return stats
    .filter(s => s.weightKg !== undefined && s.date >= cutoffStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(s => ({ date: formatDateShort(s.date), weight: s.weightKg! }));
};

export const calculateBMI = (weightKg: number, heightCm: number): number => {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
};

export const bmiCategory = (bmi: number): string => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};
