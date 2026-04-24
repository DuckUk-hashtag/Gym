import { ReactNode } from 'react';
import Card from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export default function StatCard({ label, value, sub, icon, className = '' }: StatCardProps) {
  return (
    <Card className={`flex items-start gap-3 ${className}`}>
      {icon && (
        <div className="p-2 bg-gray-800 rounded-lg shrink-0 text-green-400">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-white mt-0.5 leading-none">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
      </div>
    </Card>
  );
}
