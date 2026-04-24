import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Macros } from '../../types';

interface MacroPieChartProps {
  macros: Macros;
}

const COLORS = ['#3b82f6', '#f59e0b', '#ef4444'];

export default function MacroPieChart({ macros }: MacroPieChartProps) {
  const data = [
    { name: 'Protein', value: Math.round(macros.proteinG * 4), grams: macros.proteinG },
    { name: 'Carbs', value: Math.round(macros.carbsG * 4), grams: macros.carbsG },
    { name: 'Fat', value: Math.round(macros.fatG * 9), grams: macros.fatG },
  ].filter(d => d.value > 0);

  if (data.length === 0) {
    return <div className="h-40 flex items-center justify-center text-gray-500 text-sm">No food logged</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={180}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={2}>
          {data.map((_, idx) => (
            <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
          formatter={(v: number, name: string, props) => [
            `${(props.payload as unknown as { grams: number }).grams.toFixed(0)}g (${v} kcal)`,
            name,
          ]}
        />
        <Legend
          wrapperStyle={{ fontSize: 11 }}
          formatter={(value, entry) => (
            <span style={{ color: '#9ca3af' }}>
              {value}: {((entry.payload as unknown as { grams: number }).grams).toFixed(0)}g
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
