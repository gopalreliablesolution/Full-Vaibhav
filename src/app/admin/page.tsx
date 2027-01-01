'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminShell, AdminTabKey } from '@/components/admin/AdminShell';
import { DashboardPanel } from '@/components/admin/DashboardPanel';
import { FormBuilderPanel } from '@/components/admin/FormBuilderPanel';
import { NavigationBuilderPanel } from '@/components/admin/NavigationBuilderPanel';
import { PageBuilderPanel } from '@/components/admin/PageBuilderPanel';
import { RolesAndUsersPanel } from '@/components/admin/RolesAndUsersPanel';
import { SchemaCrudPanel } from '@/components/admin/SchemaCrudPanel';
import {
  MediaLibraryPanel,
  SecurityAndOpsPanel,
  SettingsPanel,
} from '@/components/admin/SettingsAndSecurityPanels';
import { SubmissionsCrmPanel } from '@/components/admin/SubmissionsCrmPanel';
import { TranslationsGridPanel } from '@/components/admin/TranslationsGridPanel';
import { SkeletonBlock } from '@/components/admin/ui/AdminPrimitives';
import { adminFetch } from '@/lib/adminClient';
import { CmsLanguage } from '@/lib/cms';
import './admin-tokens.css';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTabKey>('overview');
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<{ email?: string; roleKey?: string } | null>(null);
  const [languages, setLanguages] = useState<CmsLanguage[]>([]);
  const [dashData, setDashData] = useState<{
    stats: Record<string, number>;
    submissionsByStatus?: Array<{ _id: string; count: number }>;
    recentAudit?: Array<{ _id: string; action: string; entity: string; userEmail?: string; createdAt: string }>;
  }>({ stats: {} });
  const [primaryColor, setPrimaryColor] = useState('');

  useEffect(() => {
    let active = true;
    async function init() {
      const me = await adminFetch<{ user: { email?: string; roleKey?: string } }>('/auth/me');
      if (!active) return;
      if (!me.ok) {
        router.replace('/admin/login');
        return;
      }
      setUser(me.data?.user || null);
      const [dash, langs, settings] = await Promise.all([
        adminFetch<typeof dashData>('/admin/dashboard'),
        adminFetch<{ items: CmsLanguage[] }>('/admin/languages?limit=50'),
        adminFetch<{ items: Array<{ key: string; value: unknown }> }>('/admin/settings'),
      ]);
      if (!active) return;
      if (dash.ok && dash.data) setDashData(dash.data);
      if (langs.ok && langs.data?.items) setLanguages(langs.data.items);
      if (settings.ok && settings.data?.items) {
        const themePrimary = settings.data.items.find((i) => i.key === 'theme.primary');
        if (typeof themePrimary?.value === 'string' && themePrimary.value) {
          setPrimaryColor(themePrimary.value);
        }
      }
      setReady(true);
    }
    void init();
    return () => {
      active = false;
    };
  }, [router]);

  async function signOut() {
    await adminFetch('/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
  }

  if (!ready) {
    return (
      <div className="admin-shell min-h-screen p-8">
        <SkeletonBlock rows={8} />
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
    'enquiry-statuses',
    'email-templates',
    'email-rules',
    'redirects',
    'certifications',
  ]);

  return (
    <AdminShell
      activeTab={tab}
      onSelectTab={setTab}
      userEmail={user?.email}
      userRole={user?.roleKey}
      badges={dashData.stats}
      sitePrimaryColor={primaryColor}
      onSignOut={() => void signOut()}
    >
      {tab === 'overview' && <DashboardPanel data={dashData} onNavigate={setTab} />}
      {tab === 'submissions' && <SubmissionsCrmPanel />}
      {tab === 'pages' && <PageBuilderPanel languages={languages} />}
      {tab === 'navigation' && <NavigationBuilderPanel languages={languages} />}
      {tab === 'forms' && <FormBuilderPanel languages={languages} />}
      {tab === 'translations' && <TranslationsGridPanel languages={languages} />}
      {tab === 'roles' && <RolesAndUsersPanel />}
      {tab === 'media' && <MediaLibraryPanel languages={languages} />}
      {tab === 'settings' && <SettingsPanel languages={languages} />}
      {tab === 'security' && <SecurityAndOpsPanel />}
      {schemaResources.has(tab) && (
        <SchemaCrudPanel key={tab} resource={tab} languages={languages} />
      )}
    </AdminShell>
  );
}
