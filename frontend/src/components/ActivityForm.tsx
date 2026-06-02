'use client';

import { useState, FormEvent } from 'react';
import { activitiesApi } from '@/lib/api';
import { ACTIVITY_TYPES, UNITS, type ActivityType, type Activity } from '@/lib/types';

interface Props {
  onCreated: (activity: Activity) => void;
}

export default function ActivityForm({ onCreated }: Props) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    date: today,
    type: 'walking' as ActivityType,
    value: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const unit = UNITS[form.type];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
      ...(name === 'type' ? { value: '' } : {}),
    }));
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const val = parseFloat(form.value);
    if (isNaN(val) || val < 0) {
      setError('Please enter a valid positive number');
      return;
    }
    setLoading(true);
    try {
      const activity = await activitiesApi.create({
        date: form.date,
        type: form.type,
        value: val,
        unit,
        notes: form.notes.trim() || undefined,
      });
      onCreated(activity);
      setForm({ date: today, type: 'walking', value: '', notes: '' });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setError(message || 'Failed to log activity');
    } finally {
      setLoading(false);
    }
  };

  const placeholders: Record<ActivityType, string> = {
    walking: 'e.g. 8000',
    running: 'e.g. 5.2',
    cycling: 'e.g. 20',
    sleep: 'e.g. 7.5',
    'food intake': 'e.g. 600',
  };

  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <span className="w-7 h-7 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-sm font-bold">+</span>
        Log Activity
      </h2>

      {success && (
        <div className="mb-3 p-2.5 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Activity logged successfully!
        </div>
      )}

      {error && (
        <div className="mb-3 p-2.5 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              max={today}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Activity Type</label>
            <select name="type" value={form.type} onChange={handleChange} className="input-field">
              {ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t} className="capitalize">
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Value <span className="text-gray-400 font-normal">({unit})</span>
          </label>
          <div className="relative">
            <input
              type="number"
              name="value"
              value={form.value}
              onChange={handleChange}
              placeholder={placeholders[form.type]}
              step="any"
              min="0"
              required
              className="input-field pr-16"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
              {unit}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Notes <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows={2}
            placeholder="Any additional notes..."
            maxLength={500}
            className="input-field resize-none"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Logging...' : 'Log Activity'}
        </button>
      </form>
    </div>
  );
}
