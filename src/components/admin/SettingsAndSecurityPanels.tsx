'use client';

import {
  Download,
  Grid,
  List,
  Plus,
  Save,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  ConfirmDialog,
  Drawer,
  PageHeader,
} from '@/components/admin/ui/AdminPrimitives';
import { ColorTokenPicker } from '@/components/admin/ui/FieldControls';
import { LocalizedField } from '@/components/admin/ui/LocalizedField';
import { MediaPicker } from '@/components/admin/ui/MediaPicker';
import { adminDownloadBlob, adminFetch } from '@/lib/adminClient';
import { CmsLanguage, resolveMediaUrl } from '@/lib/cms';

export function SettingsPanel({ languages }: { languages: CmsLanguage[] }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [activeGroup, setActiveGroup] = useState('brand');

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: Array<Record<string, unknown>> }>('/admin/settings');
    if (res.ok && res.data?.items) setItems(res.data.items);
  }, []);

  useEffect(() => {
    let active = true;
    void adminFetch<{ items: Array<Record<string, unknown>> }>('/admin/settings').then((res) => {
      if (active && res.ok && res.data?.items) setItems(res.data.items);
    });
    return () => {
      active = false;
    };
  }, []);

  const groups = Array.from(new Set(items.map((i) => String(i.group))));
  const filtered = items.filter((i) => String(i.group) === activeGroup);

  async function saveGroup() {
    const res = await adminFetch('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(filtered),
    });
    if (res.ok) {
      toast.success('Settings saved & public site revalidated');
      void load();
    } else {
      toast.error(res.error || 'Failed to save settings');
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Configure brand, live theme tokens, contact details, SMTP, SEO, and analytics."
        actions={
          <button
            type="button"
            onClick={() => void saveGroup()}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
          >
            <Save className="h-3.5 w-3.5" />
            Save Group
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5 border-b border-[var(--adm-border)] pb-3">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setActiveGroup(g)}
            className={`rounded-[var(--adm-radius)] px-3 py-1.5 text-xs font-semibold uppercase ${
              activeGroup === g
                ? 'bg-[var(--adm-primary)] text-white'
                : 'bg-[var(--adm-surface)] text-[var(--adm-muted)] hover:text-[var(--adm-text)]'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="space-y-4 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-6">
        {filtered.map((item) => {
          const key = String(item.key);
          const vType = String(item.valueType || 'string');
          const setVal = (val: unknown) =>
            setItems((prev) => prev.map((x) => (x.key === key ? { ...x, value: val } : x)));

          if (vType === 'color') {
            return (
              <ColorTokenPicker
                key={key}
                label={`${String(item.label)} (${key})`}
                value={String(item.value ?? '')}
                onChange={setVal}
              />
            );
          }

          if (vType === 'image') {
            return (
              <MediaPicker
                key={key}
                label={`${String(item.label)} (${key})`}
                value={String(item.value ?? '')}
                onChange={setVal}
              />
            );
          }

          if (vType === 'json' && typeof item.value === 'object' && item.value !== null) {
            return (
              <LocalizedField
                key={key}
                label={`${String(item.label)} (${key})`}
                value={item.value as Record<string, string>}
                onChange={setVal}
                languages={languages}
              />
            );
          }

          if (vType === 'boolean') {
            return (
              <label key={key} className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(item.value)}
                  onChange={(e) => setVal(e.target.checked)}
                />
                <span>{String(item.label)}</span>
              </label>
            );
          }

          return (
            <div key={key}>
              <label className="block text-xs font-semibold">
                {String(item.label)} <span className="font-mono text-[var(--adm-muted)]">({key})</span>
              </label>
              <input
                type={item.isSecret ? 'password' : vType === 'number' ? 'number' : 'text'}
                value={String(item.value ?? '')}
                onChange={(e) => setVal(vType === 'number' ? Number(e.target.value) : e.target.value)}
                className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-sm"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MediaLibraryPanel({ languages }: { languages: CmsLanguage[] }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [folder, setFolder] = useState('general');
  const [q, setQ] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [active, setActive] = useState<Record<string, unknown> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: Array<Record<string, unknown>> }>('/admin/media');
    if (res.ok && res.data?.items) setItems(res.data.items);
  }, []);

  useEffect(() => {
    let mounted = true;
    void adminFetch<{ items: Array<Record<string, unknown>> }>('/admin/media').then((res) => {
      if (mounted && res.ok && res.data?.items) setItems(res.data.items);
    });
    return () => {
      mounted = false;
    };
  }, []);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const existingNames = new Set(items.map((m) => String(m.originalName || '').toLowerCase()));
    for (const file of Array.from(files)) {
      if (existingNames.has(file.name.toLowerCase())) {
        toast.warning(`"${file.name}" already exists in Media Library — uploading as an additional copy.`);
      }
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', folder);
      const res = await adminFetch('/admin/media/upload', { method: 'POST', body: fd });
      if (res.ok) toast.success(`Uploaded ${file.name} + WebP/AVIF variants`);
      else toast.error(res.error || `Failed to upload ${file.name}`);
    }
    void load();
  }

  function copyMediaUrl(url: string) {
    const full = resolveMediaUrl(url);
    void navigator.clipboard.writeText(full).then(
      () => toast.success('Media URL copied'),
      () => toast.error('Could not copy URL')
    );
  }

  const filteredItems = items.filter((m) => {
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return (
      String(m.originalName || '').toLowerCase().includes(query) ||
      String(m.url || '').toLowerCase().includes(query) ||
      String(m.folder || '').toLowerCase().includes(query)
    );
  });

  async function saveMeta() {
    if (!active) return;
    const res = await adminFetch(`/admin/media/${active._id}`, {
      method: 'PUT',
      body: JSON.stringify({
        folder: active.folder,
        alt: active.alt,
      }),
    });
    if (res.ok) {
      toast.success('Media metadata saved');
      setActive(null);
      void load();
    }
  }

  async function confirmDelete(id: string) {
    const res = await adminFetch(`/admin/media/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Deleted media and variants');
      setActive(null);
      void load();
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Media Library"
        description="Upload images or PDFs to server storage with automatic WebP/AVIF optimization."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search filename..."
              className="h-9 w-44 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs"
            />
            <input
              type="text"
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              placeholder="Folder"
              title="Upload folder"
              className="h-9 w-28 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs"
            />
            <div className="flex rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setView('grid')}
                aria-label="Grid view"
                className={`rounded p-1.5 ${view === 'grid' ? 'bg-[var(--adm-primary)] text-white' : 'text-[var(--adm-muted)]'}`}
              >
                <Grid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                aria-label="List view"
                className={`rounded p-1.5 ${view === 'list' ? 'bg-[var(--adm-primary)] text-white' : 'text-[var(--adm-muted)]'}`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white">
              <Upload className="h-3.5 w-3.5" />
              Upload Files
              <input
                type="file"
                multiple
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => void handleUpload(e.target.files)}
              />
            </label>
          </div>
        }
      />

      <div className={view === 'grid' ? 'grid gap-4 sm:grid-cols-3 lg:grid-cols-4' : 'space-y-2'}>
        {filteredItems.map((m) => (
          <div
            key={String(m._id)}
            onClick={() => setActive(m)}
            className={`cursor-pointer overflow-hidden rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-2.5 text-xs transition hover:border-[var(--adm-primary)] ${
              view === 'list' ? 'flex items-center justify-between gap-4' : ''
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveMediaUrl(String(m.url))}
              alt={String(m.originalName)}
              className={view === 'list' ? 'h-12 w-16 rounded object-cover' : 'aspect-video w-full rounded object-cover'}
            />
            <div className={view === 'list' ? 'flex-1 min-w-0' : 'mt-2'}>
              <p className="truncate font-semibold">{String(m.originalName)}</p>
              <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px] text-[var(--adm-muted)]">
                <span className="truncate font-mono">{String(m.url)}</span>
                {typeof m.size === 'number' && <span>{Math.round(m.size / 1024)} KB</span>}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  copyMediaUrl(String(m.url));
                }}
                className="mt-1.5 inline-flex h-6 items-center rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2 text-[10px] font-semibold hover:border-[var(--adm-primary)]"
              >
                Copy URL
              </button>
            </div>
          </div>
        ))}
      </div>

      <Drawer
        open={Boolean(active)}
        onOpenChange={(open) => !open && setActive(null)}
        title={active ? String(active.originalName) : ''}
        footer={
          active && (
            <div className="flex w-full justify-between">
              <button
                type="button"
                onClick={() => setDeleteId(String(active._id))}
                className="inline-flex h-9 items-center gap-1 rounded-[var(--adm-radius)] bg-red-600 px-3 text-xs font-semibold text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => void saveMeta()}
                className="h-9 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
              >
                Save Metadata
              </button>
            </div>
          )
        }
      >
        {active && (
          <div className="space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveMediaUrl(String(active.url))}
              alt={String(active.originalName)}
              className="w-full rounded-lg border border-[var(--adm-border)] object-contain"
            />
            <LocalizedField
              label="Localized Alt Text"
              value={(active.alt as Record<string, string>) || {}}
              onChange={(alt) => setActive({ ...active, alt })}
              languages={languages}
            />
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Media Asset?"
        danger
        confirmLabel="Delete Permanently"
        description="This deletes the original file and all generated WebP/AVIF variants from the server."
        onConfirm={() => deleteId && void confirmDelete(deleteId)}
      />
    </div>
  );
}

export function SecurityAndOpsPanel() {
  const [totpSecret, setTotpSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [sessions, setSessions] = useState<Array<{ _id: string; userAgent: string; ip: string; createdAt: string }>>([]);
  const [notFoundLogs, setNotFoundLogs] = useState<Array<{ _id: string; path: string; hits: number }>>([]);
  const [auditLogs, setAuditLogs] = useState<
    Array<{ _id: string; action: string; entity: string; userEmail?: string; createdAt: string }>
  >([]);
  const [csvImport, setCsvImport] = useState('');

  useEffect(() => {
    let active = true;
    void Promise.all([
      adminFetch<{ sessions: typeof sessions }>('/auth/sessions'),
      adminFetch<{ items: typeof notFoundLogs }>('/admin/not-found-logs'),
      adminFetch<{ items: typeof auditLogs }>('/admin/audit'),
    ]).then(([sRes, nfRes, aRes]) => {
      if (!active) return;
      if (sRes.ok && sRes.data?.sessions) setSessions(sRes.data.sessions);
      if (nfRes.ok && nfRes.data?.items) setNotFoundLogs(nfRes.data.items);
      if (aRes.ok && aRes.data?.items) setAuditLogs(aRes.data.items);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit, 2FA & Operations"
        description="Manage Two-Factor Authentication, active sessions, 404 logs, redirects, and backups."
        actions={
          <button
            type="button"
            onClick={() => void adminDownloadBlob('/admin/backup/export', 'vaibhav-silks-backup.json')}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Shield className="h-4 w-4 text-[var(--adm-primary)]" />
            Two-Factor Authentication (TOTP)
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const res = await adminFetch<{ secret: string }>('/auth/2fa/setup', { method: 'POST' });
                if (res.ok && res.data?.secret) setTotpSecret(res.data.secret);
              }}
              className="h-8 rounded border border-[var(--adm-border)] px-3 text-xs font-semibold"
            >
              Generate 2FA Secret
            </button>
            {totpSecret && (
              <>
                <span className="rounded bg-[var(--adm-surface-2)] px-2 py-1 font-mono text-xs">
                  {totpSecret}
                </span>
                <input
                  type="text"
                  placeholder="6-digit code"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  className="h-8 w-28 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await adminFetch<{ recoveryCodes: string[] }>('/auth/2fa/enable', {
                      method: 'POST',
                      body: JSON.stringify({ code: totpCode }),
                    });
                    if (res.ok && res.data?.recoveryCodes) {
                      setRecoveryCodes(res.data.recoveryCodes);
                      toast.success('2FA enabled');
                    } else toast.error(res.error || 'Invalid code');
                  }}
                  className="h-8 rounded bg-[var(--adm-primary)] px-3 text-xs font-semibold text-white"
                >
                  Verify &amp; Enable
                </button>
              </>
            )}
          </div>
          {recoveryCodes.length > 0 && (
            <p className="mt-3 font-mono text-xs text-emerald-600">
              Recovery codes: {recoveryCodes.join(', ')}
            </p>
          )}
        </div>

        <div className="rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5">
          <h2 className="text-sm font-bold">Active Sessions ({sessions.length})</h2>
          <ul className="mt-3 max-h-40 space-y-2 overflow-y-auto text-xs">
            {sessions.map((s) => {
              const ua = s.userAgent || '';
              const browser = ua.includes('Edg/')
                ? 'Edge'
                : ua.includes('Chrome/')
                  ? 'Chrome'
                  : ua.includes('Firefox/')
                    ? 'Firefox'
                    : ua.includes('Safari/')
                      ? 'Safari'
                      : ua.includes('node')
                        ? 'API Client'
                        : 'Browser';
              const os = ua.includes('Android')
                ? 'Android'
                : ua.includes('iPhone') || ua.includes('iPad')
                  ? 'iOS'
                  : ua.includes('Windows')
                    ? 'Windows'
                    : ua.includes('Mac OS')
                      ? 'macOS'
                      : ua.includes('Linux')
                        ? 'Linux'
                        : 'Device';
              return (
              <li key={s._id} className="flex items-center justify-between gap-2 border-b border-[var(--adm-border)] pb-1.5">
                <span className="truncate font-medium">
                  {browser} on {os} <span className="text-[var(--adm-muted)]">({s.ip || 'local'})</span>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await adminFetch(`/auth/sessions/${s._id}`, { method: 'DELETE' });
                    setSessions((prev) => prev.filter((x) => x._id !== s._id));
                    toast.success('Session revoked');
                  }}
                  className="shrink-0 text-red-500 hover:underline"
                >
                  Revoke
                </button>
              </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5">
          <h2 className="text-sm font-bold">404 Paths Log ({notFoundLogs.length})</h2>
          {notFoundLogs.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--adm-muted)]">No broken 404 URLs recorded yet.</p>
          ) : (
          <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto text-xs">
            {notFoundLogs.map((n) => (
              <li key={n._id} className="flex items-center justify-between border-b border-[var(--adm-border)] pb-1.5">
                <span className="font-mono">{n.path} ({n.hits})</span>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await adminFetch('/admin/redirects', {
                      method: 'POST',
                      body: JSON.stringify({ fromPath: n.path, toPath: '/en', statusCode: 301, isActive: true }),
                    });
                    if (res.ok) toast.success(`Created 301 redirect for ${n.path}`);
                  }}
                  className="inline-flex items-center gap-1 text-[var(--adm-primary)] hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  Create 301
                </button>
              </li>
            ))}
          </ul>
          )}
        </div>

        <div className="rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5">
          <h2 className="text-sm font-bold">Bulk Redirect CSV Import</h2>
          <textarea
            rows={4}
            placeholder="/old-page,/en/new-page,301"
            value={csvImport}
            onChange={(e) => setCsvImport(e.target.value)}
            className="mt-2 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-2.5 font-mono text-xs"
          />
          <button
            type="button"
            onClick={async () => {
              const res = await adminFetch<{ imported: number }>('/admin/redirects/import-csv', {
                method: 'POST',
                body: JSON.stringify({ csv: csvImport }),
              });
              if (res.ok) {
                toast.success(`Imported ${res.data?.imported || 0} redirects`);
                setCsvImport('');
              }
            }}
            className="mt-2 h-8 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-3 text-xs font-semibold text-white"
          >
            Import CSV
          </button>
        </div>
      </div>

      <div className="rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5">
        <h2 className="text-sm font-bold">Audit Log</h2>
        <ul className="mt-3 max-h-64 space-y-1.5 overflow-y-auto text-xs">
          {auditLogs.map((a) => (
            <li key={a._id} className="flex justify-between border-b border-[var(--adm-border)] pb-1.5">
              <span>
                <strong className="uppercase">{a.action}</strong> {a.entity} • {a.userEmail || 'system'}
              </span>
              <span className="text-[var(--adm-muted)]">{new Date(a.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
