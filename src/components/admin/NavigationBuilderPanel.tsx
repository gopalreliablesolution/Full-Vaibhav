'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader, SkeletonBlock } from '@/components/admin/ui/AdminPrimitives';
import { LinkPicker } from '@/components/admin/ui/LinkPicker';
import { LocalizedField } from '@/components/admin/ui/LocalizedField';
import { adminFetch } from '@/lib/adminClient';
import { CmsLanguage, NavItemNode } from '@/lib/cms';

interface NavDoc {
  _id?: string;
  location: 'header' | 'footer' | 'mobile';
  items: NavItemNode[];
  columns: Array<Record<string, unknown>>;
}

function makeItem(order: number, defaultLang: string): NavItemNode {
  return {
    id: `nav-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    label: { [defaultLang]: 'New Link' },
    href: '/',
    type: 'custom',
    openInNewTab: false,
    visible: true,
    order,
    children: [],
  };
}

export function NavigationBuilderPanel({ languages }: { languages: CmsLanguage[] }) {
  const defaultLang = languages.find((l) => l.isDefault)?.code || 'en';
  const [docs, setDocs] = useState<NavDoc[]>([]);
  const [location, setLocation] = useState<'header' | 'footer' | 'mobile'>('header');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<{ items: NavDoc[] }>('/admin/navigation?limit=10');
    if (res.ok && res.data?.items) {
      setDocs(res.data.items);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const activeDoc: NavDoc = docs.find((d) => d.location === location) || {
    location,
    items: [],
    columns: [],
  };

  function updateItems(nextItems: NavItemNode[]) {
    const normalized = nextItems.map((it, i) => ({ ...it, order: i + 1 }));
    setDocs((prev) => {
      const exists = prev.some((d) => d.location === location);
      if (!exists) return [...prev, { location, items: normalized, columns: [] }];
      return prev.map((d) => (d.location === location ? { ...d, items: normalized } : d));
    });
  }

  function moveItem(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= activeDoc.items.length) return;
    const copy = [...activeDoc.items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateItems(copy);
  }

  async function saveMenu() {
    setSaving(true);
    const payload = {
      location: activeDoc.location,
      items: activeDoc.items,
      columns: activeDoc.columns || [],
    };
    const res = activeDoc._id
      ? await adminFetch<{ item: NavDoc }>(`/admin/navigation/${activeDoc._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      : await adminFetch<{ item: NavDoc }>('/admin/navigation', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (res.ok && res.data?.item) {
      toast.success(`Saved ${location} navigation menu`);
      void load();
    } else {
      toast.error(res.error || 'Failed to save navigation menu');
    }
  }

  if (loading) return <SkeletonBlock rows={6} />;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Navigation Menus"
        description="Manage header, footer, and mobile menu links, labels, order, nesting, and visibility."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {(['header', 'footer', 'mobile'] as const).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocation(loc)}
                className={`h-9 rounded-[var(--adm-radius)] px-3 text-xs font-semibold capitalize transition ${
                  location === loc
                    ? 'bg-[var(--adm-primary)] text-white'
                    : 'border border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text)]'
                }`}
              >
                {loc} Menu
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                updateItems([...activeDoc.items, makeItem(activeDoc.items.length + 1, defaultLang)])
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Link
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void saveMenu()}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Menu'}
            </button>
          </div>
        }
      />

      <div className="space-y-4">
        {activeDoc.items.length === 0 ? (
          <div className="rounded-[var(--adm-radius-lg)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-surface)] p-8 text-center text-sm text-[var(--adm-muted)]">
            No items in {location} menu yet. Click <strong>Add Link</strong> to create one.
          </div>
        ) : (
          activeDoc.items.map((item, idx) => (
            <div
              key={item.id}
              className="space-y-3 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--adm-border)] pb-2.5">
                <span className="text-xs font-bold text-[var(--adm-text)]">
                  #{idx + 1} — {item.label?.[defaultLang] || item.href || 'Link'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                    className="rounded border border-[var(--adm-border)] p-1 disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === activeDoc.items.length - 1}
                    title="Move down"
                    className="rounded border border-[var(--adm-border)] p-1 disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...activeDoc.items];
                      next[idx] = { ...item, visible: item.visible === false };
                      updateItems(next);
                    }}
                    title={item.visible === false ? 'Show' : 'Hide'}
                    className="inline-flex h-7 items-center gap-1 rounded border border-[var(--adm-border)] px-2 text-xs"
                  >
                    {item.visible === false ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-amber-600" /> Hidden
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 text-emerald-600" /> Visible
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const children = [...(item.children || []), makeItem((item.children?.length || 0) + 1, defaultLang)];
                      const next = [...activeDoc.items];
                      next[idx] = { ...item, children };
                      updateItems(next);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded border border-[var(--adm-border)] px-2 text-xs font-semibold"
                  >
                    <Plus className="h-3 w-3" /> Sub-link
                  </button>
                  <button
                    type="button"
                    onClick={() => updateItems(activeDoc.items.filter((_, i) => i !== idx))}
                    className="inline-flex h-7 items-center rounded border border-red-200 bg-red-50 px-2 text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <LocalizedField
                  label="Link Label"
                  value={item.label}
                  onChange={(label) => {
                    const next = [...activeDoc.items];
                    next[idx] = { ...item, label };
                    updateItems(next);
                  }}
                  languages={languages}
                />
                <div className="space-y-2">
                  <LinkPicker
                    label="Target URL"
                    value={item.href}
                    onChange={(href) => {
                      const next = [...activeDoc.items];
                      next[idx] = { ...item, href };
                      updateItems(next);
                    }}
                  />
                  <label className="flex items-center gap-2 text-xs text-[var(--adm-muted)]">
                    <input
                      type="checkbox"
                      checked={Boolean(item.openInNewTab)}
                      onChange={(e) => {
                        const next = [...activeDoc.items];
                        next[idx] = { ...item, openInNewTab: e.target.checked };
                        updateItems(next);
                      }}
                    />
                    Open in new tab
                  </label>
                </div>
              </div>

              {(item.children || []).length > 0 && (
                <div className="ml-6 space-y-2 border-l-2 border-[var(--adm-border)] pl-4">
                  {(item.children || []).map((child, cIdx) => (
                    <div key={child.id} className="grid items-end gap-3 rounded-lg bg-[var(--adm-bg)] p-3 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <LocalizedField
                          label="Sub-link Label"
                          value={child.label}
                          onChange={(label) => {
                            const children = [...(item.children || [])];
                            children[cIdx] = { ...child, label };
                            const next = [...activeDoc.items];
                            next[idx] = { ...item, children };
                            updateItems(next);
                          }}
                          languages={languages}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <LinkPicker
                          label="Sub-link URL"
                          value={child.href}
                          onChange={(href) => {
                            const children = [...(item.children || [])];
                            children[cIdx] = { ...child, href };
                            const next = [...activeDoc.items];
                            next[idx] = { ...item, children };
                            updateItems(next);
                          }}
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() => {
                            const children = (item.children || []).filter((_, i) => i !== cIdx);
                            const next = [...activeDoc.items];
                            next[idx] = { ...item, children };
                            updateItems(next);
                          }}
                          className="inline-flex h-9 items-center rounded border border-red-200 bg-red-50 px-2.5 text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
