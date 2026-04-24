import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2, ChevronLeft, ChevronRight, Search, Droplets } from 'lucide-react';
import { useNutrition } from '../hooks/useNutrition';
import { useBodyStats } from '../hooks/useBodyStats';
import { NutritionLog, FoodEntry, FoodItem, MealType, Macros } from '../types';
import { today, formatDate } from '../lib/dateUtils';
import { calculateDayMacros } from '../lib/statsUtils';
import MacroPieChart from '../components/charts/MacroPieChart';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout'];
const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
  pre_workout: 'Pre-Workout',
  post_workout: 'Post-Workout',
};

function entryMacros(entry: FoodEntry): Macros {
  const m = entry.foodSnapshot.macrosPerServing;
  const s = entry.servings;
  return {
    calories: m.calories * s,
    proteinG: m.proteinG * s,
    carbsG: m.carbsG * s,
    fatG: m.fatG * s,
  };
}

function prevDate(date: string): string {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function nextDate(date: string): string {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function Nutrition() {
  const { date: routeDate } = useParams<{ date?: string }>();
  const navigate = useNavigate();
  const { logs, foodItems, getLogForDate, upsertLog, addFoodItem } = useNutrition();
  const { profile } = useBodyStats();

  const currentDate = routeDate ?? today();
  const currentLog = getLogForDate(currentDate);
  const macros = currentLog ? calculateDayMacros(currentLog) : { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  const targets = profile.nutritionTargets;

  const [showAddFood, setShowAddFood] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const [foodSearch, setFoodSearch] = useState('');
  const [showCreateFood, setShowCreateFood] = useState(false);
  const [servings, setServings] = useState<Record<string, number>>({});

  const [newFood, setNewFood] = useState({
    name: '', brand: '', servingLabel: '100g',
    calories: '', proteinG: '', carbsG: '', fatG: '',
  });

  const filteredFoods = foodItems.filter(f =>
    f.name.toLowerCase().includes(foodSearch.toLowerCase()) ||
    (f.brand ?? '').toLowerCase().includes(foodSearch.toLowerCase())
  );

  const getOrCreateLog = (): NutritionLog => {
    if (currentLog) return currentLog;
    return {
      id: crypto.randomUUID(),
      date: currentDate,
      entries: [],
    };
  };

  const addEntry = (food: FoodItem, meal: MealType, numServings: number) => {
    const log = getOrCreateLog();
    const entry: FoodEntry = {
      id: crypto.randomUUID(),
      foodItemId: food.id,
      foodSnapshot: {
        name: food.name,
        brand: food.brand,
        servingLabel: food.servingLabel,
        macrosPerServing: food.macrosPerServing,
      },
      servings: numServings,
      meal,
      loggedAt: new Date().toISOString(),
    };
    upsertLog({ ...log, entries: [...log.entries, entry] });
    setShowAddFood(false);
    setFoodSearch('');
    setServings({});
  };

  const removeEntry = (entryId: string) => {
    if (!currentLog) return;
    upsertLog({ ...currentLog, entries: currentLog.entries.filter(e => e.id !== entryId) });
  };

  const updateWater = (ml: number) => {
    const log = getOrCreateLog();
    upsertLog({ ...log, waterMl: Math.max(0, (log.waterMl ?? 0) + ml) });
  };

  const handleCreateFood = () => {
    const food: FoodItem = {
      id: crypto.randomUUID(),
      name: newFood.name.trim(),
      brand: newFood.brand.trim() || undefined,
      servingSize: 100,
      servingLabel: newFood.servingLabel.trim(),
      macrosPerServing: {
        calories: Number(newFood.calories),
        proteinG: Number(newFood.proteinG),
        carbsG: Number(newFood.carbsG),
        fatG: Number(newFood.fatG),
      },
      isCustom: true,
    };
    addFoodItem(food);
    setShowCreateFood(false);
    setNewFood({ name: '', brand: '', servingLabel: '100g', calories: '', proteinG: '', carbsG: '', fatG: '' });
  };

  const entriesByMeal = MEAL_ORDER.reduce((acc, meal) => {
    acc[meal] = currentLog?.entries.filter(e => e.meal === meal) ?? [];
    return acc;
  }, {} as Record<MealType, FoodEntry[]>);

  const isToday = currentDate === today();
  const isFuture = currentDate > today();

  return (
    <div className="space-y-4">
      {/* Date navigation */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Nutrition</h1>
        <div className="flex items-center gap-1">
          <button
            onClick={() => navigate(`/nutrition/${prevDate(currentDate)}`)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate('/nutrition')}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              isToday ? 'text-green-400' : 'text-gray-300 hover:text-white'
            }`}
          >
            {isToday ? 'Today' : formatDate(currentDate)}
          </button>
          <button
            onClick={() => navigate(`/nutrition/${nextDate(currentDate)}`)}
            disabled={isToday}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-30"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Summary */}
      <Card>
        <div className="flex gap-4 flex-col sm:flex-row">
          <div className="flex-1">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Calories', value: Math.round(macros.calories), target: targets.calories, color: 'text-green-400', unit: 'kcal' },
                { label: 'Protein', value: Math.round(macros.proteinG), target: targets.proteinG, color: 'text-blue-400', unit: 'g' },
                { label: 'Carbs', value: Math.round(macros.carbsG), target: targets.carbsG, color: 'text-yellow-400', unit: 'g' },
                { label: 'Fat', value: Math.round(macros.fatG), target: targets.fatG, color: 'text-red-400', unit: 'g' },
              ].map(m => (
                <div key={m.label}>
                  <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
                  <p className="text-xs text-gray-500">/ {m.target}{m.unit}</p>
                  <p className="text-xs text-gray-400">{m.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 mt-4">
              {[
                { label: 'Protein', value: macros.proteinG, target: targets.proteinG, color: 'bg-blue-500' },
                { label: 'Carbs', value: macros.carbsG, target: targets.carbsG, color: 'bg-yellow-500' },
                { label: 'Fat', value: macros.fatG, target: targets.fatG, color: 'bg-red-500' },
              ].map(m => {
                const pct = Math.min((m.value / m.target) * 100, 100);
                return (
                  <div key={m.label} className="flex items-center gap-2 text-xs">
                    <span className="text-gray-400 w-12 shrink-0">{m.label}</span>
                    <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                      <div className={`${m.color} rounded-full h-1.5 transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-gray-500 w-20 text-right">{Math.round(m.value)}g / {m.target}g</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="w-full sm:w-48 shrink-0">
            <MacroPieChart macros={macros} />
          </div>
        </div>

        {/* Water tracking */}
        <div className="border-t border-gray-800 mt-4 pt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-gray-300">Water</span>
            <span className="text-sm font-bold text-blue-400">{((currentLog?.waterMl ?? 0) / 1000).toFixed(1)}L</span>
          </div>
          <div className="flex gap-1.5">
            {[250, 500].map(ml => (
              <button
                key={ml}
                onClick={() => updateWater(ml)}
                disabled={isFuture}
                className="text-xs px-2.5 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-lg transition-colors disabled:opacity-30"
              >
                +{ml}ml
              </button>
            ))}
            <button
              onClick={() => updateWater(-250)}
              disabled={isFuture || !currentLog?.waterMl}
              className="text-xs px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-lg transition-colors disabled:opacity-30"
            >
              -250ml
            </button>
          </div>
        </div>
      </Card>

      {/* Log food button */}
      {!isFuture && (
        <Button onClick={() => setShowAddFood(true)} className="w-full justify-center">
          <Plus className="w-4 h-4" /> Log Food
        </Button>
      )}

      {/* Meal sections */}
      {MEAL_ORDER.map(meal => {
        const entries = entriesByMeal[meal];
        if (entries.length === 0) return null;
        const mealMacros = entries.reduce((acc, e) => {
          const m = entryMacros(e);
          return { calories: acc.calories + m.calories, proteinG: acc.proteinG + m.proteinG, carbsG: acc.carbsG + m.carbsG, fatG: acc.fatG + m.fatG };
        }, { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 });

        return (
          <Card key={meal}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-200">{MEAL_LABELS[meal]}</h3>
              <span className="text-xs text-gray-500">{Math.round(mealMacros.calories)} kcal</span>
            </div>
            <div className="space-y-2">
              {entries.map(entry => {
                const em = entryMacros(entry);
                return (
                  <div key={entry.id} className="flex items-center justify-between group">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-200 truncate">
                        {entry.foodSnapshot.name}
                        {entry.foodSnapshot.brand && <span className="text-gray-500"> · {entry.foodSnapshot.brand}</span>}
                      </p>
                      <p className="text-xs text-gray-500">
                        {entry.servings} × {entry.foodSnapshot.servingLabel} · {Math.round(em.proteinG)}p {Math.round(em.carbsG)}c {Math.round(em.fatG)}f
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm text-gray-300">{Math.round(em.calories)} kcal</span>
                      <button
                        onClick={() => removeEntry(entry.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}

      {/* Add Food Modal */}
      <Modal isOpen={showAddFood} onClose={() => { setShowAddFood(false); setFoodSearch(''); }} title="Log Food" maxWidth="max-w-md">
        <div className="p-4 space-y-3">
          {/* Meal selector */}
          <div className="flex gap-1 flex-wrap">
            {MEAL_ORDER.map(m => (
              <button
                key={m}
                onClick={() => setSelectedMeal(m)}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  selectedMeal === m
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'text-gray-400 hover:text-gray-200 border border-gray-700'
                }`}
              >
                {MEAL_LABELS[m]}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              autoFocus
              value={foodSearch}
              onChange={e => setFoodSearch(e.target.value)}
              placeholder="Search foods..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="space-y-1 max-h-72 overflow-y-auto">
            {filteredFoods.map(food => {
              const qty = servings[food.id] ?? 1;
              const m = food.macrosPerServing;
              return (
                <div key={food.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-800 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-100 truncate">{food.name}</p>
                    <p className="text-xs text-gray-500">
                      {food.servingLabel} · {m.calories}kcal {m.proteinG}p {m.carbsG}c {m.fatG}f
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setServings(p => ({ ...p, [food.id]: Math.max(0.5, (p[food.id] ?? 1) - 0.5) }))}
                      className="w-6 h-6 bg-gray-700 rounded text-gray-300 hover:bg-gray-600 flex items-center justify-center text-sm"
                    >
                      -
                    </button>
                    <span className="text-sm text-gray-200 w-8 text-center">{qty}</span>
                    <button
                      onClick={() => setServings(p => ({ ...p, [food.id]: (p[food.id] ?? 1) + 0.5 }))}
                      className="w-6 h-6 bg-gray-700 rounded text-gray-300 hover:bg-gray-600 flex items-center justify-center text-sm"
                    >
                      +
                    </button>
                    <button
                      onClick={() => addEntry(food, selectedMeal, qty)}
                      className="ml-1 px-2.5 py-1 bg-green-500 hover:bg-green-400 text-white text-xs rounded-lg font-medium transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
              );
            })}
            {filteredFoods.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-4">No foods found</p>
            )}
          </div>

          <button
            onClick={() => setShowCreateFood(true)}
            className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Create custom food
          </button>
        </div>
      </Modal>

      {/* Create Food Modal */}
      <Modal isOpen={showCreateFood} onClose={() => setShowCreateFood(false)} title="Create Custom Food" maxWidth="max-w-sm">
        <div className="p-4 space-y-3">
          <Input label="Food Name" value={newFood.name} onChange={e => setNewFood(p => ({ ...p, name: e.target.value }))} placeholder="Chicken breast" autoFocus />
          <Input label="Brand (optional)" value={newFood.brand} onChange={e => setNewFood(p => ({ ...p, brand: e.target.value }))} placeholder="Brand name" />
          <Input label="Serving label" value={newFood.servingLabel} onChange={e => setNewFood(p => ({ ...p, servingLabel: e.target.value }))} placeholder="100g / 1 cup / etc." />
          <div className="grid grid-cols-2 gap-2">
            <Input label="Calories" type="number" value={newFood.calories} onChange={e => setNewFood(p => ({ ...p, calories: e.target.value }))} placeholder="0" />
            <Input label="Protein (g)" type="number" value={newFood.proteinG} onChange={e => setNewFood(p => ({ ...p, proteinG: e.target.value }))} placeholder="0" />
            <Input label="Carbs (g)" type="number" value={newFood.carbsG} onChange={e => setNewFood(p => ({ ...p, carbsG: e.target.value }))} placeholder="0" />
            <Input label="Fat (g)" type="number" value={newFood.fatG} onChange={e => setNewFood(p => ({ ...p, fatG: e.target.value }))} placeholder="0" />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowCreateFood(false)}>Cancel</Button>
            <Button onClick={handleCreateFood} disabled={!newFood.name.trim()}>Save Food</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
