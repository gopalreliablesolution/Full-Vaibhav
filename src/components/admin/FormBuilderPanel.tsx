'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/adminClient';

interface FormDef {
  _id: string;
  slug: string;
  name: Record<string, string>;
  fields: Array<Record<string, unknown>>;
  isActive: boolean;
}

export function FormBuilderPanel({ onToast }: { onToast: (msg: string) => void }) {
  const [forms, setForms] = useState<FormDef[]>([]);
  const [selected, setSelected] = useState<FormDef | null>(null);
  const [fieldsJson, setFieldsJson] = useState('');

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: FormDef[] }>('/admin/forms?limit=20');
    if (res.ok && res.data?.items) {
      setForms(res.data.items);
      if (res.data.items[0]) {
        setSelected(res.data.items[0]);
        setFieldsJson(JSON.stringify(res.data.items[0].fields, null, 2));
      }
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!selected) return;
    try {
      const parsedFields = JSON.parse(fieldsJson);
      const res = await adminFetch(`/admin/forms/${selected._id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...selected, fields: parsedFields }),
      });
      if (res.ok) onToast('Form definition saved');
      else onToast(res.error || 'Failed to save form');
    } catch {
      onToast('Invalid JSON in fields');
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Form Builder</h2>
        <div className="flex gap-2">
          <select
            value={selected?._id || ''}
            onChange={(e) => {
              const found = forms.find((f) => f._id === e.target.value) || null;
              setSelected(found);
              setFieldsJson(found ? JSON.stringify(found.fields, null, 2) : '');
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          >
            {forms.map((f) => (
              <option key={f._id} value={f._id}>
                {f.slug}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void save()}
            className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
          >
            Save Form
          </button>
        </div>
      </div>

      <textarea
        rows={18}
        value={fieldsJson}
        onChange={(e) => setFieldsJson(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs"
      />
    </div>
  );
}
