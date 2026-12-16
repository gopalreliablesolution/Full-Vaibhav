'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminDownloadBlob, adminFetch } from '@/lib/adminClient';

interface SubmissionItem {
  _id: string;
  referenceNumber: string;
  formSlug: string;
  statusKey: string;
  locale: string;
  tags: string[];
  payload: Record<string, unknown>;
  notes: Array<{ id: string; body: string; authorEmail?: string; createdAt: string }>;
  createdAt: string;
}

interface StatusItem {
  key: string;
  label: Record<string, string>;
  color: string;
}

export function SubmissionsCrmPanel({ onToast }: { onToast: (msg: string) => void }) {
  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [statuses, setStatuses] = useState<StatusItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [q, setQ] = useState('');
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: SubmissionItem[]; statuses: StatusItem[] }>(
      `/admin/submissions?statusKey=${encodeURIComponent(statusFilter)}&q=${encodeURIComponent(q)}`
    );
    if (res.ok && res.data) {
      setItems(res.data.items || []);
      setStatuses(res.data.statuses || []);
    }
  }, [statusFilter, q]);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateStatus(id: string, statusKey: string) {
    const res = await adminFetch(`/admin/submissions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ statusKey }),
    });
    if (res.ok) {
      onToast(`Status updated to ${statusKey}`);
      void load();
    }
  }

  async function addNote(id: string) {
    const text = (noteDraft[id] || '').trim();
    if (!text) return;
    const res = await adminFetch(`/admin/submissions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ addNote: text }),
    });
    if (res.ok) {
      setNoteDraft((prev) => ({ ...prev, [id]: '' }));
      onToast('Note added');
      void load();
    }
  }

  async function resendEmail(id: string) {
    const res = await adminFetch(`/admin/submissions/${id}/resend-email`, { method: 'POST' });
    if (res.ok) onToast('Email re-dispatched');
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">Enquiries CRM</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search ref, company, email..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          >
            <option value="">All Statuses</option>
            {statuses.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label?.en || s.key}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void adminDownloadBlob('/admin/submissions/export/csv', 'submissions.csv')}
            className="rounded-lg bg-sky-700 px-4 py-1.5 text-xs font-semibold text-white"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((sub) => (
          <div key={sub._id} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-bold text-sky-700">{sub.referenceNumber}</span>
                <span className="ml-3 text-sm font-semibold text-slate-900">
                  {String(sub.payload?.companyName || '—')}
                </span>
                <span className="ml-2 text-xs text-slate-500">
                  ({String(sub.payload?.contactPerson || '')} • {String(sub.payload?.email || '')})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={sub.statusKey}
                  onChange={(e) => void updateStatus(sub._id, e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
                >
                  {statuses.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label?.en || s.key}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void resendEmail(sub._id)}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium"
                >
                  Resend Email
                </button>
              </div>
            </div>

            <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
              <div>Country: {String(sub.payload?.country || '—')}</div>
              <div>Quality: {String(sub.payload?.requiredFabricQuality || '—')}</div>
              <div>Quantity: {String(sub.payload?.requiredQuantity || '—')}</div>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="Add internal CRM note..."
                value={noteDraft[sub._id] || ''}
                onChange={(e) => setNoteDraft((prev) => ({ ...prev, [sub._id]: e.target.value }))}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => void addNote(sub._id)}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Add Note
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No submissions found.
          </div>
        )}
      </div>
    </div>
  );
}
