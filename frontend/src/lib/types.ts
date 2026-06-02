export type ActivityType = 'walking' | 'running' | 'cycling' | 'sleep' | 'food intake';

export const ACTIVITY_TYPES: ActivityType[] = [
  'walking',
  'running',
  'cycling',
  'sleep',
  'food intake',
];

export const UNITS: Record<ActivityType, string> = {
  walking: 'steps',
  running: 'km',
  cycling: 'km',
  sleep: 'hours',
  'food intake': 'calories',
};

export const TYPE_COLORS: Record<ActivityType, string> = {
  walking: '#22c55e',
  running: '#3b82f6',
  cycling: '#f59e0b',
  sleep: '#8b5cf6',
  'food intake': '#ef4444',
};

export interface Activity {
  _id: string;
  user: string;
  date: string;
  type: ActivityType;
  value: number;
  unit: string;
  notes?: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
