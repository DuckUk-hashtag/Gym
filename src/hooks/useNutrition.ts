import { useLocalStorage } from './useLocalStorage';
import { NutritionLog, FoodItem } from '../types';
import { STORAGE_NUTRITION_LOGS, STORAGE_FOOD_ITEMS } from '../constants/storageKeys';
import { DEFAULT_FOOD_ITEMS } from '../constants/exerciseLibrary';
import { DateString, ID } from '../types';

export function useNutrition() {
  const [logs, setLogs] = useLocalStorage<NutritionLog[]>(STORAGE_NUTRITION_LOGS, []);
  const [foodItems, setFoodItems] = useLocalStorage<FoodItem[]>(STORAGE_FOOD_ITEMS, DEFAULT_FOOD_ITEMS as FoodItem[]);

  const getLogForDate = (date: DateString): NutritionLog | undefined => {
    return logs.find(l => l.date === date);
  };

  const upsertLog = (log: NutritionLog) => {
    setLogs(prev => {
      const idx = prev.findIndex(l => l.id === log.id);
      if (idx >= 0) return prev.map((l, i) => i === idx ? log : l);
      return [log, ...prev];
    });
  };

  const deleteLog = (id: ID) => {
    setLogs(prev => prev.filter(l => l.id !== id));
  };

  const addFoodItem = (item: FoodItem) => {
    setFoodItems(prev => [...prev, item]);
  };

  const deleteFoodItem = (id: ID) => {
    setFoodItems(prev => prev.filter(f => f.id !== id));
  };

  return { logs, foodItems, getLogForDate, upsertLog, deleteLog, addFoodItem, deleteFoodItem };
}
