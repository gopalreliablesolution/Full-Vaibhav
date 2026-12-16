'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/adminClient';
import { CmsLanguage } from '@/lib/cms';

interface SectionItem {
  id: string;
  type: string;
  order: number;
  visible: boolean;
  content: Record<string, unknown>;
  settings: Record<string, unknown>;
}

interface PageItem {
  _id: string;
  slug: string;
  title: Record<string, string>;
  status: 'draft' | 'published';
  sections: SectionItem[];
}

export function PageBuilderPanel({
  languages,
  onToast,
}: {
  languages: CmsLanguage[];
  onToast: (msg: string) => void;
}) {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selected, setSelected] = useState<PageItem | null>(null);
  const [activeLang, setActiveLang] = useState(languages[0]?.code || 'en');
  const [newSectionType, setNewSectionType] = useState('rich_text');

  const load = useCallback(async () => {
    const res = await adminFetch<{ items: PageItem[] }>('/admin/pages?limit=50');
    if (res.ok && res.data?.items) {
      setPages(res.data.items);
      if (!selected && res.data.items[0]) setSelected(res.data.items[0]);
    }
  }, [selected]);

  useEffect(() => {
    void load();
  }, [load]);

  function addSection() {
    if (!selected) return;
    const next: SectionItem = {
      id: `sec-${Date.now()}`,
      type: newSectionType,
      order: selected.sections.length + 1,
      visible: true,
      content: {},
      settings: {},
    };
    setSelected({ ...selected, sections: [...selected.sections, next] });
  }

  function moveSection(idx: number, dir: -1 | 1) {
    if (!selected) return;
    const arr = [...selected.sections];
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    setSelected({
      ...selected,
      sections: arr.map((s, i) => ({ ...s, order: i + 1 })),
    });
  }

  async function savePage() {
    if (!selected) return;
    const res = await adminFetch(`/admin/pages/${selected._id}`, {
      method: 'PUT',
      body: JSON.stringify(selected),
    });
    if (res.ok) {
      onToast('Page saved & revalidated');
      void load();
    } else {
      onToast(res.error || 'Failed to save page');
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pages</p>
        {pages.map((p) => (
          <button
            key={p._id}
            type="button"
            onClick={() => setSelected(p)}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium ${
              selected?._id === p._id ? 'bg-slate-900 text-white' : 'hover:bg-slate-100'
            }`}
          >
            <span>/{p.slug}</span>
            <span className="opacity-70">{p.status}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Page Builder: /{selected.slug}</h2>
              <div className="mt-2 flex gap-1.5">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setActiveLang(l.code)}
                    className={`rounded px-2 py-0.5 text-xs uppercase ${
                      activeLang === l.code ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {l.code}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selected.status}
                onChange={(e) =>
                  setSelected({ ...selected, status: e.target.value as 'draft' | 'published' })
                }
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
              <button
                type="button"
                onClick={() => void savePage()}
                className="rounded-lg bg-sky-700 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Save Page
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {selected.sections.map((sec, idx) => (
              <div key={sec.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-800">
                    #{idx + 1} • {sec.type}
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={sec.visible}
                        onChange={(e) => {
                          const next = [...selected.sections];
                          next[idx] = { ...sec, visible: e.target.checked };
                          setSelected({ ...selected, sections: next });
                        }}
                      />
                      Visible
                    </label>
                    <button type="button" onClick={() => moveSection(idx, -1)} className="px-1.5">
                      ↑
                    </button>
                    <button type="button" onClick={() => moveSection(idx, 1)} className="px-1.5">
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelected({
                          ...selected,
                          sections: selected.sections.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <textarea
                  rows={4}
                  defaultValue={JSON.stringify(sec.content, null, 2)}
                  onBlur={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      const next = [...selected.sections];
                      next[idx] = { ...sec, content: parsed };
                      setSelected({ ...selected, sections: next });
                    } catch {
                      onToast('Invalid section JSON');
                    }
                  }}
                  className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-xs"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 border-t border-slate-200 pt-4">
            <select
              value={newSectionType}
              onChange={(e) => setNewSectionType(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            >
              {[
                'hero',
                'rich_text',
                'stats',
                'category_grid',
                'finished_grid',
                'applications_grid',
                'faq',
                'cta_band',
                'contact_panel',
                'form_embed',
                'certifications',
              ].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addSection}
              className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold"
            >
              + Add Section
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
