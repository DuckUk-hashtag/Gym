import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { WeeklyVolumePoint } from '../../lib/statsUtils';

interface VolumeChartProps {
  data: WeeklyVolumePoint[];
}

export default function VolumeChart({ data }: VolumeChartProps) {
  if (data.length === 0) {
    return <div className="h-48 flex items-center justify-center text-gray-500 text-sm">No workout data yet</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 11 }} />
        <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
        <Tooltip
          contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
          labelStyle={{ color: '#d1d5db' }}
          itemStyle={{ color: '#4ade80' }}
          formatter={(v: number) => [`${v.toLocaleString()} kg`, 'Volume']}
        />
        <Bar dataKey="volume" fill="#22c55e" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
