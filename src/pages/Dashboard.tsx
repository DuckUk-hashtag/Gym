import { useNavigate } from 'react-router-dom';
import { Dumbbell, Utensils, Activity, TrendingUp, Plus } from 'lucide-react';
import { useWorkouts } from '../hooks/useWorkouts';
import { useNutrition } from '../hooks/useNutrition';
import { useBodyStats } from '../hooks/useBodyStats';
import { aggregateWeeklyVolume, calculateDayMacros, getCalorieHistory, getWeightTrend } from '../lib/statsUtils';
import { today, formatDate, formatDuration, currentWeekRange } from '../lib/dateUtils';
import VolumeChart from '../components/charts/VolumeChart';
import CalorieBarChart from '../components/charts/CalorieBarChart';
import BodyWeightChart from '../components/charts/BodyWeightChart';
import StatCard from '../components/ui/StatCard';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export default function Dashboard() {
  const navigate = useNavigate();
  const { logs: workoutLogs } = useWorkouts();
  const { logs: nutritionLogs } = useNutrition();
  const { stats, profile, latestWeight } = useBodyStats();

  const todayStr = today();
  const todayLog = nutritionLogs.find(l => l.date === todayStr);
  const todayMacros = todayLog ? calculateDayMacros(todayLog) : null;

  const weekRange = currentWeekRange();
  const weekWorkouts = workoutLogs.filter(l => l.date >= weekRange.from && l.date <= weekRange.to);
  const weekVolume = weekWorkouts.reduce((s, l) => s + l.totalVolumeKg, 0);

  const weeklyVolumeData = aggregateWeeklyVolume(workoutLogs);
  const calorieData = getCalorieHistory(nutritionLogs, 7, profile.nutritionTargets.calories);
  const weightData = getWeightTrend(stats, 30);

  const recentWorkouts = workoutLogs.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {profile.name ? `Hey, ${profile.name}` : 'Dashboard'}
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">{formatDate(todayStr)}</p>
        </div>
        <Button onClick={() => navigate('/workouts/new')}>
          <Plus className="w-4 h-4" />
          Log Workout
        </Button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="This Week"
          value={weekWorkouts.length}
          sub="workouts"
          icon={<Dumbbell className="w-4 h-4" />}
        />
        <StatCard
          label="Weekly Volume"
          value={weekVolume > 0 ? `${(weekVolume / 1000).toFixed(1)}t` : '0'}
          sub="total lifted"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <StatCard
          label="Today's Calories"
          value={todayMacros ? Math.round(todayMacros.calories) : '—'}
          sub={`/ ${profile.nutritionTargets.calories} goal`}
          icon={<Utensils className="w-4 h-4" />}
        />
        <StatCard
          label="Current Weight"
          value={latestWeight ? `${profile.preferredWeightUnit === 'lb' ? (latestWeight * 2.20462).toFixed(1) : latestWeight} ${profile.preferredWeightUnit}` : '—'}
          sub="last recorded"
          icon={<Activity className="w-4 h-4" />}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Volume chart */}
        <Card>
          <h2 className="text-sm font-semibold text-gray-300 mb-3">Weekly Volume (kg)</h2>
          <VolumeChart data={weeklyVolumeData} />
        </Card>

        {/* Calories chart */}
        <Card>
          <h2 className="text-sm font-semibold text-gray-300 mb-3">Calories — Last 7 Days</h2>
          <CalorieBarChart data={calorieData} />
        </Card>
      </div>

      {/* Weight trend */}
      <Card>
        <h2 className="text-sm font-semibold text-gray-300 mb-3">Body Weight — Last 30 Days</h2>
        <BodyWeightChart data={weightData} unit={profile.preferredWeightUnit} />
      </Card>

      {/* Recent workouts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-300">Recent Workouts</h2>
          <button onClick={() => navigate('/workouts')} className="text-xs text-green-400 hover:text-green-300">
            View all
          </button>
        </div>
        {recentWorkouts.length === 0 ? (
          <Card className="text-center py-8">
            <Dumbbell className="w-8 h-8 text-gray-600 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">No workouts yet. Start your first session!</p>
            <Button onClick={() => navigate('/workouts/new')} className="mt-3" size="sm">
              <Plus className="w-4 h-4" /> Log Workout
            </Button>
          </Card>
        ) : (
          <div className="space-y-2">
            {recentWorkouts.map(log => (
              <Card
                key={log.id}
                className="cursor-pointer hover:border-gray-600 transition-colors"
                onClick={() => navigate(`/workouts/${log.id}`)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white text-sm">{log.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatDate(log.date)} · {log.exercises.length} exercises · {formatDuration(log.startTime, log.endTime)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-400">{log.totalVolumeKg.toLocaleString()} kg</p>
                    <p className="text-xs text-gray-500">volume</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Today's macros quick view */}
      {todayMacros && (
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-300">Today's Nutrition</h2>
            <button onClick={() => navigate('/nutrition')} className="text-xs text-green-400 hover:text-green-300">
              Log food
            </button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Calories', value: Math.round(todayMacros.calories), unit: 'kcal', color: 'text-green-400' },
              { label: 'Protein', value: Math.round(todayMacros.proteinG), unit: 'g', color: 'text-blue-400' },
              { label: 'Carbs', value: Math.round(todayMacros.carbsG), unit: 'g', color: 'text-yellow-400' },
              { label: 'Fat', value: Math.round(todayMacros.fatG), unit: 'g', color: 'text-red-400' },
            ].map(m => (
              <div key={m.label} className="text-center">
                <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
                <p className="text-xs text-gray-500">{m.unit}</p>
                <p className="text-xs text-gray-400">{m.label}</p>
              </div>
            ))}
          </div>

          {/* Macro progress bars */}
          <div className="space-y-2 mt-4">
            {[
              { label: 'Protein', value: todayMacros.proteinG, target: profile.nutritionTargets.proteinG, color: 'bg-blue-500' },
              { label: 'Carbs', value: todayMacros.carbsG, target: profile.nutritionTargets.carbsG, color: 'bg-yellow-500' },
              { label: 'Fat', value: todayMacros.fatG, target: profile.nutritionTargets.fatG, color: 'bg-red-500' },
            ].map(m => {
              const pct = Math.min((m.value / m.target) * 100, 100);
              return (
                <div key={m.label} className="flex items-center gap-2 text-xs">
                  <span className="text-gray-400 w-12 shrink-0">{m.label}</span>
                  <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                    <div className={`${m.color} rounded-full h-1.5 transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-gray-500 w-16 text-right">{Math.round(m.value)}g / {m.target}g</span>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
