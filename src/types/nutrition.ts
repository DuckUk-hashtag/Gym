import { ID, DateString, ISOTimestamp } from './common';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'pre_workout' | 'post_workout';

export interface Macros {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
}

export interface FoodItem {
  id: ID;
  name: string;
  brand?: string;
  servingSize: number;
  servingLabel: string;
  macrosPerServing: Macros;
  isCustom: boolean;
}

export interface FoodEntry {
  id: ID;
  foodItemId: ID;
  foodSnapshot: Pick<FoodItem, 'name' | 'brand' | 'servingLabel' | 'macrosPerServing'>;
  servings: number;
  meal: MealType;
  loggedAt: ISOTimestamp;
}

export interface NutritionLog {
  id: ID;
  date: DateString;
  entries: FoodEntry[];
  waterMl?: number;
  notes?: string;
}

export interface NutritionTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}
