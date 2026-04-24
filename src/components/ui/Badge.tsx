interface BadgeProps {
  children: string;
  color?: 'green' | 'blue' | 'purple' | 'orange' | 'gray' | 'red';
}

const colors = {
  green: 'bg-green-500/10 text-green-400 border-green-500/20',
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  orange: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  gray: 'bg-gray-700 text-gray-300 border-gray-600',
  red: 'bg-red-500/10 text-red-400 border-red-500/20',
};

const muscleColors: Record<string, BadgeProps['color']> = {
  chest: 'orange',
  back: 'blue',
  shoulders: 'purple',
  biceps: 'green',
  triceps: 'green',
  forearms: 'gray',
  quads: 'blue',
  hamstrings: 'blue',
  glutes: 'purple',
  calves: 'gray',
  core: 'orange',
  full_body: 'red',
  cardio: 'red',
};

export const muscleColor = (muscle: string): BadgeProps['color'] =>
  muscleColors[muscle] ?? 'gray';

export default function Badge({ children, color = 'gray' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border capitalize ${colors[color]}`}>
      {children.replace(/_/g, ' ')}
    </span>
  );
}
