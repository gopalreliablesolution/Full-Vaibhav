'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { ChevronRight, Inbox, X } from 'lucide-react';
import { ReactNode } from 'react';
import { CmsLanguage } from '@/lib/cms';

export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
}: {
  title: string;
  description?: string;
  breadcrumbs?: Array<{ label: string; onClick?: () => void }>;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-[var(--adm-border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="mb-1.5 flex items-center gap-1 text-xs text-[var(--adm-muted)]" aria-label="Breadcrumb">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3 w-3" />}
                {b.onClick ? (
                  <button type="button" onClick={b.onClick} className="hover:text-[var(--adm-text)]">
                    {b.label}
                  </button>
                ) : (
                  <span className="font-medium text-[var(--adm-text)]">{b.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-[var(--adm-text)]">{title}</h1>
        {description && <p className="mt-1 text-sm text-[var(--adm-muted)]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatusBadge({ label, color }: { label: string; color?: string }) {
  const safeColor = color || '#64748b';
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{
        backgroundColor: `${safeColor}18`,
        color: safeColor,
        border: `1px solid ${safeColor}40`,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: safeColor }} />
      {label}
    </span>
  );
}

export function TranslationStatusChips({
  languages,
  values,
}: {
  languages: CmsLanguage[];
  values?: Record<string, string>;
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {languages.map((lang) => {
        const filled = Boolean(values?.[lang.code]?.trim());
        return (
          <span
            key={lang.code}
            title={`${lang.name}: ${filled ? 'Translated' : 'Missing'}`}
            className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
              filled
                ? 'bg-emerald-500/15 text-emerald-600'
                : 'bg-amber-500/15 text-amber-600'
            }`}
          >
            {lang.code}
          </span>
        );
      })}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--adm-radius-lg)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-surface)] px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--adm-surface-2)] text-[var(--adm-muted)]">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[var(--adm-text)]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--adm-muted)]">{description}</p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  wide = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px]" />
        <Dialog.Content
          className={`admin-shell fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-[#e2e8f0] bg-white text-[#0f172a] shadow-2xl ${
            wide ? 'max-w-4xl' : 'max-w-2xl'
          }`}
        >
          <div className="flex items-start justify-between border-b border-[var(--adm-border)] px-6 py-4">
            <div>
              <Dialog.Title className="text-lg font-bold">{title}</Dialog.Title>
              {description && (
                <Dialog.Description className="mt-0.5 text-xs text-[var(--adm-muted)]">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--adm-border)] text-[var(--adm-muted)] hover:bg-[var(--adm-surface-2)]"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto p-6">{children}</div>
          {footer && (
            <div className="flex items-center justify-end gap-2 border-t border-[var(--adm-border)] bg-[var(--adm-surface)] px-6 py-3.5">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content className="admin-shell fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-[#e2e8f0] bg-white p-6 text-[#0f172a] shadow-xl">
          <Dialog.Title className="text-base font-bold">{title}</Dialog.Title>
          <Dialog.Description className="mt-2 text-xs leading-relaxed text-[var(--adm-muted)]">
            {description}
          </Dialog.Description>
          <div className="mt-6 flex justify-end gap-2">
            <Dialog.Close asChild>
              <button
                type="button"
                className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] px-4 text-xs font-semibold"
              >
                Cancel
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onOpenChange(false);
              }}
              className={`h-9 rounded-[var(--adm-radius)] px-4 text-xs font-semibold text-white ${
                danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[var(--adm-primary)]'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SkeletonBlock({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-9 animate-pulse rounded-md bg-[var(--adm-surface-2)]" />
      ))}
    </div>
  );
}
