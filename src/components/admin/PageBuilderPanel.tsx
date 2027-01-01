'use client';

import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import * as Dialog from '@radix-ui/react-dialog';
import { ColumnDef } from '@tanstack/react-table';
import {
  ArrowLeft,
  Award,
  BarChart3,
  CheckSquare,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileText,
  FolderTree,
  Globe,
  GripVertical,
  HelpCircle,
  Layers,
  MapPin,
  Megaphone,
  Monitor,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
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
import { RepeaterField, SlugField } from '@/components/admin/ui/FieldControls';
import { LinkPicker } from '@/components/admin/ui/LinkPicker';
import { LocalizedField } from '@/components/admin/ui/LocalizedField';
import { MediaPicker } from '@/components/admin/ui/MediaPicker';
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
  _id?: string;
  slug: string;
  title: Record<string, string>;
  status: 'draft' | 'published';
  sections: SectionItem[];
  seo?: {
    title?: Record<string, string>;
    description?: Record<string, string>;
    ogImage?: string;
    noIndex?: boolean;
  };
}

const SECTION_CATALOG = [
  { type: 'hero', name: 'Hero Banner', desc: 'Headline, subtitle, dual CTAs & background image', icon: Sparkles },
  { type: 'rich_text', name: 'Rich Text Block', desc: 'Eyebrow, heading & formatted body copy', icon: FileText },
  { type: 'stats', name: 'Stats & Counters', desc: '4-column credibility metrics strip', icon: BarChart3 },
  { type: 'category_grid', name: 'Fabric Categories Grid', desc: 'Dynamic grid of published fabric categories', icon: FolderTree },
  { type: 'finished_grid', name: 'Finished Products Grid', desc: 'Dynamic grid of finished textile lines', icon: Layers },
  { type: 'applications_grid', name: 'Applications & Markets', desc: 'Garment sectors and regional export cards', icon: Globe },
  { type: 'faq', name: 'FAQ Accordion', desc: 'Localized questions & answers repeater', icon: HelpCircle },
  { type: 'cta_band', name: 'CTA Banner', desc: 'Conversion band with button', icon: Megaphone },
  { type: 'contact_panel', name: 'Contact & Map', desc: 'Office address, phone, email & Google Map', icon: MapPin },
  { type: 'form_embed', name: 'Form Embed', desc: 'Embeds the active B2B enquiry form', icon: CheckSquare },
  { type: 'certifications', name: 'Certifications', desc: 'Verified accreditations strip', icon: Award },
];

function SortableSectionRow({
  sec,
  selected,
  onSelect,
  onToggleVis,
  onDuplicate,
  onDelete,
}: {
  sec: SectionItem;
  selected: boolean;
  onSelect: () => void;
  onToggleVis: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: sec.id });
  const meta = SECTION_CATALOG.find((s) => s.type === sec.type);
  const Icon = meta?.icon || FileText;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={onSelect}
      className={`group flex cursor-pointer items-center justify-between gap-2 rounded-[var(--adm-radius)] border px-2.5 py-2 text-xs transition ${
        selected
          ? 'border-[var(--adm-primary)] bg-[var(--adm-primary)]/10 font-semibold'
          : 'border-[var(--adm-border)] bg-[var(--adm-surface)] hover:bg-[var(--adm-surface-2)]'
      } ${!sec.visible ? 'opacity-50' : ''}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          aria-label="Drag section"
          className="cursor-grab text-[var(--adm-muted)]"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--adm-primary)]" />
        <span className="truncate">{meta?.name || sec.type}</span>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onToggleVis} title="Show/hide" className="p-0.5 text-[var(--adm-muted)]">
          {sec.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
        </button>
        <button type="button" onClick={onDuplicate} title="Duplicate" className="p-0.5 text-[var(--adm-muted)]">
          <Copy className="h-3 w-3" />
        </button>
        <button type="button" onClick={onDelete} title="Delete" className="p-0.5 text-red-500">
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

const SYSTEM_PAGE_SLUGS = new Set([
  'home',
  'about-us',
  'export',
  'contact-us',
  'catalogue',
  'fabrics',
  'finished-textile-products',
  'applications',
  'request-a-quote',
  'thank-you',
  'privacy-policy',
  'terms',
  '404',
]);

export function PageBuilderPanel({ languages }: { languages: CmsLanguage[] }) {
  const defaultLang = languages.find((l) => l.isDefault)?.code || languages[0]?.code || 'en';
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<PageItem | null>(null);
  const [history, setHistory] = useState<PageItem[]>([]);
  const [future, setFuture] = useState<PageItem[]>([]);
  const [selectedSecId, setSelectedSecId] = useState('');
  const [rightTab, setRightTab] = useState<'section' | 'seo' | 'settings'>('section');
  const [previewLang, setPreviewLang] = useState(defaultLang);
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advancedJson, setAdvancedJson] = useState('');
  const [deleteSecTarget, setDeleteSecTarget] = useState<SectionItem | null>(null);
  const [deletePageTarget, setDeletePageTarget] = useState<PageItem | null>(null);
  const [saving, setSaving] = useState(false);

  async function deletePage(target: PageItem) {
    if (!target._id) return;
    const res = await adminFetch(`/admin/pages/${target._id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success(`Deleted page /${target.slug}`);
      if (editing?._id === target._id) setEditing(null);
      setDeletePageTarget(null);
      void loadPages();
    } else {
      toast.error(res.error || 'Failed to delete page');
    }
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const loadPages = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<{ items: PageItem[] }>('/admin/pages?limit=100');
    if (res.ok && res.data?.items) setPages(res.data.items);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void adminFetch<{ items: PageItem[] }>('/admin/pages?limit=100').then((res) => {
      if (!active) return;
      if (res.ok && res.data?.items) setPages(res.data.items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  function commitChange(next: PageItem) {
    if (editing) {
      setHistory((h) => [...h.slice(-19), editing]);
      setFuture([]);
    }
    setEditing(next);
  }

  function undo() {
    if (!editing || history.length === 0) return;
    const prev = history[history.length - 1];
    setFuture((f) => [editing, ...f]);
    setHistory((h) => h.slice(0, -1));
    setEditing(prev);
  }

  function redo() {
    if (!editing || future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h, editing]);
    setFuture((f) => f.slice(1));
    setEditing(next);
  }

  function updateSectionContent(id: string, patch: Record<string, unknown>) {
    if (!editing) return;
    commitChange({
      ...editing,
      sections: editing.sections.map((s) =>
        s.id === id ? { ...s, content: { ...s.content, ...patch } } : s
      ),
    });
  }

  async function savePage() {
    if (!editing) return;
    setSaving(true);
    const isUpdate = Boolean(editing._id);
    const res = await adminFetch<{ item: PageItem }>(
      isUpdate ? `/admin/pages/${editing._id}` : '/admin/pages',
      { method: isUpdate ? 'PUT' : 'POST', body: JSON.stringify(editing) }
    );
    setSaving(false);
    if (res.ok && res.data?.item) {
      toast.success('Page saved & published cache revalidated');
      setEditing(res.data.item);
      void loadPages();
    } else {
      toast.error(res.error || 'Failed to save page');
    }
  }

  function onDragEnd(event: DragEndEvent) {
    if (!editing) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = editing.sections.findIndex((s) => s.id === active.id);
    const newIndex = editing.sections.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(editing.sections, oldIndex, newIndex).map((s, i) => ({
      ...s,
      order: i + 1,
    }));
    commitChange({ ...editing, sections: reordered });
  }

  // Pages List View
  if (!editing) {
    const cols: ColumnDef<PageItem, unknown>[] = [
      {
        accessorKey: 'slug',
        header: 'Slug',
        cell: ({ row }) => <span className="font-mono font-semibold">/{row.original.slug}</span>,
      },
      {
        id: 'title',
        header: 'Title',
        cell: ({ row }) => row.original.title?.[defaultLang] || '—',
      },
      {
        id: 'sections',
        header: 'Sections',
        cell: ({ row }) => <span>{row.original.sections?.length || 0}</span>,
      },
      {
        id: 'translations',
        header: 'Locales',
        cell: ({ row }) => <TranslationStatusChips languages={languages} values={row.original.title} />,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            color={row.original.status === 'published' ? '#15803d' : '#d97706'}
          />
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setEditing(row.original);
                setSelectedSecId(row.original.sections?.[0]?.id || '');
                setHistory([]);
                setFuture([]);
              }}
              className="font-semibold text-[var(--adm-primary)] hover:underline"
            >
              Open Builder
            </button>
            {row.original._id && !SYSTEM_PAGE_SLUGS.has(row.original.slug) && (
              <button
                type="button"
                onClick={() => setDeletePageTarget(row.original)}
                className="font-semibold text-red-600 hover:underline"
              >
                Delete
              </button>
            )}
          </div>
        ),
      },
    ];

    return (
      <div>
        <PageHeader
          title="Pages"
          description="Select any page to edit sections visually with live preview."
          actions={
            <button
              type="button"
              onClick={() => {
                const blank: PageItem = {
                  slug: `page-${Date.now().toString().slice(-4)}`,
                  title: { [defaultLang]: 'New Page' },
                  status: 'draft',
                  sections: [],
                };
                setEditing(blank);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              New Page
            </button>
          }
        />
        <DataTable data={pages} columns={cols} loading={loading} />
        <ConfirmDialog
          open={Boolean(deletePageTarget)}
          onOpenChange={(open) => !open && setDeletePageTarget(null)}
          title={deletePageTarget ? `Delete /${deletePageTarget.slug}?` : 'Delete Page?'}
          danger
          confirmLabel="Delete Page"
          description="This permanently deletes this page and all its sections."
          onConfirm={() => {
            if (deletePageTarget) void deletePage(deletePageTarget);
          }}
        />
      </div>
    );
  }

  const selectedSec = editing.sections.find((s) => s.id === selectedSecId) || null;
  const previewMaxW =
    device === 'mobile' ? 'max-w-sm' : device === 'tablet' ? 'max-w-xl' : 'max-w-full';

  return (
    <div className="space-y-4">
      <PageHeader
        title={`Page Builder: /${editing.slug}`}
        breadcrumbs={[
          { label: 'Pages', onClick: () => setEditing(null) },
          { label: `/${editing.slug}` },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex h-9 items-center gap-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={undo}
              title="Undo"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={redo}
              title="Redo"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] disabled:opacity-40"
            >
              <Redo2 className="h-4 w-4" />
            </button>
            <select
              value={editing.status}
              onChange={(e) =>
                commitChange({ ...editing, status: e.target.value as 'draft' | 'published' })
              }
              className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs font-semibold"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setAdvancedJson(JSON.stringify(editing.sections, null, 2));
                setAdvancedOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-semibold"
            >
              <Code2 className="h-3.5 w-3.5" />
              Advanced
            </button>
            {editing._id && !SYSTEM_PAGE_SLUGS.has(editing.slug) && (
              <button
                type="button"
                onClick={() => setDeletePageTarget(editing)}
                className="inline-flex h-9 items-center gap-1 rounded-[var(--adm-radius)] border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => void savePage()}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Page'}
            </button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left: Structure */}
        <div className="space-y-3 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--adm-muted)]">
              Structure
            </p>
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="inline-flex h-7 items-center gap-1 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-2.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3 w-3" />
              Add Section
            </button>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={editing.sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {editing.sections.map((sec) => (
                  <SortableSectionRow
                    key={sec.id}
                    sec={sec}
                    selected={selectedSecId === sec.id}
                    onSelect={() => {
                      setSelectedSecId(sec.id);
                      setRightTab('section');
                    }}
                    onToggleVis={() =>
                      commitChange({
                        ...editing,
                        sections: editing.sections.map((s) =>
                          s.id === sec.id ? { ...s, visible: !s.visible } : s
                        ),
                      })
                    }
                    onDuplicate={() => {
                      const clone: SectionItem = {
                        ...sec,
                        id: `sec-${Date.now()}`,
                        order: editing.sections.length + 1,
                      };
                      commitChange({ ...editing, sections: [...editing.sections, clone] });
                      setSelectedSecId(clone.id);
                    }}
                    onDelete={() => setDeleteSecTarget(sec)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        {/* Center: Interactive Live Preview */}
        <div className="space-y-3 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--adm-border)] pb-2.5">
            <div className="flex gap-1">
              {languages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setPreviewLang(l.code)}
                  className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                    previewLang === l.code
                      ? 'bg-[var(--adm-primary)] text-white'
                      : 'bg-[var(--adm-surface-2)] text-[var(--adm-muted)]'
                  }`}
                >
                  {l.code}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 text-[var(--adm-muted)]">
              <button type="button" onClick={() => setDevice('desktop')} aria-label="Desktop preview" className={`rounded p-1 ${device === 'desktop' ? 'bg-[var(--adm-surface-2)] text-[var(--adm-text)]' : ''}`}>
                <Monitor className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setDevice('tablet')} aria-label="Tablet preview" className={`rounded p-1 ${device === 'tablet' ? 'bg-[var(--adm-surface-2)] text-[var(--adm-text)]' : ''}`}>
                <Tablet className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setDevice('mobile')} aria-label="Mobile preview" className={`rounded p-1 ${device === 'mobile' ? 'bg-[var(--adm-surface-2)] text-[var(--adm-text)]' : ''}`}>
                <Smartphone className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className={`mx-auto space-y-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-bg)] p-4 ${previewMaxW}`}>
            {editing.sections.map((sec) => {
              if (!sec.visible) return null;
              const c = sec.content || {};
              const heading = ((c.heading as Record<string, string>)?.[previewLang] ||
                (c.heading as Record<string, string>)?.[defaultLang] ||
                sec.type) as string;
              const body = ((c.body as Record<string, string>)?.[previewLang] ||
                (c.subheading as Record<string, string>)?.[previewLang] ||
                '') as string;

              return (
                <div
                  key={sec.id}
                  onClick={() => {
                    setSelectedSecId(sec.id);
                    setRightTab('section');
                  }}
                  className={`cursor-pointer rounded-lg border p-4 transition ${
                    selectedSecId === sec.id
                      ? 'border-[var(--adm-primary)] bg-[var(--adm-surface)] ring-2 ring-[var(--adm-primary)]/20'
                      : 'border-[var(--adm-border)] bg-[var(--adm-surface)] hover:border-[var(--adm-muted)]'
                  }`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--adm-primary)]">
                    {sec.type}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[var(--adm-text)]">{heading}</p>
                  {body && (
                    <div
                      className="mt-1 line-clamp-3 text-xs text-[var(--adm-muted)]"
                      dangerouslySetInnerHTML={{ __html: body }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Typed Section & Page Editors */}
        <div className="space-y-4 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 lg:col-span-4">
          <div className="flex gap-1 border-b border-[var(--adm-border)] pb-2.5 text-xs font-semibold">
            {(['section', 'seo', 'settings'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRightTab(t)}
                className={`rounded-md px-3 py-1 capitalize ${
                  rightTab === t
                    ? 'bg-[var(--adm-primary)] text-white'
                    : 'text-[var(--adm-muted)] hover:bg-[var(--adm-surface-2)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {rightTab === 'settings' ? (
            <div className="space-y-4">
              <LocalizedField
                label="Page Title"
                value={editing.title}
                onChange={(title) => commitChange({ ...editing, title })}
                languages={languages}
              />
              {SYSTEM_PAGE_SLUGS.has(editing.slug) ? (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[var(--adm-text)]">Page Slug</label>
                  <input
                    type="text"
                    readOnly
                    value={editing.slug}
                    className="h-9 w-full cursor-not-allowed rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface-2)] px-3 font-mono text-xs text-[var(--adm-muted)]"
                  />
                  <p className="text-[11px] text-[var(--adm-muted)]">System page slug is locked.</p>
                </div>
              ) : (
                <SlugField
                  label="Page Slug"
                  value={editing.slug}
                  sourceText={editing.title?.[defaultLang]}
                  onChange={(slug) => commitChange({ ...editing, slug })}
                />
              )}
            </div>
          ) : rightTab === 'seo' ? (
            <div className="space-y-4">
              <LocalizedField
                label="SEO Meta Title"
                value={editing.seo?.title}
                onChange={(title) =>
                  commitChange({ ...editing, seo: { ...editing.seo, title } })
                }
                languages={languages}
              />
              <LocalizedField
                label="SEO Meta Description"
                value={editing.seo?.description}
                onChange={(description) =>
                  commitChange({ ...editing, seo: { ...editing.seo, description } })
                }
                languages={languages}
                multiline
              />
              <MediaPicker
                label="OG Share Image"
                value={editing.seo?.ogImage}
                onChange={(ogImage) =>
                  commitChange({ ...editing, seo: { ...editing.seo, ogImage } })
                }
              />
            </div>
          ) : !selectedSec ? (
            <p className="py-8 text-center text-xs text-[var(--adm-muted)]">
              Select a section from Structure or Preview.
            </p>
          ) : (
            <div className="space-y-4">
              {(selectedSec.type === 'hero' ||
                selectedSec.type === 'rich_text' ||
                selectedSec.type === 'cta_band' ||
                selectedSec.type === 'category_grid' ||
                selectedSec.type === 'finished_grid' ||
                selectedSec.type === 'applications_grid' ||
                selectedSec.type === 'faq') && (
                <>
                  {(selectedSec.type === 'hero' || selectedSec.type === 'rich_text') && (
                    <LocalizedField
                      label="Eyebrow"
                      value={selectedSec.content.eyebrow as Record<string, string>}
                      onChange={(eyebrow) => updateSectionContent(selectedSec.id, { eyebrow })}
                      languages={languages}
                    />
                  )}
                  <LocalizedField
                    label="Heading"
                    value={selectedSec.content.heading as Record<string, string>}
                    onChange={(heading) => updateSectionContent(selectedSec.id, { heading })}
                    languages={languages}
                  />
                  {(selectedSec.type === 'hero' ||
                    selectedSec.type === 'category_grid' ||
                    selectedSec.type === 'applications_grid') && (
                    <LocalizedField
                      label="Subheading"
                      value={selectedSec.content.subheading as Record<string, string>}
                      onChange={(subheading) => updateSectionContent(selectedSec.id, { subheading })}
                      languages={languages}
                      multiline
                    />
                  )}
                  {(selectedSec.type === 'rich_text' || selectedSec.type === 'cta_band') && (
                    <LocalizedField
                      label="Body Content"
                      value={selectedSec.content.body as Record<string, string>}
                      onChange={(body) => updateSectionContent(selectedSec.id, { body })}
                      languages={languages}
                      richText={selectedSec.type === 'rich_text'}
                      multiline={selectedSec.type === 'cta_band'}
                    />
                  )}
                  {selectedSec.type === 'hero' && (
                    <>
                      <MediaPicker
                        label="Background Image"
                        value={String(selectedSec.content.imageUrl || '')}
                        onChange={(imageUrl) => updateSectionContent(selectedSec.id, { imageUrl })}
                      />
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[var(--adm-text)]">
                          Background Video URL (.mp4)
                        </label>
                        <input
                          type="text"
                          placeholder="/videos/hero-video.mp4"
                          value={String(selectedSec.content.video || '')}
                          onChange={(e) => updateSectionContent(selectedSec.id, { video: e.target.value })}
                          className="h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs"
                        />
                      </div>
                      <MediaPicker
                        label="Video Poster Image"
                        value={String(selectedSec.content.poster || '')}
                        onChange={(poster) => updateSectionContent(selectedSec.id, { poster })}
                      />
                      <LocalizedField
                        label="Primary CTA Label"
                        value={selectedSec.content.primaryCtaLabel as Record<string, string>}
                        onChange={(primaryCtaLabel) =>
                          updateSectionContent(selectedSec.id, { primaryCtaLabel })
                        }
                        languages={languages}
                      />
                      <LinkPicker
                        label="Primary CTA Link"
                        value={String(selectedSec.content.primaryCtaHref || '')}
                        onChange={(primaryCtaHref) =>
                          updateSectionContent(selectedSec.id, { primaryCtaHref })
                        }
                      />
                    </>
                  )}
                  {selectedSec.type === 'cta_band' && (
                    <>
                      <LocalizedField
                        label="Button Label"
                        value={selectedSec.content.ctaLabel as Record<string, string>}
                        onChange={(ctaLabel) => updateSectionContent(selectedSec.id, { ctaLabel })}
                        languages={languages}
                      />
                      <LinkPicker
                        label="Button Link"
                        value={String(selectedSec.content.ctaHref || '')}
                        onChange={(ctaHref) => updateSectionContent(selectedSec.id, { ctaHref })}
                      />
                    </>
                  )}
                </>
              )}

              {selectedSec.type === 'stats' && (
                <RepeaterField
                  label="Stat Items"
                  items={((selectedSec.content.items as Array<{ _rid?: string; value: string; label: Record<string, string> }>) || []).map(
                    (it, idx) => ({ ...it, _rid: it._rid || `st-${idx}` })
                  )}
                  onChange={(items) => updateSectionContent(selectedSec.id, { items })}
                  createItem={() => ({ value: '100%', label: { [defaultLang]: 'New Stat' } })}
                  renderItem={(item, _idx, updateItem) => (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Value (e.g. 1990)"
                        value={item.value}
                        onChange={(e) => updateItem({ value: e.target.value })}
                        className="h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs font-bold"
                      />
                      <LocalizedField
                        label="Label"
                        value={item.label}
                        onChange={(label) => updateItem({ label })}
                        languages={languages}
                      />
                    </div>
                  )}
                />
              )}

              {selectedSec.type === 'faq' && (
                <RepeaterField
                  label="FAQ Items"
                  items={((selectedSec.content.items as Array<{ _rid?: string; q: Record<string, string>; a: Record<string, string> }>) || []).map(
                    (it, idx) => ({ ...it, _rid: it._rid || `fq-${idx}` })
                  )}
                  onChange={(items) => updateSectionContent(selectedSec.id, { items })}
                  createItem={() => ({ q: { [defaultLang]: 'Question?' }, a: { [defaultLang]: 'Answer.' } })}
                  renderItem={(item, _idx, updateItem) => (
                    <div className="space-y-2">
                      <LocalizedField
                        label="Question"
                        value={item.q}
                        onChange={(q) => updateItem({ q })}
                        languages={languages}
                      />
                      <LocalizedField
                        label="Answer"
                        value={item.a}
                        onChange={(a) => updateItem({ a })}
                        languages={languages}
                        multiline
                      />
                    </div>
                  )}
                />
              )}

              {(selectedSec.type === 'contact_panel' ||
                selectedSec.type === 'form_embed' ||
                selectedSec.type === 'certifications') && (
                <p className="rounded-lg border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3 text-xs text-[var(--adm-muted)]">
                  This section automatically pulls live data from Settings, Form Builder, or Certifications.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Section Gallery Modal */}
      <Dialog.Root open={galleryOpen} onOpenChange={setGalleryOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[1px]" />
          <Dialog.Content className="admin-shell fixed left-1/2 top-1/2 z-[60] max-h-[85vh] w-[92vw] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-[#e2e8f0] bg-white p-6 text-[#0f172a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--adm-border)] pb-3">
              <Dialog.Title className="text-base font-bold">Add Section</Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" aria-label="Close" className="p-1 text-[var(--adm-muted)]">
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SECTION_CATALOG.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      const next: SectionItem = {
                        id: `sec-${Date.now()}`,
                        type: item.type,
                        order: editing.sections.length + 1,
                        visible: true,
                        content: {},
                        settings: {},
                      };
                      commitChange({ ...editing, sections: [...editing.sections, next] });
                      setSelectedSecId(next.id);
                      setRightTab('section');
                      setGalleryOpen(false);
                    }}
                    className="flex flex-col items-start rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3.5 text-left transition hover:border-[var(--adm-primary)]"
                  >
                    <Icon className="h-5 w-5 text-[var(--adm-primary)]" />
                    <span className="mt-2 text-xs font-bold">{item.name}</span>
                    <span className="mt-1 text-[11px] text-[var(--adm-muted)]">{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Collapsed Advanced JSON Drawer */}
      <Drawer
        open={advancedOpen}
        onOpenChange={setAdvancedOpen}
        title="Advanced: Sections JSON"
        description="Import/export/debug only."
        footer={
          <button
            type="button"
            onClick={() => {
              try {
                const parsed = JSON.parse(advancedJson);
                if (!Array.isArray(parsed)) throw new Error('Must be an array');
                commitChange({ ...editing, sections: parsed });
                setAdvancedOpen(false);
                toast.success('Applied sections JSON');
              } catch {
                toast.error('Invalid JSON');
              }
            }}
            className="h-9 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
          >
            Apply JSON
          </button>
        }
      >
        <textarea
          rows={22}
          value={advancedJson}
          onChange={(e) => setAdvancedJson(e.target.value)}
          className="w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3 font-mono text-xs"
        />
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteSecTarget)}
        onOpenChange={(open) => !open && setDeleteSecTarget(null)}
        title="Delete Section?"
        danger
        confirmLabel="Delete Section"
        description="This removes the section from the page layout."
        onConfirm={() => {
          if (deleteSecTarget) {
            commitChange({
              ...editing,
              sections: editing.sections.filter((s) => s.id !== deleteSecTarget.id),
            });
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletePageTarget)}
        onOpenChange={(open) => !open && setDeletePageTarget(null)}
        title={deletePageTarget ? `Delete /${deletePageTarget.slug}?` : 'Delete Page?'}
        danger
        confirmLabel="Delete Page"
        description="This permanently deletes this page and all its sections."
        onConfirm={() => {
          if (deletePageTarget) void deletePage(deletePageTarget);
        }}
      />
    </div>
  );
}
