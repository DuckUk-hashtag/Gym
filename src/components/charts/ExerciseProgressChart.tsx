import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ExerciseHistoryPoint } from '../../lib/statsUtils';

interface ExerciseProgressChartProps {
  data: ExerciseHistoryPoint[];
  metric: 'maxWeight' | 'estimated1RM' | 'totalVolume';
}

const metricConfig = {
  maxWeight: { label: 'Max Weight (kg)', color: '#22c55e' },
  estimated1RM: { label: 'Est. 1RM (kg)', color: '#3b82f6' },
  totalVolume: { label: 'Volume (kg)', color: '#a855f7' },
};

export default function ExerciseProgressChart({ data, metric }: ExerciseProgressChartProps) {
  if (data.length === 0) {
    return <div className="h-48 flex items-center justify-center text-gray-500 text-sm">No data for this exercise yet</div>;
  }

  const cfg = metricConfig[metric];

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
        <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
        <Tooltip
          contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
          labelStyle={{ color: '#d1d5db' }}
          itemStyle={{ color: cfg.color }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line
          type="monotone"
          dataKey={metric}
          name={cfg.label}
          stroke={cfg.color}
          strokeWidth={2}
          dot={{ fill: cfg.color, r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
