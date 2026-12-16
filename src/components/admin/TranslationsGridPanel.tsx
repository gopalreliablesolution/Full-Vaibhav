'use client';

import { Plus, Save, ScanSearch } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/ui/AdminPrimitives';
import { adminFetch } from '@/lib/adminClient';
import { CmsLanguage } from '@/lib/cms';

interface TranslationRow {
  _id: string;
  namespace: string;
  key: string;
  fullKey: string;
  values: Record<string, string>;
}

export function TranslationsGridPanel({ languages }: { languages: CmsLanguage[] }) {
  const [rows, setRows] = useState<TranslationRow[]>([]);
  const [filter, setFilter] = useState<'all' | 'missing'>('all');
  const [q, setQ] = useState('');
  const [newNs, setNewNs] = useState('common');
  const [newKey, setNewKey] = useState('');

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: TranslationRow[] }>(
      `/admin/translations?limit=100&q=${encodeURIComponent(q)}`
    );
    if (res.ok && res.data?.items) setRows(res.data.items);
  }, [q]);

  useEffect(() => {
    let active = true;
    void adminFetch<{ items: TranslationRow[] }>(
      `/admin/translations?limit=100&q=${encodeURIComponent(q)}`
    ).then((res) => {
      if (active && res.ok && res.data?.items) setRows(res.data.items);
    });
    return () => {
      active = false;
    };
  }, [q]);

  async function saveRow(row: TranslationRow) {
    const res = await adminFetch(`/admin/translations/${row._id}`, {
      method: 'PUT',
      body: JSON.stringify({
        namespace: row.namespace,
        key: row.key,
        fullKey: row.fullKey,
        values: row.values,
      }),
    });
    if (res.ok) toast.success(`Saved ${row.fullKey}`);
    else toast.error(res.error || 'Failed to save translation');
  }

  async function createRow() {
    if (!newKey.trim()) return;
    const res = await adminFetch('/admin/translations', {
      method: 'POST',
      body: JSON.stringify({ namespace: newNs, key: newKey.trim(), values: {} }),
    });
    if (res.ok) {
      setNewKey('');
      toast.success('Added translation key');
      void load();
    } else {
      toast.error(res.error || 'Failed to add key');
    }
  }

  async function checkMissing() {
    const res = await adminFetch<{ missingCount: number }>('/admin/translations/missing');
    if (res.ok) toast.info(`${res.data?.missingCount || 0} keys have missing translations`);
  }

  const visibleRows = rows.filter((r) => {
    if (filter === 'missing') {
      return languages.some((l) => !r.values?.[l.code]?.trim());
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Translations Manager"
        description="Inline spreadsheet editor for all UI strings across every enabled language."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              placeholder="Search key..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs"
            />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as 'all' | 'missing')}
              className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs"
            >
              <option value="all">All Keys</option>
              <option value="missing">Missing Only</option>
            </select>
            <button
              type="button"
              onClick={() => void checkMissing()}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-semibold"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              Scan Missing
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-3">
        <input
          type="text"
          placeholder="Namespace (e.g. nav)"
          value={newNs}
          onChange={(e) => setNewNs(e.target.value)}
          className="h-8 w-36 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 text-xs"
        />
        <input
          type="text"
          placeholder="Key (e.g. requestQuote)"
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          className="h-8 flex-1 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 text-xs"
        />
        <button
          type="button"
          onClick={() => void createRow()}
          className="inline-flex h-8 items-center gap-1 rounded bg-[var(--adm-primary)] px-3 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Key
        </button>
      </div>

      <div className="overflow-x-auto rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-surface-2)] text-[var(--adm-muted)]">
            <tr>
              <th className="px-3 py-2.5">Key</th>
              {languages.map((l) => (
                <th key={l.code} className="min-w-[180px] px-3 py-2.5 uppercase">
                  {l.code} ({l.nativeName})
                </th>
              ))}
              <th className="w-20 px-3 py-2.5 text-right">Save</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row._id} className="border-b border-[var(--adm-border)] last:border-0">
                <td className="px-3 py-2 font-mono text-[11px] font-semibold">{row.fullKey}</td>
                {languages.map((l) => (
                  <td key={l.code} className="px-2 py-1.5">
                    <input
                      type="text"
                      dir={l.dir}
                      value={row.values?.[l.code] || ''}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((x) =>
                            x._id === row._id
                              ? { ...x, values: { ...x.values, [l.code]: e.target.value } }
                              : x
                          )
                        )
                      }
                      className="h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2 text-xs"
                    />
                  </td>
                ))}
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => void saveRow(row)}
                    className="inline-flex h-7 items-center gap-1 rounded bg-[var(--adm-primary)] px-2.5 text-[11px] font-semibold text-white"
                  >
                    <Save className="h-3 w-3" />
                    Save
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
