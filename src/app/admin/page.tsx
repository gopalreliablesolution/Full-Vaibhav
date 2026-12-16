'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { FormBuilderPanel } from '@/components/admin/FormBuilderPanel';
import { PageBuilderPanel } from '@/components/admin/PageBuilderPanel';
import { SchemaCrudPanel } from '@/components/admin/SchemaCrudPanel';
import {
  MediaLibraryPanel,
  SecurityAndOpsPanel,
  SettingsPanel,
} from '@/components/admin/SettingsAndSecurityPanels';
import { SubmissionsCrmPanel } from '@/components/admin/SubmissionsCrmPanel';
import { adminFetch } from '@/lib/adminClient';
import { CmsLanguage } from '@/lib/cms';

type NavTab =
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

const NAV_ITEMS: Array<{ key: NavTab; label: string }> = [
  { key: 'overview', label: 'Dashboard' },
  { key: 'submissions', label: 'Enquiries CRM' },
  { key: 'pages', label: 'Page Builder' },
  { key: 'categories', label: 'Categories' },
  { key: 'products', label: 'Products' },
  { key: 'finished-products', label: 'Finished Lines' },
  { key: 'applications', label: 'Applications' },
  { key: 'attributes', label: 'Attributes' },
  { key: 'forms', label: 'Form Builder' },
  { key: 'languages', label: 'Languages' },
  { key: 'translations', label: 'Translations' },
  { key: 'enquiry-statuses', label: 'Statuses' },
  { key: 'email-templates', label: 'Email Templates' },
  { key: 'email-rules', label: 'Email Rules' },
  { key: 'redirects', label: 'Redirects' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'roles', label: 'Roles & RBAC' },
  { key: 'media', label: 'Media Library' },
  { key: 'settings', label: 'Settings' },
  { key: 'security', label: 'Security & Ops' },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<NavTab>('overview');
  const [ready, setReady] = useState(false);
  const [languages, setLanguages] = useState<CmsLanguage[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  }, []);

  useEffect(() => {
    async function init() {
      const me = await adminFetch('/auth/me');
      if (!me.ok) {
        router.replace('/admin/login');
        return;
      }
      const [dash, langs] = await Promise.all([
        adminFetch<{ stats: Record<string, number> }>('/admin/dashboard'),
        adminFetch<{ items: CmsLanguage[] }>('/admin/languages?limit=50'),
      ]);
      if (dash.ok && dash.data?.stats) setStats(dash.data.stats);
      if (langs.ok && langs.data?.items) setLanguages(langs.data.items);
      setReady(true);
    }
    void init();
  }, [router]);

  async function signOut() {
    await adminFetch('/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading Admin Console...
      </div>
    );
  }

  const schemaResources = new Set([
    'categories',
    'products',
    'finished-products',
    'applications',
    'attributes',
    'languages',
    'translations',
    'enquiry-statuses',
    'email-templates',
    'email-rules',
    'redirects',
    'certifications',
    'roles',
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span className="text-sm font-bold tracking-wide text-slate-900">
            Dynamic CMS Admin
          </span>
          <button
            type="button"
            onClick={() => void signOut()}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Sign Out
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-12 lg:px-6">
        <aside className="space-y-1 rounded-xl border border-slate-200 bg-white p-3 lg:col-span-3">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                tab === item.key
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </aside>

        <main className="lg:col-span-9">
          {tab === 'overview' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Categories', val: stats.categories },
                { label: 'Products', val: stats.products },
                { label: 'Finished Lines', val: stats.finishedProducts },
                { label: 'Submissions', val: stats.submissions },
                { label: 'Failed Emails', val: stats.failedEmails },
                { label: 'Missing Translations', val: stats.missingTranslations },
                { label: 'SEO Issues', val: stats.seoIssues },
                { label: '404 Paths', val: stats.notFoundCount },
              ].map((c) => (
                <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">{c.label}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{c.val ?? 0}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'submissions' && <SubmissionsCrmPanel onToast={showToast} />}
          {tab === 'pages' && <PageBuilderPanel languages={languages} onToast={showToast} />}
          {tab === 'forms' && <FormBuilderPanel onToast={showToast} />}
          {tab === 'media' && <MediaLibraryPanel onToast={showToast} />}
          {tab === 'settings' && <SettingsPanel onToast={showToast} />}
          {tab === 'security' && <SecurityAndOpsPanel onToast={showToast} />}
          {schemaResources.has(tab) && (
            <SchemaCrudPanel resource={tab} languages={languages} onToast={showToast} />
          )}
        </main>
      </div>
    </div>
  );
}
