'use client';

import { Command } from 'cmdk';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  FolderTree,
  Globe,
  History,
  Image as ImageIcon,
  Languages,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Send,
  Settings,
  Shield,
  Sliders,
  Tag,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { ReactNode, useEffect, useState } from 'react';
import { Toaster } from 'sonner';

export type AdminTabKey =
  | 'overview'
  | 'submissions'
  | 'pages'
  | 'categories'
  | 'products'
  | 'finished-products'
  | 'applications'
  | 'attributes'
  | 'forms'
  | 'languages'
  | 'translations'
  | 'enquiry-statuses'
  | 'email-templates'
  | 'email-rules'
  | 'redirects'
  | 'certifications'
  | 'roles'
  | 'media'
  | 'settings'
  | 'security';

interface NavGroup {
  heading: string;
  items: Array<{ key: AdminTabKey; label: string; icon: typeof LayoutDashboard; badgeKey?: string }>;
}

export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Overview',
    items: [{ key: 'overview', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    heading: 'Website Content',
    items: [
      { key: 'pages', label: 'Pages & Sections', icon: FileText },
      { key: 'media', label: 'Media & Photos', icon: ImageIcon },
      { key: 'certifications', label: 'Certifications', icon: Award },
    ],
  },
  {
    heading: 'Product Catalogue',
    items: [
      { key: 'categories', label: 'Fabric Categories', icon: FolderTree },
      { key: 'products', label: 'Fabric Products', icon: Package },
      { key: 'finished-products', label: 'Finished Products', icon: Layers },
      { key: 'applications', label: 'Markets & Applications', icon: Globe },
      { key: 'attributes', label: 'Product Specs', icon: Sliders },
    ],
  },
  {
    heading: 'Enquiries',
    items: [
      { key: 'submissions', label: 'Enquiries (CRM)', icon: ClipboardList, badgeKey: 'submissions' },
      { key: 'enquiry-statuses', label: 'Enquiry Statuses', icon: Tag },
    ],
  },
  {
    heading: 'Languages (EN / FR / AR / ES)',
    items: [
      { key: 'translations', label: 'Site Text & Translations', icon: Languages, badgeKey: 'missingTranslations' },
    ],
  },
  {
    heading: 'Email',
    items: [
      { key: 'email-templates', label: 'Email Templates', icon: Mail },
      // { key: 'email-rules', label: 'Auto-Reply Rules', icon: Send },
      // { key: 'redirects', label: 'URL Redirects & 404s', icon: Link2 },
    ],
  },
  {
    heading: 'Settings',
    items: [
      { key: 'settings', label: 'Site Settings', icon: Settings },
      // { key: 'roles', label: 'Users & Permissions', icon: Shield },
      // { key: 'security', label: 'Security & Activity', icon: History },
    ],
  },
];

export function AdminShell({
  activeTab,
  onSelectTab,
  userEmail,
  userRole,
  badges = {},
  sitePrimaryColor,
  onSignOut,
  children,
}: {
  activeTab: AdminTabKey;
  onSelectTab: (tab: AdminTabKey) => void;
  userEmail?: string;
  userRole?: string;
  badges?: Record<string, number>;
  sitePrimaryColor?: string;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const activeItem = ADMIN_NAV_GROUPS.flatMap((g) => g.items).find((i) => i.key === activeTab);

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#0B2A4A] text-white">
      <div
        className={`flex h-14 items-center border-b border-white/10 bg-white text-[#0B2A4A] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        {!collapsed ? (
          <div className="flex items-center gap-2.5 truncate">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/vaibhav-logo.svg" alt="Vaibhav Silks" className="h-8 w-auto shrink-0" />
            <span className="truncate text-sm font-bold tracking-tight text-[#0B2A4A]">
              Vaibhav Silks
            </span>
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/images/vaibhav-logo.svg" alt="Vaibhav Silks" className="h-7 w-7 object-contain" />
        )}
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="admin-sidebar-scroll flex-1 space-y-5 overflow-y-auto px-2.5 py-4" aria-label="Admin navigation">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            {!collapsed && (
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-sky-200/70">
                {group.heading}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.key;
                const badgeVal = item.badgeKey ? badges[item.badgeKey] : 0;
                return (
                  <button
                    key={item.key}
                    type="button"
                    title={collapsed ? item.label : undefined}
                    onClick={() => {
                      onSelectTab(item.key);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-[var(--adm-radius)] px-2.5 py-2 text-xs font-medium transition ${
                      isActive
                        ? 'bg-[#0072BC] text-white shadow-sm'
                        : 'text-slate-100 hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && badgeVal > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-white/25 text-white'
                            : 'bg-white/15 text-sky-100'
                        }`}
                      >
                        {badgeVal}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="border-t border-white/10 px-4 py-3 text-xs">
          <p className="truncate font-semibold text-white">{userEmail || 'Admin'}</p>
          <p className="text-[11px] uppercase text-sky-200/75">{userRole || 'super_admin'}</p>
        </div>
      )}
    </div>
  );

  return (
    <div
      className="admin-shell flex min-h-screen w-full"
      style={
        sitePrimaryColor
          ? ({ '--adm-site-primary': sitePrimaryColor } as React.CSSProperties)
          : undefined
      }
    >
      <Toaster position="bottom-right" richColors />

      {/* Desktop Sticky Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-[#0B2A4A] bg-[#0B2A4A] transition-all duration-200 lg:block ${
          collapsed ? 'w-[68px]' : 'w-[264px]'
        }`}
      >
        {sidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 w-[264px] border-r border-[#0B2A4A] bg-[#0B2A4A]">
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--adm-border)] bg-[var(--adm-surface)]/95 px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--adm-border)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-[var(--adm-muted)] hover:bg-[var(--adm-surface-2)] hover:text-[var(--adm-text)] lg:inline-flex"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <span className="hidden h-5 w-px bg-[var(--adm-border)] lg:block" aria-hidden="true" />
            <span className="text-xs font-semibold text-[var(--adm-muted)]">
              Admin <span className="mx-1">/</span>
              <span className="text-[var(--adm-text)]">{activeItem?.label || 'Dashboard'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface-2)] px-3 text-xs text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-1.5 py-0.5 text-[10px] sm:inline">
                Ctrl K
              </kbd>
            </button>

            <Link
              href="/en"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] px-3 text-xs font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-2)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>

            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] px-3 text-xs font-semibold text-[var(--adm-text)] hover:bg-[var(--adm-surface-2)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Command Palette (Ctrl+K) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-24 p-4" onClick={() => setCmdOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-2xl"
          >
            <Command className="w-full">
              <Command.Input
                autoFocus
                placeholder="Jump to any admin screen..."
                className="w-full border-b border-[var(--adm-border)] bg-transparent px-4 py-3 text-sm text-[var(--adm-text)] outline-none"
              />
              <Command.List className="max-h-72 overflow-y-auto p-2">
                <Command.Empty className="py-6 text-center text-xs text-[var(--adm-muted)]">
                  No matching screen.
                </Command.Empty>
                {ADMIN_NAV_GROUPS.map((g) => (
                  <Command.Group key={g.heading} heading={g.heading} className="px-2 py-1 text-[10px] font-bold uppercase text-[var(--adm-muted)]">
                    {g.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Command.Item
                          key={item.key}
                          value={`${g.heading} ${item.label}`}
                          onSelect={() => {
                            onSelectTab(item.key);
                            setCmdOpen(false);
                          }}
                          className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[var(--adm-text)] aria-selected:bg-[var(--adm-primary)] aria-selected:text-white"
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{item.label}</span>
                        </Command.Item>
                      );
                    })}
                  </Command.Group>
                ))}
              </Command.List>
            </Command>
          </div>
        </div>
      )}
    </div>
  );
}
