import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { BodyWeightPoint } from '../../lib/statsUtils';

interface BodyWeightChartProps {
  data: BodyWeightPoint[];
  unit?: 'kg' | 'lb';
}

export default function BodyWeightChart({ data, unit = 'kg' }: BodyWeightChartProps) {
  if (data.length === 0) {
    return <div className="h-48 flex items-center justify-center text-gray-500 text-sm">No weight data yet</div>;
  }

  const displayData = unit === 'lb'
    ? data.map(d => ({ ...d, weight: Math.round(d.weight * 2.20462 * 10) / 10 }))
    : data;

  const avg = displayData.reduce((s, d) => s + d.weight, 0) / displayData.length;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={displayData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
        <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} domain={['auto', 'auto']} />
        <Tooltip
          contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
          labelStyle={{ color: '#d1d5db' }}
          itemStyle={{ color: '#3b82f6' }}
          formatter={(v: number) => [`${v} ${unit}`, 'Weight']}
        />
        <ReferenceLine y={avg} stroke="#374151" strokeDasharray="4 4" />
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: '#3b82f6', r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
