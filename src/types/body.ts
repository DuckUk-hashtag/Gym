import { ID, DateString, ISOTimestamp } from './common';
import { NutritionTargets } from './nutrition';

export type MeasurementUnit = 'cm' | 'in';
export type WeightUnit = 'kg' | 'lb';

export interface Measurements {
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  neckCm?: number;
  leftBicepCm?: number;
  rightBicepCm?: number;
  leftThighCm?: number;
  rightThighCm?: number;
  bodyFatPercent?: number;
}

export interface BodyStats {
  id: ID;
  date: DateString;
  loggedAt: ISOTimestamp;
  weightKg?: number;
  measurements?: Measurements;
  notes?: string;
}

export interface UserProfile {
  name: string;
  heightCm?: number;
  birthDate?: DateString;
  preferredWeightUnit: WeightUnit;
  preferredMeasurementUnit: MeasurementUnit;
  nutritionTargets: NutritionTargets;
}
