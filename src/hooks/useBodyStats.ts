import { useLocalStorage } from './useLocalStorage';
import { BodyStats, UserProfile } from '../types';
import { STORAGE_BODY_STATS, STORAGE_USER_PROFILE } from '../constants/storageKeys';
import { ID } from '../types';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  preferredWeightUnit: 'kg',
  preferredMeasurementUnit: 'cm',
  nutritionTargets: {
    calories: 2000,
    proteinG: 150,
    carbsG: 200,
    fatG: 65,
  },
};

export function useBodyStats() {
  const [stats, setStats] = useLocalStorage<BodyStats[]>(STORAGE_BODY_STATS, []);
  const [profile, setProfile] = useLocalStorage<UserProfile>(STORAGE_USER_PROFILE, DEFAULT_PROFILE);

  const addStat = (stat: BodyStats) => {
    setStats(prev => [stat, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
  };

  const updateStat = (id: ID, patch: Partial<BodyStats>) => {
    setStats(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s));
  };

  const deleteStat = (id: ID) => {
    setStats(prev => prev.filter(s => s.id !== id));
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...patch }));
  };

  const latestWeight = stats.find(s => s.weightKg !== undefined)?.weightKg;

  return { stats, profile, addStat, updateStat, deleteStat, updateProfile, latestWeight };
}
