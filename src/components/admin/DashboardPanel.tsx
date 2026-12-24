'use client';

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FolderTree,
  Languages,
  Package,
  Plus,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminTabKey } from '@/components/admin/AdminShell';
import { PageHeader } from '@/components/admin/ui/AdminPrimitives';

interface DashboardData {
  stats: Record<string, number>;
  submissionsByStatus?: Array<{ _id: string; count: number }>;
  recentAudit?: Array<{ _id: string; action: string; entity: string; userEmail?: string; createdAt: string }>;
}

export function DashboardPanel({
  data,
  onNavigate,
}: {
  data: DashboardData;
  onNavigate: (tab: AdminTabKey) => void;
}) {
  const s = data.stats || {};
  const chartData = (data.submissionsByStatus || []).map((b) => ({
    status: b._id || 'new',
    count: b.count,
  }));

  const kpis: Array<{ label: string; val: number; tab: AdminTabKey; icon: typeof Package }> = [
    { label: 'Fabric Categories', val: s.categories ?? 0, tab: 'categories', icon: FolderTree },
    { label: 'Fabric Products', val: s.products ?? 0, tab: 'products', icon: Package },
    { label: 'Total Enquiries', val: s.submissions ?? 0, tab: 'submissions', icon: ClipboardList },
    { label: 'Missing Translations', val: s.missingTranslations ?? 0, tab: 'translations', icon: Languages },
  ];

  const healthItems = [
    { label: 'Products populated', ok: (s.products ?? 0) > 0, tab: 'products' as AdminTabKey },
    { label: 'Zero failed emails', ok: (s.failedEmails ?? 0) === 0, tab: 'submissions' as AdminTabKey },
    { label: 'All translations complete', ok: (s.missingTranslations ?? 0) === 0, tab: 'translations' as AdminTabKey },
    { label: 'No unresolved 404 paths', ok: (s.notFoundCount ?? 0) === 0, tab: 'redirects' as AdminTabKey },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of catalogue health, enquiries, localization, and recent activity."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Product
          </button>
        }
      />

      {(s.products ?? 0) === 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-[var(--adm-radius-lg)] border border-[var(--adm-primary)]/30 bg-[var(--adm-primary)]/10 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-[var(--adm-text)]">
              Your product catalogue is empty
            </p>
            <p className="mt-1 text-xs text-[var(--adm-muted)]">
              Add your first woven fabric quality with technical attributes and photos so buyers can filter and enquire.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
          >
            Add First Product
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              onClick={() => onNavigate(k.tab)}
              className="group flex flex-col justify-between rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 text-left transition hover:border-[var(--adm-primary)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--adm-muted)]">{k.label}</span>
                <Icon className="h-4 w-4 text-[var(--adm-primary)]" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-3xl font-bold text-[var(--adm-text)]">{k.val}</span>
                <span className="text-[11px] font-semibold text-[var(--adm-primary)] opacity-0 transition group-hover:opacity-100">
                  View →
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 lg:col-span-7">
          <h2 className="text-sm font-bold text-[var(--adm-text)]">Enquiries by Status</h2>
          <div className="mt-4 h-56 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--adm-border)" />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--adm-primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[var(--adm-muted)]">
                No enquiry submissions yet.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 lg:col-span-5">
          <h2 className="text-sm font-bold text-[var(--adm-text)]">System Health Checklist</h2>
          <div className="space-y-2.5">
            {healthItems.map((h) => (
              <button
                key={h.label}
                type="button"
                onClick={() => onNavigate(h.tab)}
                className="flex w-full items-center justify-between rounded-lg border border-[var(--adm-border)] px-3 py-2 text-xs hover:bg-[var(--adm-surface-2)]"
              >
                <span className="flex items-center gap-2">
                  {h.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                  )}
                  <span>{h.label}</span>
                </span>
                <span className="text-[11px] font-semibold text-[var(--adm-primary)]">Open</span>
              </button>
            ))}
          </div>

          <div className="border-t border-[var(--adm-border)] pt-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--adm-muted)]">
              Recent Activity
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs">
              {(data.recentAudit || []).slice(0, 5).map((a) => (
                <li key={a._id} className="flex justify-between text-[var(--adm-muted)]">
                  <span>
                    <strong className="text-[var(--adm-text)]">{a.action}</strong> {a.entity}
                  </span>
                  <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
