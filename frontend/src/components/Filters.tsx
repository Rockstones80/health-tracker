'use client';

import { ACTIVITY_TYPES } from '@/lib/types';

export interface FilterState {
  type: string;
  startDate: string;
  endDate: string;
  days: string;
}

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

export default function Filters({ filters, onChange }: Props) {
  const today = new Date().toISOString().split('T')[0];

  const set = (key: keyof FilterState, value: string) =>
    onChange({ ...filters, [key]: value });

  const quickRanges = [
    { label: '7 days', days: '7' },
    { label: '14 days', days: '14' },
    { label: '30 days', days: '30' },
  ];

  const isCustom = filters.startDate || filters.endDate;

  return (
    <div className="card">
      <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
        </svg>
        Filters
      </h2>

      <div className="flex flex-wrap gap-3 items-end">
        {/* Activity type */}
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">Activity Type</label>
          <select
            value={filters.type}
            onChange={(e) => set('type', e.target.value)}
            className="input-field"
          >
            <option value="all">All types</option>
            {ACTIVITY_TYPES.map((t) => (
              <option key={t} value={t} className="capitalize">
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Quick range buttons */}
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">Quick Range</label>
          <div className="flex gap-1.5">
            {quickRanges.map(({ label, days }) => (
              <button
                key={days}
                onClick={() => onChange({ ...filters, days, startDate: '', endDate: '' })}
                className={`flex-1 px-2 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  filters.days === days && !isCustom
                    ? 'bg-green-600 text-white border-green-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom date range */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">Custom Range</label>
          <div className="flex gap-1.5 items-center">
            <input
              type="date"
              value={filters.startDate}
              max={filters.endDate || today}
              onChange={(e) => set('startDate', e.target.value)}
              className="input-field text-xs"
            />
            <span className="text-gray-400 text-xs flex-shrink-0">to</span>
            <input
              type="date"
              value={filters.endDate}
              min={filters.startDate}
              max={today}
              onChange={(e) => set('endDate', e.target.value)}
              className="input-field text-xs"
            />
          </div>
        </div>

        {/* Clear custom */}
        {isCustom && (
          <button
            onClick={() => onChange({ ...filters, startDate: '', endDate: '', days: '7' })}
            className="btn-secondary text-xs px-3 py-1.5 self-end"
          >
            Clear dates
          </button>
        )}
      </div>
    </div>
  );
}
