'use client';

import { useState } from 'react';
import { activitiesApi } from '@/lib/api';
import { TYPE_COLORS, type Activity } from '@/lib/types';

interface Props {
  activities: Activity[];
  onDeleted: (id: string) => void;
  loading: boolean;
}

const TYPE_ICONS: Record<string, string> = {
  walking: '🚶',
  running: '🏃',
  cycling: '🚴',
  sleep: '😴',
  'food intake': '🍎',
};

export default function ActivityTable({ activities, onDeleted, loading }: Props) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this activity entry?')) return;
    setDeletingId(id);
    try {
      await activitiesApi.delete(id);
      onDeleted(id);
    } catch {
      alert('Failed to delete activity');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity Log</h2>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse flex gap-3 items-center py-2">
              <div className="w-8 h-8 bg-gray-200 rounded-full" />
              <div className="flex-1 space-y-1">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-200 rounded w-1/4" />
              </div>
              <div className="h-3 bg-gray-200 rounded w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Recent Activity Log</h2>
        <span className="text-sm text-gray-500">{activities.length} entries</span>
      </div>

      {activities.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-sm">No activities found for the selected filters.</p>
          <p className="text-xs mt-1">Log your first activity above!</p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 pb-3">Activity</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-3 pb-3">Date</th>
                <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-3 pb-3">Value</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-3 pb-3">Notes</th>
                <th className="px-6 pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {activities.map((a) => (
                <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                        style={{ backgroundColor: TYPE_COLORS[a.type] + '20' }}
                      >
                        {TYPE_ICONS[a.type] || '📊'}
                      </span>
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                        style={{ backgroundColor: TYPE_COLORS[a.type] + '15', color: TYPE_COLORS[a.type] }}
                      >
                        {a.type}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{formatDate(a.date)}</td>
                  <td className="px-3 py-3 text-right">
                    <span className="font-semibold text-gray-900">{a.value.toLocaleString()}</span>
                    <span className="text-gray-400 ml-1">{a.unit}</span>
                  </td>
                  <td className="px-3 py-3 text-gray-500 max-w-xs truncate">
                    {a.notes || <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-6 py-3">
                    <button
                      onClick={() => handleDelete(a._id)}
                      disabled={deletingId === a._id}
                      className="btn-danger"
                    >
                      {deletingId === a._id ? '...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
