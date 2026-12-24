'use client';

import { Download, Languages, Loader2, Plus, Save, ScanSearch, Trash2, Upload } from 'lucide-react';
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
  const [translatingKey, setTranslatingKey] = useState<string | null>(null);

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

  async function translateCell(row: TranslationRow, targetLang: string) {
    const sourceText = row.values?.en?.trim();
    if (!sourceText) {
      toast.error('Please enter English (EN) text first');
      return;
    }
    const cellKey = `${row._id}:${targetLang}`;
    setTranslatingKey(cellKey);
    try {
      const res = await adminFetch<{ ok: boolean; text: string }>('/admin/translations/translate', {
        method: 'POST',
        body: JSON.stringify({ text: sourceText, source: 'en', target: targetLang }),
      });
      let translated = res.ok && res.data?.text ? res.data.text : '';

      // Browser-side fallback when server IP (Render) is rate-limited (429)
      if (!translated) {
        try {
          const gRes = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
              targetLang
            )}&dt=t&q=${encodeURIComponent(sourceText)}`
          );
          if (gRes.ok) {
            const gData = (await gRes.json()) as Array<Array<[string]>>;
            translated = Array.isArray(gData?.[0])
              ? gData[0].map((p) => (Array.isArray(p) ? p[0] : '')).join('')
              : '';
          }
        } catch {
          // ignore
        }
      }

      if (!translated) {
        try {
          const mmRes = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
              sourceText
            )}&langpair=${encodeURIComponent(`en|${targetLang}`)}`
          );
          if (mmRes.ok) {
            const mmData = (await mmRes.json()) as { responseData?: { translatedText?: string } };
            translated = mmData?.responseData?.translatedText || '';
          }
        } catch {
          // ignore
        }
      }

      if (translated) {
        setRows((prev) =>
          prev.map((x) =>
            x._id === row._id ? { ...x, values: { ...x.values, [targetLang]: translated } } : x
          )
        );
        toast.success(`Translated to ${targetLang.toUpperCase()} — click Save to persist`);
      } else {
        toast.error(res.error || 'Translation failed');
      }
    } finally {
      setTranslatingKey(null);
    }
  }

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

  function exportJson() {
    const payload = rows.reduce<Record<string, Record<string, string>>>((acc, r) => {
      acc[r.fullKey] = r.values || {};
      return acc;
    }, {});
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vaibhav-silks-translations.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(file: File | null) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Record<string, Record<string, string>>;
      let updated = 0;
      for (const [fullKey, values] of Object.entries(parsed)) {
        const existing = rows.find((r) => r.fullKey === fullKey);
        if (existing) {
          const res = await adminFetch(`/admin/translations/${existing._id}`, {
            method: 'PUT',
            body: JSON.stringify({
              namespace: existing.namespace,
              key: existing.key,
              fullKey: existing.fullKey,
              values,
            }),
          });
          if (res.ok) updated++;
        } else {
          const dotIdx = fullKey.indexOf('.');
          const namespace = dotIdx > 0 ? fullKey.slice(0, dotIdx) : 'common';
          const key = dotIdx > 0 ? fullKey.slice(dotIdx + 1) : fullKey;
          const res = await adminFetch('/admin/translations', {
            method: 'POST',
            body: JSON.stringify({ namespace, key, values }),
          });
          if (res.ok) updated++;
        }
      }
      toast.success(`Imported ${updated} translation keys from JSON`);
      void load();
    } catch {
      toast.error('Invalid JSON file');
    }
  }

  async function deleteRow(row: TranslationRow) {
    if (!window.confirm(`Delete translation key "${row.fullKey}"?`)) return;
    const res = await adminFetch(`/admin/translations/${row._id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success(`Deleted ${row.fullKey}`);
      setRows((prev) => prev.filter((x) => x._id !== row._id));
    } else {
      toast.error(res.error || 'Failed to delete translation');
    }
  }

  const visibleRows = rows.filter((r) => {
    const query = q.trim().toLowerCase();
    if (query) {
      const inKey = r.fullKey.toLowerCase().includes(query) || r.key.toLowerCase().includes(query);
      const inVals = Object.values(r.values || {}).some((v) => String(v).toLowerCase().includes(query));
      if (!inKey && !inVals) return false;
    }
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
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-semibold">
              <Upload className="h-3.5 w-3.5" />
              Import JSON
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => void importJson(e.target.files?.[0] || null)}
              />
            </label>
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
              <th className="px-3 py-2.5">Section &amp; Label</th>
              {languages.map((l) => (
                <th key={l.code} className="min-w-[180px] px-3 py-2.5 uppercase">
                  {l.code} ({l.nativeName})
                </th>
              ))}
              <th className="w-32 px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const prettyLabel = row.key
                .replace(/([A-Z])/g, ' $1')
                .replace(/[._-]+/g, ' ')
                .replace(/^\w/, (c) => c.toUpperCase());
              return (
              <tr key={row._id} className="border-b border-[var(--adm-border)] last:border-0">
                <td className="px-3 py-2">
                  <div className="font-semibold text-[var(--adm-text)]">{prettyLabel}</div>
                  <div className="font-mono text-[10px] text-[var(--adm-muted)]">{row.fullKey}</div>
                </td>
                {languages.map((l) => {
                  const isTranslating = translatingKey === `${row._id}:${l.code}`;
                  return (
                  <td key={l.code} className="px-2 py-1.5">
                    <div className="flex items-center gap-1">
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
                      {l.code !== 'en' && (
                        <button
                          type="button"
                          disabled={isTranslating}
                          onClick={() => void translateCell(row, l.code)}
                          title={`Translate from EN to ${l.code.toUpperCase()} with Google Translate`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[var(--adm-border)] bg-[var(--adm-surface-2)] text-[var(--adm-primary)] hover:bg-[var(--adm-surface)] disabled:opacity-50"
                        >
                          {isTranslating ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Languages className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                  );
                })}
                <td className="px-3 py-2 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => void saveRow(row)}
                      className="inline-flex h-7 items-center gap-1 rounded bg-[var(--adm-primary)] px-2.5 text-[11px] font-semibold text-white"
                    >
                      <Save className="h-3 w-3" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteRow(row)}
                      title={`Delete ${row.fullKey}`}
                      className="inline-flex h-7 items-center justify-center rounded border border-red-200 bg-red-50 px-2 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
