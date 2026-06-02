'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, ResponsiveContainer,
} from 'recharts';
import { ACTIVITY_TYPES, TYPE_COLORS, type Activity, type ActivityType } from '@/lib/types';

interface Props {
  activities: Activity[];
  selectedType: string;
}

const formatDateLabel = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export default function ActivityChart({ activities, selectedType }: Props) {
  const isAllTypes = selectedType === 'all';

  // Aggregate data by date
  const dateMap: Record<string, Record<string, number>> = {};
  activities.forEach((a) => {
    const dateKey = a.date.split('T')[0];
    if (!dateMap[dateKey]) dateMap[dateKey] = {};
    dateMap[dateKey][a.type] = (dateMap[dateKey][a.type] || 0) + a.value;
  });

  const chartData = Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, values]) => ({ date: formatDateLabel(date), ...values }));

  const activeTypes = isAllTypes
    ? ACTIVITY_TYPES.filter((t) => activities.some((a) => a.type === t))
    : [selectedType as ActivityType];

  if (chartData.length === 0) {
    return (
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity Chart</h2>
        <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
          No data to display for the selected period.
        </div>
      </div>
    );
  }

  const isSingleType = activeTypes.length === 1;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Activity Chart</h2>
        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
          {isSingleType ? 'Line Chart' : 'Bar Chart'}
        </span>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        {isSingleType ? (
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value: unknown) => [`${Number(value ?? 0).toLocaleString()}`, activeTypes[0]] as [string, string]}
            />
            <Line
              type="monotone"
              dataKey={activeTypes[0]}
              stroke={TYPE_COLORS[activeTypes[0]] || '#22c55e'}
              strokeWidth={2.5}
              dot={{ r: 4, fill: TYPE_COLORS[activeTypes[0]] || '#22c55e' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        ) : (
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {activeTypes.map((t) => (
              <Bar
                key={t}
                dataKey={t}
                fill={TYPE_COLORS[t] || '#22c55e'}
                radius={[3, 3, 0, 0]}
                maxBarSize={40}
              />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
