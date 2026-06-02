'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { activitiesApi } from '@/lib/api';
import { type Activity, type User, UNITS } from '@/lib/types';
import ActivityForm from '@/components/ActivityForm';
import ActivityTable from '@/components/ActivityTable';
import ActivityChart from '@/components/ActivityChart';
import Filters, { type FilterState } from '@/components/Filters';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    type: 'all',
    startDate: '',
    endDate: '',
    days: '7',
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!token || !storedUser) {
      router.replace('/auth');
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [router]);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { days: Number(filters.days) };
      if (filters.type !== 'all') params.type = filters.type;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const data = await activitiesApi.list(params as Parameters<typeof activitiesApi.list>[0]);
      setActivities(data);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (user) fetchActivities();
  }, [user, fetchActivities]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/auth');
  };

  const handleCreated = (activity: Activity) => {
    setActivities((prev) => [activity, ...prev]);
  };

  const handleDeleted = (id: string) => {
    setActivities((prev) => prev.filter((a) => a._id !== id));
  };

  // Summary stats
  const stats = activities.reduce(
    (acc, a) => {
      acc.total++;
      acc.byType[a.type] = (acc.byType[a.type] || 0) + a.value;
      return acc;
    },
    { total: 0, byType: {} as Record<string, number> }
  );

  const statCards = [
    { label: 'Total Entries', value: stats.total, icon: '📋', color: 'bg-blue-50 text-blue-700' },
    {
      label: 'Steps Walked',
      value: stats.byType['walking'] ? stats.byType['walking'].toLocaleString() : '—',
      icon: '🚶',
      color: 'bg-green-50 text-green-700',
    },
    {
      label: 'KM Run',
      value: stats.byType['running'] ? `${stats.byType['running']} km` : '—',
      icon: '🏃',
      color: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Hours Slept',
      value: stats.byType['sleep'] ? `${stats.byType['sleep']} hrs` : '—',
      icon: '😴',
      color: 'bg-purple-50 text-purple-700',
    },
  ];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="font-bold text-gray-900 text-lg">Health Tracker</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 hidden sm:block">
              Hello, <span className="font-medium text-gray-900">{user.name}</span>
            </span>
            <button onClick={handleLogout} className="btn-secondary text-sm py-1.5">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon, color }) => (
            <div key={label} className="card py-4">
              <div className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-xl mb-2 ${color}`}>
                {icon}
              </div>
              <div className="text-xl font-bold text-gray-900">{value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <Filters filters={filters} onChange={setFilters} />

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Log form */}
          <div className="lg:col-span-1">
            <ActivityForm onCreated={handleCreated} />
          </div>

          {/* Chart */}
          <div className="lg:col-span-2">
            <ActivityChart activities={activities} selectedType={filters.type} />
          </div>
        </div>

        {/* Table */}
        <ActivityTable activities={activities} onDeleted={handleDeleted} loading={loading} />
      </main>
    </div>
  );
}
