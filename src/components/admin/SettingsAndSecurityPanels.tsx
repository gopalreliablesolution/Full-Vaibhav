'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminDownloadBlob, adminFetch } from '@/lib/adminClient';
import { resolveMediaUrl } from '@/lib/cms';

export function SettingsPanel({ onToast }: { onToast: (msg: string) => void }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [activeGroup, setActiveGroup] = useState('brand');

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: Array<Record<string, unknown>> }>('/admin/settings');
    if (res.ok && res.data?.items) {
      setItems(res.data.items);
      if (res.data.items[0] && !res.data.items.some((i) => i.group === activeGroup)) {
        setActiveGroup(String(res.data.items[0].group));
      }
    }
  }, [activeGroup]);

  useEffect(() => {
    void load();
  }, [load]);

  const groups = Array.from(new Set(items.map((i) => String(i.group))));
  const filtered = items.filter((i) => String(i.group) === activeGroup);

  async function saveGroup() {
    const res = await adminFetch('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(filtered),
    });
    if (res.ok) {
      onToast('Settings saved & public site revalidated');
      void load();
    } else {
      onToast(res.error || 'Failed to save settings');
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">Global Settings</h2>
        <button
          type="button"
          onClick={() => void saveGroup()}
          className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
        >
          Save Group
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setActiveGroup(g)}
            className={`rounded-md px-3 py-1 text-xs font-semibold uppercase ${
              activeGroup === g ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((item) => {
          const key = String(item.key);
          const vType = String(item.valueType || 'string');
          return (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-800">
                {String(item.label)} <span className="font-mono text-slate-400">({key})</span>
              </label>
              {vType === 'boolean' ? (
                <input
                  type="checkbox"
                  checked={Boolean(item.value)}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x) => (x.key === key ? { ...x, value: e.target.checked } : x))
                    )
                  }
                  className="mt-1"
                />
              ) : vType === 'json' ? (
                <textarea
                  rows={3}
                  defaultValue={JSON.stringify(item.value ?? {}, null, 2)}
                  onBlur={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      setItems((prev) => prev.map((x) => (x.key === key ? { ...x, value: parsed } : x)));
                    } catch {
                      onToast(`Invalid JSON in ${key}`);
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              ) : (
                <input
                  type={item.isSecret ? 'password' : vType === 'color' ? 'color' : 'text'}
                  value={String(item.value ?? '')}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x) => (x.key === key ? { ...x, value: e.target.value } : x))
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MediaLibraryPanel({ onToast }: { onToast: (msg: string) => void }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [folder, setFolder] = useState('general');

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: Array<Record<string, unknown>> }>('/admin/media');
    if (res.ok && res.data?.items) setItems(res.data.items);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleUpload(file: File | null) {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    const res = await adminFetch('/admin/media/upload', { method: 'POST', body: fd });
    if (res.ok) {
      onToast('Uploaded & generated WebP/AVIF variants');
      void load();
    } else {
      onToast(res.error || 'Upload failed');
    }
  }

  async function deleteAsset(id: string) {
    if (!confirm('Delete this media asset and all variants?')) return;
    const res = await adminFetch(`/admin/media/${id}`, { method: 'DELETE' });
    if (res.ok) {
      onToast('Deleted media');
      void load();
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">Media Library</h2>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="Folder"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => void handleUpload(e.target.files?.[0] || null)}
            className="text-xs"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((m) => (
          <div key={String(m._id)} className="overflow-hidden rounded-lg border border-slate-200 p-2 text-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveMediaUrl(String(m.url))}
              alt={String(m.originalName)}
              className="aspect-video w-full rounded object-cover"
            />
            <p className="mt-2 truncate font-medium text-slate-800">{String(m.originalName)}</p>
            <p className="truncate font-mono text-[10px] text-slate-400">{String(m.url)}</p>
            <button
              type="button"
              onClick={() => void deleteAsset(String(m._id))}
              className="mt-2 text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SecurityAndOpsPanel({ onToast }: { onToast: (msg: string) => void }) {
  const [totpSecret, setTotpSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [notFoundLogs, setNotFoundLogs] = useState<Array<{ _id: string; path: string; hits: number }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ _id: string; action: string; entity: string; userEmail?: string; createdAt: string }>>([]);
  const [csvImport, setCsvImport] = useState('');

  useEffect(() => {
    void adminFetch<{ items: typeof notFoundLogs }>('/admin/not-found-logs').then(
      (r) => r.ok && r.data?.items && setNotFoundLogs(r.data.items)
    );
    void adminFetch<{ items: typeof auditLogs }>('/admin/audit').then(
      (r) => r.ok && r.data?.items && setAuditLogs(r.data.items)
    );
  }, []);

  async function init2fa() {
    const res = await adminFetch<{ secret: string }>('/auth/2fa/setup', { method: 'POST' });
    if (res.ok && res.data?.secret) setTotpSecret(res.data.secret);
  }

  async function verify2fa() {
    const res = await adminFetch<{ recoveryCodes: string[] }>('/auth/2fa/enable', {
      method: 'POST',
      body: JSON.stringify({ code: totpCode }),
    });
    if (res.ok && res.data?.recoveryCodes) {
      setRecoveryCodes(res.data.recoveryCodes);
      onToast('2FA enabled');
    } else {
      onToast(res.error || 'Invalid 2FA code');
    }
  }

  async function importRedirects() {
    const res = await adminFetch<{ imported: number }>('/admin/redirects/import-csv', {
      method: 'POST',
      body: JSON.stringify({ csv: csvImport }),
    });
    if (res.ok) {
      onToast(`Imported ${res.data?.imported || 0} redirects`);
      setCsvImport('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">2FA Security &amp; Backup</h2>
          <button
            type="button"
            onClick={() => void adminDownloadBlob('/admin/backup/export', 'vaibhav-silks-backup.json')}
            className="rounded-lg bg-sky-700 px-4 py-1.5 text-xs font-semibold text-white"
          >
            Export Full JSON Backup
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void init2fa()}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
          >
            Setup TOTP 2FA
          </button>
          {totpSecret && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono bg-slate-100 px-2 py-1">Secret: {totpSecret}</span>
              <input
                type="text"
                placeholder="6-digit code"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                className="rounded border border-slate-300 px-2 py-1"
              />
              <button
                type="button"
                onClick={() => void verify2fa()}
                className="rounded bg-slate-900 px-3 py-1 text-white"
              >
                Enable
              </button>
            </div>
          )}
        </div>
        {recoveryCodes.length > 0 && (
          <p className="mt-3 font-mono text-xs text-emerald-700">
            Save recovery codes: {recoveryCodes.join(', ')}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-base font-bold text-slate-900">Bulk CSV Redirect Import</h3>
        <textarea
          rows={3}
          placeholder="/old-path,/en/new-path,301"
          value={csvImport}
          onChange={(e) => setCsvImport(e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-300 p-2 font-mono text-xs"
        />
        <button
          type="button"
          onClick={() => void importRedirects()}
          className="mt-2 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
        >
          Import Redirects
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-bold text-slate-900">404 Log ({notFoundLogs.length})</h3>
          <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto text-xs">
            {notFoundLogs.map((n) => (
              <li key={n._id} className="flex justify-between border-b border-slate-100 pb-1">
                <span className="font-mono">{n.path}</span>
                <span className="text-slate-500">{n.hits} hits</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-bold text-slate-900">Recent Audit Log</h3>
          <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto text-xs">
            {auditLogs.map((a) => (
              <li key={a._id} className="flex justify-between border-b border-slate-100 pb-1">
                <span>
                  <strong>{a.action}</strong> {a.entity} ({a.userEmail || 'system'})
                </span>
                <span className="text-slate-400">{new Date(a.createdAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
