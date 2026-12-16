'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/adminClient';
import { CmsLanguage } from '@/lib/cms';

interface FieldDescriptor {
  name: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'select' | 'localized' | 'json' | 'image' | 'color';
  required?: boolean;
  options?: string[];
}

interface SchemaDef {
  title: string;
  fields: FieldDescriptor[];
}

export function SchemaCrudPanel({
  resource,
  languages,
  onToast,
}: {
  resource: string;
  languages: CmsLanguage[];
  onToast: (msg: string) => void;
}) {
  const [schema, setSchema] = useState<SchemaDef | null>(null);
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [activeLang, setActiveLang] = useState(languages[0]?.code || 'en');
  const [versions, setVersions] = useState<Array<{ _id: string; version: number; createdAt: string; createdByEmail?: string }>>([]);

  const load = useCallback(async () => {
    setLoading(true);
    const [sRes, lRes] = await Promise.all([
      adminFetch<{ schema: SchemaDef }>(`/admin/schemas/${resource}`),
      adminFetch<{ items: Array<Record<string, unknown>>; pagination: { totalPages: number } }>(
        `/admin/${resource}?page=${page}&limit=20&q=${encodeURIComponent(q)}`
      ),
    ]);
    if (sRes.ok && sRes.data?.schema) setSchema(sRes.data.schema);
    if (lRes.ok && lRes.data) {
      setItems(lRes.data.items || []);
      setTotalPages(lRes.data.pagination?.totalPages || 1);
    }
    setLoading(false);
  }, [resource, page, q]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (languages.length > 0 && !languages.some((l) => l.code === activeLang)) {
      setActiveLang(languages[0].code);
    }
  }, [languages, activeLang]);

  async function handleSave() {
    if (!editing) return;
    const isUpdate = Boolean(editing._id);
    const path = isUpdate ? `/admin/${resource}/${editing._id}` : `/admin/${resource}`;
    const res = await adminFetch(path, {
      method: isUpdate ? 'PUT' : 'POST',
      body: JSON.stringify(editing),
    });
    if (!res.ok) {
      onToast(res.error || 'Save failed');
      return;
    }
    onToast(isUpdate ? 'Updated successfully' : 'Created successfully');
    setEditing(null);
    void load();
  }

  async function handleBulk(action: 'publish' | 'unpublish' | 'delete') {
    if (selectedIds.length === 0) return;
    if (action === 'delete' && !confirm(`Delete ${selectedIds.length} items?`)) return;
    const res = await adminFetch(`/admin/${resource}/bulk`, {
      method: 'POST',
      body: JSON.stringify({ action, ids: selectedIds }),
    });
    if (res.ok) {
      onToast(`Bulk ${action} complete`);
      setSelectedIds([]);
      void load();
    }
  }

  async function loadVersions(id: string) {
    const res = await adminFetch<{ versions: typeof versions }>(`/admin/${resource}/${id}/versions`);
    if (res.ok && res.data?.versions) setVersions(res.data.versions);
  }

  async function restoreVersion(id: string, versionId: string) {
    const res = await adminFetch(`/admin/${resource}/${id}/restore/${versionId}`, { method: 'POST' });
    if (res.ok) {
      onToast('Version restored');
      setEditing(null);
      void load();
    }
  }

  const defaultLang = languages.find((l) => l.isDefault)?.code || languages[0]?.code || 'en';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">{schema?.title || resource}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search..."
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          />
          {selectedIds.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => void handleBulk('publish')}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
              >
                Publish ({selectedIds.length})
              </button>
              <button
                type="button"
                onClick={() => void handleBulk('delete')}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white"
              >
                Delete ({selectedIds.length})
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setVersions([]);
              setEditing({});
            }}
            className="rounded-lg bg-sky-700 px-4 py-1.5 text-xs font-semibold text-white"
          >
            + New
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="w-8 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={items.length > 0 && selectedIds.length === items.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? items.map((i) => String(i._id)) : [])
                    }
                  />
                </th>
                <th className="px-4 py-3">Identifier</th>
                <th className="px-4 py-3">Title / Name</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const id = String(item._id);
                const nameObj = (item.name || item.label || item.title) as Record<string, string> | string | undefined;
                const displayName =
                  typeof nameObj === 'string'
                    ? nameObj
                    : nameObj?.[defaultLang] || (nameObj ? Object.values(nameObj)[0] : '') || '—';
                const identifier = String(
                  item.slug || item.fullKey || item.key || item.code || item.fromPath || id
                );

                return (
                  <tr key={id} className="border-b border-slate-100 last:border-0">
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked ? [...prev, id] : prev.filter((x) => x !== id)
                          )
                        }
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">{identifier}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{displayName}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                        {String(item.status || (item.enabled !== undefined ? (item.enabled ? 'enabled' : 'disabled') : 'active'))}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing({ ...item });
                          void loadVersions(id);
                        }}
                        className="font-semibold text-sky-700 hover:underline"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-xs">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded border border-slate-300 px-3 py-1 disabled:opacity-40"
          >
            Prev
          </button>
          <span>
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded border border-slate-300 px-3 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Modal Schema Editor */}
      {editing && schema && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editing._id ? 'Edit' : 'Create'} {schema.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-slate-200 px-3 py-1 text-xs"
              >
                Close
              </button>
            </div>

            {languages.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-3">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setActiveLang(lang.code)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold uppercase ${
                      activeLang === lang.code
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {lang.code}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4 space-y-4">
              {schema.fields.map((f) => {
                const rawVal = editing[f.name];

                if (f.type === 'localized') {
                  const map = (rawVal as Record<string, string>) || {};
                  return (
                    <div key={f.name}>
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">
                          {f.label} ({activeLang.toUpperCase()})
                        </label>
                        {activeLang !== defaultLang && map[defaultLang] && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditing((prev) => ({
                                ...prev,
                                [f.name]: { ...map, [activeLang]: map[defaultLang] },
                              }))
                            }
                            className="text-[11px] text-sky-700 hover:underline"
                          >
                            Copy from {defaultLang.toUpperCase()}
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={map[activeLang] || ''}
                        onChange={(e) =>
                          setEditing((prev) => ({
                            ...prev,
                            [f.name]: { ...map, [activeLang]: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  );
                }

                if (f.type === 'boolean') {
                  return (
                    <label key={f.name} className="flex items-center gap-2 text-sm text-slate-800">
                      <input
                        type="checkbox"
                        checked={Boolean(rawVal)}
                        onChange={(e) => setEditing((prev) => ({ ...prev, [f.name]: e.target.checked }))}
                      />
                      <span>{f.label}</span>
                    </label>
                  );
                }

                if (f.type === 'select') {
                  return (
                    <div key={f.name}>
                      <label className="block text-xs font-semibold text-slate-700">{f.label}</label>
                      <select
                        value={String(rawVal ?? f.options?.[0] ?? '')}
                        onChange={(e) => setEditing((prev) => ({ ...prev, [f.name]: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      >
                        {(f.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (f.type === 'json') {
                  return (
                    <div key={f.name}>
                      <label className="block text-xs font-semibold text-slate-700">{f.label}</label>
                      <textarea
                        rows={4}
                        defaultValue={JSON.stringify(rawVal ?? {}, null, 2)}
                        onBlur={(e) => {
                          try {
                            const parsed = JSON.parse(e.target.value);
                            setEditing((prev) => ({ ...prev, [f.name]: parsed }));
                          } catch {
                            onToast(`Invalid JSON in ${f.label}`);
                          }
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                  );
                }

                return (
                  <div key={f.name}>
                    <label className="block text-xs font-semibold text-slate-700">{f.label}</label>
                    <input
                      type={f.type === 'number' ? 'number' : f.type === 'color' ? 'color' : 'text'}
                      value={String(rawVal ?? '')}
                      onChange={(e) =>
                        setEditing((prev) => ({
                          ...prev,
                          [f.name]: f.type === 'number' ? Number(e.target.value) : e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                );
              })}
            </div>

            {versions.length > 0 && editing._id ? (
              <div className="mt-6 border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold text-slate-700">Version History</p>
                <div className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs">
                  {versions.map((v) => (
                    <div key={v._id} className="flex items-center justify-between rounded bg-slate-50 px-3 py-1.5">
                      <span>
                        v{v.version} • {new Date(v.createdAt).toLocaleString()} ({v.createdByEmail || 'system'})
                      </span>
                      <button
                        type="button"
                        onClick={() => void restoreVersion(String(editing._id), v._id)}
                        className="text-sky-700 hover:underline"
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSave()}
                className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
