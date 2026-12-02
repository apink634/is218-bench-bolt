import { timeZone } from './config';
import type { RequestStatus, Role } from './domain/types';

const wordPattern = /[\s._-]+/;

export function displayName(username: string): string {
  return username
    .trim()
    .split(wordPattern)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

export function initials(username: string): string {
  const words = username.trim().split(wordPattern).filter(Boolean);
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join('');
}

export function roleLabel(role: Role): string {
  return role === 'customer' ? 'Customer' : 'Employee';
}

export function greeting(date: Date): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(date),
  );
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function longDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function shortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, month: 'short', day: 'numeric' }).format(
    new Date(iso),
  );
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

const statusLabels: Record<RequestStatus, string> = {
  requested: 'Requested',
  in_progress: 'In Progress',
  complete: 'Complete',
  overdue: 'Overdue',
};

export function statusLabel(status: RequestStatus): string {
  return statusLabels[status];
}
