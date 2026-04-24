import { format, startOfWeek, endOfWeek, eachDayOfInterval, subDays, parseISO } from 'date-fns';
import { DateString } from '../types';

export const today = (): DateString => format(new Date(), 'yyyy-MM-dd');

export const formatDate = (date: DateString): string => {
  try {
    return format(parseISO(date), 'MMM d, yyyy');
  } catch {
    return date;
  }
};

export const formatDateShort = (date: DateString): string => {
  try {
    return format(parseISO(date), 'MMM d');
  } catch {
    return date;
  }
};

export const formatDateDay = (date: DateString): string => {
  try {
    return format(parseISO(date), 'EEE');
  } catch {
    return date;
  }
};

export const currentWeekRange = (): { from: DateString; to: DateString } => {
  const now = new Date();
  return {
    from: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
    to: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
  };
};

export const lastNDays = (n: number): DateString[] => {
  const end = new Date();
  const start = subDays(end, n - 1);
  return eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'));
};

export const formatDuration = (startISO: string, endISO?: string): string => {
  if (!endISO) return '—';
  const mins = Math.round((new Date(endISO).getTime() - new Date(startISO).getTime()) / 60000);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

export const nowISO = (): string => new Date().toISOString();
