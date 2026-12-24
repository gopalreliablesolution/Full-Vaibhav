'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Code2, Plus, Send } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  ConfirmDialog,
  Drawer,
  PageHeader,
  StatusBadge,
  TranslationStatusChips,
} from '@/components/admin/ui/AdminPrimitives';
import { DataTable } from '@/components/admin/ui/DataTable';
import {
  ColorTokenPicker,
  RepeaterField,
  SlugField,
} from '@/components/admin/ui/FieldControls';
import { LocalizedField } from '@/components/admin/ui/LocalizedField';
import { MediaPicker } from '@/components/admin/ui/MediaPicker';
import { adminFetch } from '@/lib/adminClient';
import { CmsLanguage, resolveMediaUrl } from '@/lib/cms';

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

interface AttrDef {
  _id: string;
  key: string;
  label: Record<string, string>;
  type: string;
  unit?: string;
}

export function SchemaCrudPanel({
  resource,
  languages,
}: {
  resource: string;
  languages: CmsLanguage[];
}) {
  const defaultLang = languages.find((l) => l.isDefault)?.code || languages[0]?.code || 'en';
  const [schema, setSchema] = useState<SchemaDef | null>(null);
  const [attrDefs, setAttrDefs] = useState<AttrDef[]>([]);
  const [categoryOpts, setCategoryOpts] = useState<Array<{ _id: string; slug: string; name: Record<string, string> }>>([]);
  const [applicationOpts, setApplicationOpts] = useState<Array<{ _id: string; slug: string; name: Record<string, string> }>>([]);
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [editorTab, setEditorTab] = useState<'content' | 'seo' | 'history' | 'advanced'>('content');
  const [versions, setVersions] = useState<
    Array<{ _id: string; version: number; createdAt: string; createdByEmail?: string }>
  >([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [testEmailTo, setTestEmailTo] = useState('');
  const [advancedJson, setAdvancedJson] = useState('');

  const load = useCallback(async () => {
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
    let active = true;
    const reqs: Array<Promise<unknown>> = [
      adminFetch<{ schema: SchemaDef }>(`/admin/schemas/${resource}`),
      adminFetch<{ items: Array<Record<string, unknown>>; pagination: { totalPages: number } }>(
        `/admin/${resource}?page=${page}&limit=20&q=${encodeURIComponent(q)}`
      ),
    ];
    if (resource === 'products') {
      reqs.push(adminFetch<{ items: AttrDef[] }>('/admin/attributes?limit=100'));
      reqs.push(adminFetch<{ items: Array<{ _id: string; slug: string; name: Record<string, string> }> }>('/admin/categories?limit=100'));
      reqs.push(adminFetch<{ items: Array<{ _id: string; slug: string; name: Record<string, string> }> }>('/admin/applications?limit=100'));
    }
    void Promise.all(reqs).then((results) => {
      if (!active) return;
      const sRes = results[0] as { ok: boolean; data: { schema?: SchemaDef } | null };
      const lRes = results[1] as {
        ok: boolean;
        data: { items?: Array<Record<string, unknown>>; pagination?: { totalPages: number } } | null;
      };
      const aRes = results[2] as { ok: boolean; data: { items?: AttrDef[] } | null } | undefined;
      const cRes = results[3] as { ok: boolean; data: { items?: Array<{ _id: string; slug: string; name: Record<string, string> }> } | null } | undefined;
      const appRes = results[4] as { ok: boolean; data: { items?: Array<{ _id: string; slug: string; name: Record<string, string> }> } | null } | undefined;
      if (sRes?.ok && sRes.data?.schema) setSchema(sRes.data.schema);
      if (lRes?.ok && lRes.data) {
        setItems(lRes.data.items || []);
        setTotalPages(lRes.data.pagination?.totalPages || 1);
      }
      if (aRes?.ok && aRes.data?.items) setAttrDefs(aRes.data.items);
      if (cRes?.ok && cRes.data?.items) setCategoryOpts(cRes.data.items);
      if (appRes?.ok && appRes.data?.items) setApplicationOpts(appRes.data.items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [resource, page, q]);

  async function handleSave() {
    if (!editing) return;
    const isUpdate = Boolean(editing._id);
    const path = isUpdate ? `/admin/${resource}/${editing._id}` : `/admin/${resource}`;
    const res = await adminFetch(path, {
      method: isUpdate ? 'PUT' : 'POST',
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      toast.success(isUpdate ? 'Updated successfully' : 'Created successfully');
      setEditing(null);
      void load();
    } else {
      toast.error(res.error || 'Save failed');
    }
  }

  async function handleBulk(action: 'publish' | 'unpublish' | 'delete') {
    if (selectedIds.length === 0) return;
    const res = await adminFetch(`/admin/${resource}/bulk`, {
      method: 'POST',
      body: JSON.stringify({ action, ids: selectedIds }),
    });
    if (res.ok) {
      toast.success(`Bulk ${action} complete`);
      setSelectedIds([]);
      void load();
    }
  }

  async function openEditor(item: Record<string, unknown>) {
    const initial = item._id
      ? { ...item }
      : {
          status: 'draft',
          order: items.length + 1,
          ...(resource === 'applications' ? { kind: 'application' } : {}),
          ...(resource === 'attributes' ? { type: 'text', filterable: true, showOnCard: true } : {}),
          ...item,
        };
    setEditing(initial);
    setAdvancedJson(JSON.stringify(initial, null, 2));
    setEditorTab('content');
    setVersions([]);
    if (item._id) {
      const vRes = await adminFetch<{ versions: typeof versions }>(
        `/admin/${resource}/${item._id}/versions`
      );
      if (vRes.ok && vRes.data?.versions) setVersions(vRes.data.versions);
    }
  }

  const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
    ...(resource === 'categories' || resource === 'products' || resource === 'finished-products' || resource === 'applications'
      ? [
          {
            id: 'thumb',
            header: 'Photo',
            cell: ({ row }: { row: { original: Record<string, unknown> } }) => {
              const imgs = row.original.images as Array<{ url: string }> | undefined;
              const url = String(row.original.heroImage || imgs?.[0]?.url || '');
              return url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resolveMediaUrl(url)}
                  alt=""
                  className="h-10 w-14 rounded border border-[var(--adm-border)] object-cover"
                />
              ) : (
                <div className="flex h-10 w-14 items-center justify-center rounded border border-dashed border-[var(--adm-border)] bg-[var(--adm-surface-2)] text-[10px] text-[var(--adm-muted)]">
                  No photo
                </div>
              );
            },
          },
        ]
      : []),
    {
      id: 'title',
      header: 'Name / Title',
      cell: ({ row }) => {
        const it = row.original;
        const n = (it.name || it.label || it.title) as Record<string, string> | string | undefined;
        const text =
          typeof n === 'string'
            ? n
            : n?.[defaultLang] || (n ? Object.values(n)[0] : '') || '—';
        return <span className="font-semibold text-[var(--adm-text)]">{text}</span>;
      },
    },
    {
      id: 'identifier',
      header: 'URL Slug / Key',
      cell: ({ row }) => {
        const it = row.original;
        return (
          <span className="rounded bg-[var(--adm-surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--adm-muted)]">
            {String(it.slug || it.key || it.code || it.fromPath || it._id)}
          </span>
        );
      },
    },
    ...(resource === 'categories' || resource === 'products' || resource === 'finished-products' || resource === 'applications'
      ? [
          {
            id: 'locales',
            header: 'Translations',
            cell: ({ row }: { row: { original: Record<string, unknown> } }) => (
              <TranslationStatusChips
                languages={languages}
                values={(row.original.name || row.original.label) as Record<string, string>}
              />
            ),
          },
        ]
      : []),
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const it = row.original;
        if (resource === 'enquiry-statuses') {
          const label = (it.label as Record<string, string>)?.[defaultLang] || String(it.key);
          return <StatusBadge label={label} color={String(it.color || '#0072BC')} />;
        }
        const st = String(
          it.status || (it.enabled !== undefined ? (it.enabled ? 'enabled' : 'disabled') : it.isActive === false ? 'inactive' : 'active')
        );
        return (
          <StatusBadge
            label={st}
            color={st === 'published' || st === 'enabled' || st === 'active' ? '#15803d' : '#d97706'}
          />
        );
      },
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const slug = String(row.original.slug || '');
        const status = String(row.original.status || '');
        let viewHref = '';
        if (status === 'published' && slug) {
          if (resource === 'categories') viewHref = `/en/fabrics/${slug}`;
          else if (resource === 'finished-products') viewHref = `/en/finished-textile-products/${slug}`;
          else if (resource === 'applications') viewHref = `/en/applications/${slug}`;
          else if (resource === 'products') viewHref = `/en/fabrics?q=${encodeURIComponent(slug)}`;
        }
        return (
          <div className="flex items-center justify-end gap-3">
            {viewHref && (
              <a
                href={viewHref}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-[var(--adm-muted)] hover:text-[var(--adm-primary)] hover:underline"
              >
                View
              </a>
            )}
            <button
              type="button"
              onClick={() => void openEditor(row.original)}
              className="font-semibold text-[var(--adm-primary)] hover:underline"
            >
              Edit
            </button>
          </div>
        );
      },
    },
  ];

  const displayTitle =
    schema?.title ||
    resource
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  return (
    <div className="space-y-4">
      <PageHeader
        title={displayTitle}
        description={`Manage ${displayTitle} with localized fields, media, and version history.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              placeholder="Search..."
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs"
            />
            <button
              type="button"
              onClick={() => void openEditor({})}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
          </div>
        }
      />

      <DataTable
        data={items}
        columns={columns}
        loading={loading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        emptyTitle={`No ${schema?.title || resource} yet`}
        emptyDescription="Click below to create your first entry."
        emptyAction={
          <button
            type="button"
            onClick={() => void openEditor({})}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Create First Item
          </button>
        }
        bulkBar={
          <>
            <button
              type="button"
              onClick={() => void handleBulk('publish')}
              className="h-7 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 font-semibold"
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => void handleBulk('unpublish')}
              className="h-7 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 font-semibold"
            >
              Draft
            </button>
            <button
              type="button"
              onClick={() => setBulkDeleteOpen(true)}
              className="h-7 rounded bg-red-600 px-2.5 font-semibold text-white"
            >
              Delete
            </button>
          </>
        }
      />

      {/* Full SaaS Drawer Editor */}
      <Drawer
        open={Boolean(editing && schema)}
        onOpenChange={(open) => !open && setEditing(null)}
        wide
        title={`${editing?._id ? 'Edit' : 'New'} ${schema?.title || ''}`}
        footer={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] px-4 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              className="h-9 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-5 text-xs font-semibold text-white"
            >
              Save Changes
            </button>
          </div>
        }
      >
        {editing && schema && (
          <div className="space-y-5">
            <div className="flex gap-1 border-b border-[var(--adm-border)] pb-2.5 text-xs font-semibold">
              {(['content', 'seo', 'history', 'advanced'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setEditorTab(t)}
                  className={`inline-flex items-center gap-1 rounded-md px-3 py-1 capitalize ${
                    editorTab === t
                      ? 'bg-[var(--adm-primary)] text-white'
                      : 'text-[var(--adm-muted)] hover:bg-[var(--adm-surface-2)]'
                  }`}
                >
                  {t === 'advanced' && <Code2 className="h-3 w-3" />}
                  {t}
                </button>
              ))}
            </div>

            {editorTab === 'content' && (
              <div className="space-y-4">
                {schema.fields.map((f) => {
                  const rawVal = editing[f.name];

                  // Specialized UI for Product dynamic attributes
                  if (resource === 'products' && f.name === 'attributes') {
                    const attrs = (rawVal as Record<string, unknown>) || {};
                    return (
                      <div key={f.name} className="space-y-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-bg)] p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-[var(--adm-muted)]">
                          Technical Attributes
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {attrDefs.map((def) => {
                            const presets: Record<string, string[]> = {
                              composition: ['100% Polyester', '100% Viscose / Rayon', 'Polyester / Viscose Blend', '100% Nylon', 'Lurex / Metallic Blend'],
                              finish: ['RFD (Ready for Dyeing)', 'Solid Dyed', 'Printed / Digital Print', 'RFD / Solid Dyed / Printed', 'Peached Finish'],
                              width: ['44 Inches (112 cm)', '54 Inches (137 cm)', '58 Inches (147 cm)', '60 Inches (152 cm)'],
                              packing: ['Export Roll Packing', 'Bale Packing', 'Custom Buyer Packing'],
                              moq: ['500 Meters / Colour', '1,000 Meters / Colour', '20ft / 40ft Container'],
                            };
                            const listId = `attr-preset-${def.key}`;
                            const opts = presets[def.key] || [];
                            return (
                              <div key={def.key}>
                                <label className="block text-xs font-semibold">
                                  {def.label?.[defaultLang] || def.key}
                                  {def.unit ? ` (${def.unit})` : ''}
                                </label>
                                <input
                                  type="text"
                                  list={opts.length > 0 ? listId : undefined}
                                  placeholder={opts[0] || `Enter ${def.label?.[defaultLang] || def.key}`}
                                  value={String(attrs[def.key] ?? '')}
                                  onChange={(e) =>
                                    setEditing((prev) => ({
                                      ...prev!,
                                      attributes: { ...attrs, [def.key]: e.target.value },
                                    }))
                                  }
                                  className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs"
                                />
                                {opts.length > 0 && (
                                  <datalist id={listId}>
                                    {opts.map((o) => (
                                      <option key={o} value={o} />
                                    ))}
                                  </datalist>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  // Specialized UI for Product Category picker
                  if (resource === 'products' && f.name === 'categories') {
                    const selected = Array.isArray(rawVal) ? String(rawVal[0] || '') : String(rawVal || '');
                    return (
                      <div key={f.name}>
                        <label className="block text-xs font-semibold">{f.label}</label>
                        <select
                          value={selected}
                          onChange={(e) =>
                            setEditing((prev) => ({
                              ...prev!,
                              categories: e.target.value ? [e.target.value] : [],
                            }))
                          }
                          className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-sm"
                        >
                          <option value="">-- Select Fabric Category --</option>
                          {categoryOpts.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                              {cat.name?.[defaultLang] || cat.slug}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  // Specialized UI for Product Applications / Markets multi-select
                  if (resource === 'products' && f.name === 'applications') {
                    const selectedApps = Array.isArray(rawVal) ? rawVal.map(String) : [];
                    return (
                      <div key={f.name}>
                        <label className="block text-xs font-semibold">{f.label}</label>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3">
                          {applicationOpts.map((app) => {
                            const activeApp = selectedApps.includes(app._id);
                            return (
                              <button
                                key={app._id}
                                type="button"
                                onClick={() => {
                                  const next = activeApp
                                    ? selectedApps.filter((id) => id !== app._id)
                                    : [...selectedApps, app._id];
                                  setEditing((prev) => ({ ...prev!, applications: next }));
                                }}
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                                  activeApp
                                    ? 'border-[var(--adm-primary)] bg-[var(--adm-primary)] text-white'
                                    : 'border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text)] hover:border-[var(--adm-primary)]'
                                }`}
                              >
                                {app.name?.[defaultLang] || app.slug}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  // Specialized UI for Product & Finished Product images gallery
                  if ((resource === 'products' || resource === 'finished-products') && f.name === 'images') {
                    const imgs = (rawVal as Array<{ _rid?: string; url: string; alt: Record<string, string>; kind?: string }>) || [];
                    return (
                      <RepeaterField
                        key={f.name}
                        label="Product Images"
                        items={imgs.map((im, idx) => ({ ...im, _rid: im._rid || `im-${idx}` }))}
                        onChange={(next) => setEditing((prev) => ({ ...prev!, images: next }))}
                        createItem={() => ({ url: '', alt: {}, kind: 'product' })}
                        renderItem={(im, _idx, updateIm) => (
                          <div className="space-y-2">
                            <MediaPicker
                              label="Image"
                              value={im.url}
                              onChange={(url) => updateIm({ url })}
                            />
                            <LocalizedField
                              label="Alt Text"
                              value={im.alt}
                              onChange={(alt) => updateIm({ alt })}
                              languages={languages}
                            />
                          </div>
                        )}
                      />
                    );
                  }

                  // Specialized UI for AttributeDefinition options
                  if (resource === 'attributes' && f.name === 'options') {
                    const opts = (rawVal as Array<{ _rid?: string; value: string; label: Record<string, string> }>) || [];
                    return (
                      <RepeaterField
                        key={f.name}
                        label="Attribute Options"
                        items={opts.map((o, idx) => ({ ...o, _rid: o._rid || `op-${idx}` }))}
                        onChange={(next) => setEditing((prev) => ({ ...prev!, options: next }))}
                        createItem={() => ({ value: '', label: {} })}
                        renderItem={(opt, _idx, updateOpt) => (
                          <div className="space-y-2">
                            <input
                              type="text"
                              placeholder="Option value"
                              value={opt.value}
                              onChange={(e) => updateOpt({ value: e.target.value })}
                              className="h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs"
                            />
                            <LocalizedField
                              label="Option Label"
                              value={opt.label}
                              onChange={(label) => updateOpt({ label })}
                              languages={languages}
                            />
                          </div>
                        )}
                      />
                    );
                  }

                  // Specialized UI for EmailRule recipients
                  if (resource === 'email-rules' && f.name === 'recipients') {
                    const recs = (rawVal as string[]) || [];
                    return (
                      <RepeaterField
                        key={f.name}
                        label="Recipient Emails"
                        items={recs.map((email, idx) => ({ _rid: `rec-${idx}`, email }))}
                        onChange={(next) =>
                          setEditing((prev) => ({ ...prev!, recipients: next.map((x) => x.email) }))
                        }
                        createItem={() => ({ email: '' })}
                        renderItem={(item, _idx, updateItem) => (
                          <input
                            type="email"
                            placeholder="sales@example.com"
                            value={item.email}
                            onChange={(e) => updateItem({ email: e.target.value })}
                            className="h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs"
                          />
                        )}
                      />
                    );
                  }

                  if (f.name === 'slug') {
                    const sourceObj = (editing.name || editing.title) as Record<string, string> | undefined;
                    return (
                      <SlugField
                        key={f.name}
                        label={f.label}
                        value={String(rawVal || '')}
                        sourceText={sourceObj?.[defaultLang]}
                        onChange={(val) => setEditing((prev) => ({ ...prev!, slug: val }))}
                      />
                    );
                  }

                  if (f.type === 'localized') {
                    const isRich =
                      f.name === 'description' || f.name === 'bodyHtml' || f.name === 'intro';
                    return (
                      <LocalizedField
                        key={f.name}
                        label={f.label}
                        value={(rawVal as Record<string, string>) || {}}
                        onChange={(next) => setEditing((prev) => ({ ...prev!, [f.name]: next }))}
                        languages={languages}
                        richText={isRich}
                      />
                    );
                  }

                  if (f.type === 'image') {
                    return (
                      <MediaPicker
                        key={f.name}
                        label={f.label}
                        value={String(rawVal || '')}
                        onChange={(val) => setEditing((prev) => ({ ...prev!, [f.name]: val }))}
                      />
                    );
                  }

                  if (f.type === 'color') {
                    return (
                      <ColorTokenPicker
                        key={f.name}
                        label={f.label}
                        value={String(rawVal || '')}
                        onChange={(val) => setEditing((prev) => ({ ...prev!, [f.name]: val }))}
                      />
                    );
                  }

                  if (f.type === 'boolean') {
                    return (
                      <label key={f.name} className="flex items-center gap-2 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={Boolean(rawVal)}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev!, [f.name]: e.target.checked }))
                          }
                        />
                        <span>{f.label}</span>
                      </label>
                    );
                  }

                  if (f.type === 'select') {
                    return (
                      <div key={f.name}>
                        <label className="block text-xs font-semibold">{f.label}</label>
                        <select
                          value={String(rawVal ?? f.options?.[0] ?? '')}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev!, [f.name]: e.target.value }))
                          }
                          className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-xs"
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

                  return (
                    <div key={f.name}>
                      <label className="block text-xs font-semibold">{f.label}</label>
                      <input
                        type={f.type === 'number' ? 'number' : 'text'}
                        value={String(rawVal ?? '')}
                        onChange={(e) =>
                          setEditing((prev) => ({
                            ...prev!,
                            [f.name]: f.type === 'number' ? Number(e.target.value) : e.target.value,
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-xs"
                      />
                    </div>
                  );
                })}

                {resource === 'email-templates' && editing.key ? (
                  <div className="rounded-lg border border-[var(--adm-border)] bg-[var(--adm-bg)] p-4">
                    <p className="text-xs font-bold">Send Test Email</p>
                    <p className="mt-1 text-[11px] text-[var(--adm-muted)]">
                      Variables: {'{{referenceNumber}}'}, {'{{companyName}}'}, {'{{contactPerson}}'}, {'{{requiredFabricQuality}}'}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="email"
                        placeholder="recipient@example.com"
                        value={testEmailTo}
                        onChange={(e) => setTestEmailTo(e.target.value)}
                        className="h-8 flex-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await adminFetch<{ ok: boolean; error?: string }>(
                            `/admin/email-templates/${editing.key}/test`,
                            {
                              method: 'POST',
                              body: JSON.stringify({
                                to: testEmailTo,
                                locale: defaultLang,
                                variables: {
                                  referenceNumber: 'VS-TEST-001',
                                  companyName: 'Test Textile Importers',
                                  contactPerson: 'Demo Buyer',
                                  requiredFabricQuality: 'Japanese Satin Crepe',
                                },
                              }),
                            }
                          );
                          if (res.ok && res.data?.ok) toast.success('Test email sent');
                          else toast.error(res.data?.error || res.error || 'SMTP not configured');
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded bg-[var(--adm-primary)] px-3 text-xs font-semibold text-white"
                      >
                        <Send className="h-3 w-3" />
                        Send Test
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {editorTab === 'seo' && (
              <div className="space-y-4">
                <LocalizedField
                  label="SEO Title"
                  value={((editing.seo as Record<string, unknown>)?.title as Record<string, string>) || {}}
                  onChange={(title) =>
                    setEditing((prev) => ({
                      ...prev!,
                      seo: { ...((prev?.seo as Record<string, unknown>) || {}), title },
                    }))
                  }
                  languages={languages}
                />
                <LocalizedField
                  label="SEO Description"
                  value={((editing.seo as Record<string, unknown>)?.description as Record<string, string>) || {}}
                  onChange={(description) =>
                    setEditing((prev) => ({
                      ...prev!,
                      seo: { ...((prev?.seo as Record<string, unknown>) || {}), description },
                    }))
                  }
                  languages={languages}
                  multiline
                />
              </div>
            )}

            {editorTab === 'history' && (
              <div className="space-y-2">
                {versions.length === 0 ? (
                  <p className="text-xs text-[var(--adm-muted)]">No previous versions yet.</p>
                ) : (
                  versions.map((v) => (
                    <div
                      key={v._id}
                      className="flex items-center justify-between rounded-lg border border-[var(--adm-border)] p-3 text-xs"
                    >
                      <span>
                        <strong>v{v.version}</strong> • {new Date(v.createdAt).toLocaleString()} ({v.createdByEmail || 'system'})
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await adminFetch(`/admin/${resource}/${editing._id}/restore/${v._id}`, {
                            method: 'POST',
                          });
                          if (r.ok) {
                            toast.success('Version restored');
                            setEditing(null);
                            void load();
                          }
                        }}
                        className="font-semibold text-[var(--adm-primary)] hover:underline"
                      >
                        Restore
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {editorTab === 'advanced' && (
              <div className="space-y-3">
                <p className="text-xs text-[var(--adm-muted)]">
                  Raw JSON inspection for debugging or bulk paste.
                </p>
                <textarea
                  rows={18}
                  value={advancedJson}
                  onChange={(e) => setAdvancedJson(e.target.value)}
                  className="w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const parsed = JSON.parse(advancedJson);
                      setEditing(parsed);
                      setEditorTab('content');
                      toast.success('Applied JSON');
                    } catch {
                      toast.error('Invalid JSON');
                    }
                  }}
                  className="h-8 rounded bg-[var(--adm-primary)] px-3 text-xs font-semibold text-white"
                >
                  Apply JSON
                </button>
              </div>
            )}
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title="Delete Selected Items?"
        danger
        confirmLabel="Delete"
        description={`This will permanently delete ${selectedIds.length} selected items.`}
        onConfirm={() => void handleBulk('delete')}
      />
    </div>
  );
}
