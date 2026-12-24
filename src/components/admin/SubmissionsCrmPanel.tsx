'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Download, Kanban, List, Mail, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog, Drawer, PageHeader, StatusBadge } from '@/components/admin/ui/AdminPrimitives';
import { DataTable } from '@/components/admin/ui/DataTable';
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

export function SubmissionsCrmPanel() {
  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [statuses, setStatuses] = useState<StatusItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [q, setQ] = useState('');
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [active, setActive] = useState<SubmissionItem | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: SubmissionItem[]; statuses: StatusItem[] }>(
      `/admin/submissions?statusKey=${encodeURIComponent(statusFilter)}&q=${encodeURIComponent(q)}`
    );
    if (res.ok && res.data) {
      setItems(res.data.items || []);
      setStatuses(res.data.statuses || []);
    }
    setLoading(false);
  }, [statusFilter, q]);

  useEffect(() => {
    let mounted = true;
    void adminFetch<{ items: SubmissionItem[]; statuses: StatusItem[] }>(
      `/admin/submissions?statusKey=${encodeURIComponent(statusFilter)}&q=${encodeURIComponent(q)}`
    ).then((res) => {
      if (!mounted) return;
      if (res.ok && res.data) {
        setItems(res.data.items || []);
        setStatuses(res.data.statuses || []);
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [statusFilter, q]);

  async function updateStatus(id: string, statusKey: string) {
    const res = await adminFetch<{ item: SubmissionItem }>(`/admin/submissions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ statusKey }),
    });
    if (res.ok && res.data?.item) {
      toast.success(`Status updated to ${statusKey}`);
      if (active?._id === id) setActive(res.data.item);
      void load();
    }
  }

  async function addNote(id: string) {
    if (!noteInput.trim()) return;
    const res = await adminFetch<{ item: SubmissionItem }>(`/admin/submissions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ addNote: noteInput.trim() }),
    });
    if (res.ok && res.data?.item) {
      setNoteInput('');
      setActive(res.data.item);
      toast.success('Note added');
      void load();
    }
  }

  async function resendEmail(id: string) {
    const res = await adminFetch(`/admin/submissions/${id}/resend-email`, { method: 'POST' });
    if (res.ok) toast.success('Emails re-dispatched');
  }

  async function deleteSubmission(id: string) {
    const res = await adminFetch(`/admin/submissions/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Enquiry deleted');
      setActive(null);
      setDeleteId(null);
      void load();
    } else {
      toast.error(res.error || 'Failed to delete enquiry');
    }
  }

  const getStatusMeta = (key: string) => statuses.find((s) => s.key === key);

  const cols: ColumnDef<SubmissionItem, unknown>[] = [
    {
      accessorKey: 'referenceNumber',
      header: 'Reference',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-[var(--adm-primary)]">
          {row.original.referenceNumber}
        </span>
      ),
    },
    {
      id: 'company',
      header: 'Company & Contact',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold">{String(row.original.payload?.companyName || '—')}</p>
          <p className="text-[11px] text-[var(--adm-muted)]">
            {String(row.original.payload?.contactPerson || '')} • {String(row.original.payload?.email || '')}
          </p>
        </div>
      ),
    },
    {
      id: 'quality',
      header: 'Quality & Qty',
      cell: ({ row }) => (
        <div>
          <p>{String(row.original.payload?.requiredFabricQuality || '—')}</p>
          <p className="text-[11px] text-[var(--adm-muted)]">
            {String(row.original.payload?.requiredQuantity || '')}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'statusKey',
      header: 'Status',
      cell: ({ row }) => {
        const meta = getStatusMeta(row.original.statusKey);
        return <StatusBadge label={meta?.label?.en || row.original.statusKey} color={meta?.color} />;
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Date',
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setActive(row.original)}
            className="font-semibold text-[var(--adm-primary)] hover:underline"
          >
            Inspect
          </button>
          <button
            type="button"
            onClick={() => setDeleteId(row.original._id)}
            className="font-semibold text-red-600 hover:underline"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Enquiries CRM"
        description="Manage incoming B2B fabric enquiries, pipeline statuses, notes, and email logs."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              placeholder="Search ref, company, email..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs"
            >
              <option value="">All Statuses</option>
              {statuses.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label?.en || s.key}
                </option>
              ))}
            </select>
            <div className="flex rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setView('table')}
                aria-label="Table view"
                className={`rounded p-1.5 ${view === 'table' ? 'bg-[var(--adm-primary)] text-white' : 'text-[var(--adm-muted)]'}`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setView('kanban')}
                aria-label="Kanban view"
                className={`rounded p-1.5 ${view === 'kanban' ? 'bg-[var(--adm-primary)] text-white' : 'text-[var(--adm-muted)]'}`}
              >
                <Kanban className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => void adminDownloadBlob('/admin/submissions/export/csv', 'submissions.csv')}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-3.5 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        }
      />

      {view === 'table' ? (
        <DataTable
          data={items}
          columns={cols}
          loading={loading}
          emptyTitle="No enquiries yet"
          emptyDescription="Incoming B2B quote requests will appear here automatically."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statuses.map((st) => {
            const colItems = items.filter((i) => i.statusKey === st.key);
            return (
              <div
                key={st.key}
                className="rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-3"
              >
                <div className="mb-3 flex items-center justify-between">
                  <StatusBadge label={st.label?.en || st.key} color={st.color} />
                  <span className="text-xs font-bold text-[var(--adm-muted)]">{colItems.length}</span>
                </div>
                <div className="space-y-2">
                  {colItems.map((sub) => (
                    <button
                      key={sub._id}
                      type="button"
                      onClick={() => setActive(sub)}
                      className="w-full rounded-lg border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3 text-left text-xs hover:border-[var(--adm-primary)]"
                    >
                      <p className="font-mono font-bold text-[var(--adm-primary)]">
                        {sub.referenceNumber}
                      </p>
                      <p className="mt-1 font-semibold">{String(sub.payload?.companyName || '—')}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--adm-muted)]">
                        {String(sub.payload?.requiredFabricQuality || '')}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Drawer
        open={Boolean(active)}
        onOpenChange={(open) => !open && setActive(null)}
        title={active ? `Enquiry ${active.referenceNumber}` : ''}
        description={active ? `${String(active.payload?.companyName || '')} • ${new Date(active.createdAt).toLocaleString()}` : ''}
        footer={
          active && (
            <div className="flex w-full items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDeleteId(active._id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Enquiry
              </button>
              <button
                type="button"
                onClick={() => void resendEmail(active._id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] px-4 text-xs font-semibold"
              >
                <Mail className="h-3.5 w-3.5" />
                Resend Notification Email
              </button>
            </div>
          )
        }
      >
        {active && (
          <div className="space-y-6">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--adm-muted)]">
                Workflow Status
              </p>
              <div className="flex flex-wrap gap-2">
                {statuses.map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => void updateStatus(active._id, st.key)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      active.statusKey === st.key
                        ? 'border-transparent text-white'
                        : 'border-[var(--adm-border)] text-[var(--adm-muted)]'
                    }`}
                    style={
                      active.statusKey === st.key ? { backgroundColor: st.color || '#0072BC' } : undefined
                    }
                  >
                    {st.label?.en || st.key}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--adm-muted)]">
                Submitted Fields
              </p>
              <div className="grid gap-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-bg)] p-4 sm:grid-cols-2">
                {Object.entries(active.payload || {}).map(([k, v]) => (
                  <div key={k} className="text-xs">
                    <p className="font-semibold text-[var(--adm-muted)]">{k}</p>
                    <p className="mt-0.5 text-[var(--adm-text)]">{String(v ?? '—')}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--adm-muted)]">
                Internal Notes
              </p>
              <div className="space-y-2">
                {(active.notes || []).map((n) => (
                  <div key={n.id} className="rounded-lg border border-[var(--adm-border)] p-3 text-xs">
                    <p>{n.body}</p>
                    <p className="mt-1 text-[10px] text-[var(--adm-muted)]">
                      {n.authorEmail} • {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Write an internal note..."
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  className="h-9 flex-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={() => void addNote(active._id)}
                  className="h-9 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Enquiry?"
        danger
        confirmLabel="Delete Permanently"
        description="This permanently removes the enquiry submission and its internal notes."
        onConfirm={() => {
          if (deleteId) void deleteSubmission(deleteId);
        }}
      />
    </div>
  );
}
