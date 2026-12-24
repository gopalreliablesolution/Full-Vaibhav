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
import {
  AlignLeft,
  Calendar,
  CheckSquare,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileUp,
  Globe,
  GripVertical,
  Hash,
  Heading,
  Link as LinkIcon,
  List,
  Mail,
  Monitor,
  Phone,
  Plus,
  Save,
  Smartphone,
  SplitSquareHorizontal,
  Tablet,
  Trash2,
  Type,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog, Drawer, PageHeader } from '@/components/admin/ui/AdminPrimitives';
import { RepeaterField, SlugField } from '@/components/admin/ui/FieldControls';
import { LinkPicker } from '@/components/admin/ui/LinkPicker';
import { LocalizedField } from '@/components/admin/ui/LocalizedField';
import { adminFetch } from '@/lib/adminClient';
import { CmsLanguage } from '@/lib/cms';

interface FormFieldOption {
  _rid?: string;
  value: string;
  label: Record<string, string>;
}

interface FormFieldItem {
  id: string;
  name: string;
  type: string;
  label: Record<string, string>;
  placeholder?: Record<string, string>;
  helpText?: Record<string, string>;
  required: boolean;
  width?: 'full' | 'half' | 'third';
  order: number;
  visible: boolean;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    patternMessage?: Record<string, string>;
    maxFileMb?: number;
    allowedExtensions?: string[];
  };
  options?: FormFieldOption[];
  conditional?: {
    field: string;
    operator?: 'equals' | 'not_equals' | 'contains' | 'filled';
    equals: string;
  } | null;
}

interface FormDef {
  _id?: string;
  slug: string;
  name: Record<string, string>;
  description: Record<string, string>;
  submitLabel: Record<string, string>;
  successMessage: Record<string, string>;
  redirectUrl: string;
  fields: FormFieldItem[];
  isActive: boolean;
}

const FIELD_PALETTE = [
  { type: 'text', label: 'Short Text', icon: Type },
  { type: 'textarea', label: 'Long Text', icon: AlignLeft },
  { type: 'email', label: 'Email', icon: Mail },
  { type: 'tel', label: 'Phone', icon: Phone },
  { type: 'number', label: 'Number', icon: Hash },
  { type: 'url', label: 'URL', icon: LinkIcon },
  { type: 'date', label: 'Date', icon: Calendar },
  { type: 'select', label: 'Dropdown Select', icon: List },
  { type: 'multiselect', label: 'Multi-Select', icon: List },
  { type: 'radio', label: 'Radio Group', icon: CheckSquare },
  { type: 'checkbox', label: 'Checkbox', icon: CheckSquare },
  { type: 'checkbox_group', label: 'Checkbox Group', icon: CheckSquare },
  { type: 'country', label: 'Country', icon: Globe },
  { type: 'file', label: 'File Upload', icon: FileUp },
  { type: 'heading', label: 'Section Heading', icon: Heading },
  { type: 'paragraph', label: 'Help Text', icon: AlignLeft },
  { type: 'divider', label: 'Divider', icon: SplitSquareHorizontal },
];

function SortableCanvasField({
  field,
  selected,
  previewLang,
  defaultLang,
  onSelect,
  onToggleHide,
  onDuplicate,
  onDelete,
}: {
  field: FormFieldItem;
  selected: boolean;
  previewLang: string;
  defaultLang: string;
  onSelect: () => void;
  onToggleHide: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: field.id });
  const label = field.label?.[previewLang] || field.label?.[defaultLang] || field.name;
  const colSpan =
    field.width === 'full' || ['textarea', 'checkbox', 'heading', 'paragraph', 'divider', 'file'].includes(field.type)
      ? 'sm:col-span-6'
      : field.width === 'third'
        ? 'sm:col-span-2'
        : 'sm:col-span-3';

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={onSelect}
      className={`group relative cursor-pointer rounded-[var(--adm-radius)] border p-3 transition ${colSpan} ${
        selected
          ? 'border-[var(--adm-primary)] bg-[var(--adm-primary)]/5 ring-2 ring-[var(--adm-primary)]/20'
          : 'border-[var(--adm-border)] bg-[var(--adm-surface)] hover:border-[var(--adm-muted)]'
      } ${!field.visible ? 'opacity-50' : ''}`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label="Reorder field"
            onClick={(e) => e.stopPropagation()}
            className="cursor-grab text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
          <span className="text-xs font-semibold text-[var(--adm-text)]">
            {label}
            {field.required && <span className="text-red-500"> *</span>}
          </span>
        </div>

        <div
          className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <button type="button" onClick={onDuplicate} title="Duplicate" className="p-1 text-[var(--adm-muted)] hover:text-[var(--adm-text)]">
            <Copy className="h-3 w-3" />
          </button>
          <button type="button" onClick={onToggleHide} title="Toggle visibility" className="p-1 text-[var(--adm-muted)] hover:text-[var(--adm-text)]">
            {field.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          </button>
          <button type="button" onClick={onDelete} title="Remove" className="p-1 text-red-500 hover:text-red-600">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {field.type === 'divider' ? (
        <hr className="border-[var(--adm-border)]" />
      ) : field.type === 'heading' ? (
        <p className="text-sm font-bold text-[var(--adm-text)]">{label}</p>
      ) : field.type === 'textarea' ? (
        <div className="h-14 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 py-1.5 text-[11px] text-[var(--adm-muted)]">
          {field.placeholder?.[previewLang] || field.type}
        </div>
      ) : field.type === 'checkbox' ? (
        <div className="flex items-center gap-2 text-xs text-[var(--adm-muted)]">
          <input type="checkbox" disabled />
          <span>{label}</span>
        </div>
      ) : (
        <div className="flex h-8 items-center justify-between rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 text-[11px] text-[var(--adm-muted)]">
          <span>{field.placeholder?.[previewLang] || field.type}</span>
          <span className="font-mono text-[10px] opacity-70">{field.name}</span>
        </div>
      )}
    </div>
  );
}

export function FormBuilderPanel({ languages }: { languages: CmsLanguage[] }) {
  const defaultLang = languages.find((l) => l.isDefault)?.code || languages[0]?.code || 'en';
  const [forms, setForms] = useState<FormDef[]>([]);
  const [form, setForm] = useState<FormDef | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string>('');
  const [propTab, setPropTab] = useState<'general' | 'validation' | 'options' | 'logic' | 'settings'>('general');
  const [paletteSearch, setPaletteSearch] = useState('');
  const [previewLang, setPreviewLang] = useState(defaultLang);
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advancedJson, setAdvancedJson] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<FormFieldItem | null>(null);
  const idSeq = useRef(1);
  const nextId = (prefix: string) => `${prefix}-${idSeq.current++}`;

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  useEffect(() => {
    let active = true;
    void adminFetch<{ items: FormDef[] }>('/admin/forms?limit=50').then((res) => {
      if (!active || !res.ok || !res.data?.items) return;
      setForms(res.data.items);
      if (res.data.items[0]) {
        setForm(res.data.items[0]);
        setSelectedFieldId(res.data.items[0].fields?.[0]?.id || '');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedField = form?.fields.find((f) => f.id === selectedFieldId) || null;

  function updateForm(patch: Partial<FormDef>) {
    if (!form) return;
    setForm({ ...form, ...patch });
    setDirty(true);
  }

  function updateField(id: string, patch: Partial<FormFieldItem>) {
    if (!form) return;
    updateForm({
      fields: form.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    });
  }

  function addField(type: string, label: string) {
    if (!form) return;
    const idx = form.fields.length + 1;
    const baseName = `${type}_${idx}`;
    const newField: FormFieldItem = {
      id: nextId('f'),
      name: baseName,
      type,
      label: { [defaultLang]: label },
      placeholder: {},
      helpText: {},
      required: false,
      width: ['textarea', 'checkbox', 'file', 'heading', 'paragraph', 'divider'].includes(type) ? 'full' : 'half',
      order: idx,
      visible: true,
      options: ['select', 'multiselect', 'radio', 'checkbox_group'].includes(type)
        ? [{ _rid: 'o1', value: 'option_1', label: { [defaultLang]: 'Option 1' } }]
        : undefined,
    };
    updateForm({ fields: [...form.fields, newField] });
    setSelectedFieldId(newField.id);
    setPropTab('general');
  }

  function onDragEnd(event: DragEndEvent) {
    if (!form) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = form.fields.findIndex((f) => f.id === active.id);
    const newIndex = form.fields.findIndex((f) => f.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(form.fields, oldIndex, newIndex).map((f, i) => ({
      ...f,
      order: i + 1,
    }));
    updateForm({ fields: reordered });
  }

  async function saveForm() {
    if (!form) return;
    // Enforce unique field names
    const seen = new Set<string>();
    for (const f of form.fields) {
      if (!f.name.trim()) {
        toast.error('Every field must have an internal name');
        return;
      }
      if (seen.has(f.name)) {
        toast.error(`Duplicate field name: ${f.name}`);
        return;
      }
      seen.add(f.name);
    }

    setSaving(true);
    const isUpdate = Boolean(form._id);
    const res = await adminFetch<{ item: FormDef }>(
      isUpdate ? `/admin/forms/${form._id}` : '/admin/forms',
      { method: isUpdate ? 'PUT' : 'POST', body: JSON.stringify(form) }
    );
    setSaving(false);
    const savedItem = res.data?.item;
    if (res.ok && savedItem) {
      toast.success('Form saved');
      setDirty(false);
      setForm(savedItem);
      setForms((prev) =>
        isUpdate
          ? prev.map((x) => (x._id === savedItem._id ? savedItem : x))
          : [...prev, savedItem]
      );
    } else {
      toast.error(res.error || 'Failed to save form');
    }
  }

  function createNewForm() {
    const slug = `form-${Date.now().toString().slice(-4)}`;
    const blank: FormDef = {
      slug,
      name: { [defaultLang]: 'New Form' },
      description: {},
      submitLabel: { [defaultLang]: 'Submit' },
      successMessage: { [defaultLang]: 'Thank you for your submission.' },
      redirectUrl: '',
      fields: [],
      isActive: true,
    };
    setForm(blank);
    setSelectedFieldId('');
    setDirty(true);
  }

  const canvasMaxW =
    device === 'mobile' ? 'max-w-sm' : device === 'tablet' ? 'max-w-xl' : 'max-w-full';

  return (
    <div className="space-y-4">
      <PageHeader
        title="Visual Form Builder"
        description="Drag fields, configure validation & conditional logic, and publish forms without touching JSON."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select form"
              value={form?._id || '__new'}
              onChange={(e) => {
                const found = forms.find((f) => f._id === e.target.value);
                if (found) {
                  setForm(found);
                  setSelectedFieldId(found.fields?.[0]?.id || '');
                  setDirty(false);
                }
              }}
              className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-medium"
            >
              {forms.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name?.[defaultLang] || f.slug}
                </option>
              ))}
              {!form?._id && <option value="__new">New Unsaved Form</option>}
            </select>

            <button
              type="button"
              onClick={createNewForm}
              className="inline-flex h-9 items-center gap-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-semibold hover:bg-[var(--adm-surface-2)]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Form
            </button>

            <button
              type="button"
              onClick={() => {
                if (form) {
                  setAdvancedJson(JSON.stringify(form.fields, null, 2));
                  setAdvancedOpen(true);
                }
              }}
              className="inline-flex h-9 items-center gap-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-semibold hover:bg-[var(--adm-surface-2)]"
            >
              <Code2 className="h-3.5 w-3.5" />
              Advanced
            </button>

            <button
              type="button"
              disabled={saving || !form}
              onClick={() => void saveForm()}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white shadow-sm disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : dirty ? 'Save Changes *' : 'Saved'}
            </button>
          </div>
        }
      />

      {form && (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left Panel: Field Palette */}
          <div className="space-y-3 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--adm-muted)]">
              Add Fields
            </p>
            <input
              type="search"
              placeholder="Filter field types..."
              value={paletteSearch}
              onChange={(e) => setPaletteSearch(e.target.value)}
              className="h-8 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 text-xs"
            />
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {FIELD_PALETTE.filter((p) =>
                p.label.toLowerCase().includes(paletteSearch.toLowerCase())
              ).map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.type}
                    type="button"
                    onClick={() => addField(p.type, p.label)}
                    className="flex items-center gap-2 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 py-2 text-left text-xs font-medium text-[var(--adm-text)] transition hover:border-[var(--adm-primary)]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[var(--adm-primary)]" />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center Panel: Live Interactive Canvas */}
          <div className="space-y-3 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--adm-border)] pb-3">
              <div className="flex items-center gap-1">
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
                <button type="button" onClick={() => setDevice('desktop')} aria-label="Desktop view" className={`rounded p-1 ${device === 'desktop' ? 'bg-[var(--adm-surface-2)] text-[var(--adm-text)]' : ''}`}>
                  <Monitor className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setDevice('tablet')} aria-label="Tablet view" className={`rounded p-1 ${device === 'tablet' ? 'bg-[var(--adm-surface-2)] text-[var(--adm-text)]' : ''}`}>
                  <Tablet className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setDevice('mobile')} aria-label="Mobile view" className={`rounded p-1 ${device === 'mobile' ? 'bg-[var(--adm-surface-2)] text-[var(--adm-text)]' : ''}`}>
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className={`mx-auto transition-all ${canvasMaxW}`}>
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={form.fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                    {form.fields.map((field) => (
                      <SortableCanvasField
                        key={field.id}
                        field={field}
                        selected={selectedFieldId === field.id}
                        previewLang={previewLang}
                        defaultLang={defaultLang}
                        onSelect={() => {
                          setSelectedFieldId(field.id);
                          if (propTab === 'settings') setPropTab('general');
                        }}
                        onToggleHide={() => updateField(field.id, { visible: !field.visible })}
                        onDuplicate={() => {
                          const clone: FormFieldItem = {
                            ...field,
                            id: `f-${Date.now()}`,
                            name: `${field.name}_copy`,
                            order: form.fields.length + 1,
                          };
                          updateForm({ fields: [...form.fields, clone] });
                          setSelectedFieldId(clone.id);
                        }}
                        onDelete={() => setDeleteTarget(field)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          </div>

          {/* Right Panel: Properties & Form Settings */}
          <div className="space-y-4 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 lg:col-span-4">
            <div className="flex flex-wrap gap-1 border-b border-[var(--adm-border)] pb-2.5 text-[11px] font-semibold">
              {(['general', 'validation', 'options', 'logic', 'settings'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPropTab(t)}
                  className={`rounded-md px-2.5 py-1 capitalize ${
                    propTab === t
                      ? 'bg-[var(--adm-primary)] text-white'
                      : 'text-[var(--adm-muted)] hover:bg-[var(--adm-surface-2)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {propTab === 'settings' ? (
              <div className="space-y-4">
                <LocalizedField
                  label="Form Title"
                  value={form.name}
                  onChange={(name) => updateForm({ name })}
                  languages={languages}
                />
                <SlugField
                  label="Form Slug"
                  value={form.slug}
                  sourceText={form.name?.[defaultLang]}
                  onChange={(slug) => updateForm({ slug })}
                />
                <LocalizedField
                  label="Submit Button Label"
                  value={form.submitLabel}
                  onChange={(submitLabel) => updateForm({ submitLabel })}
                  languages={languages}
                />
                <LocalizedField
                  label="Success Message"
                  value={form.successMessage}
                  onChange={(successMessage) => updateForm({ successMessage })}
                  languages={languages}
                  multiline
                />
                <LinkPicker
                  label="Post-Submit Redirect URL (optional)"
                  value={form.redirectUrl}
                  onChange={(redirectUrl) => updateForm({ redirectUrl })}
                />
              </div>
            ) : !selectedField ? (
              <p className="py-8 text-center text-xs text-[var(--adm-muted)]">
                Click any field on the canvas to edit its properties.
              </p>
            ) : propTab === 'general' ? (
              <div className="space-y-4">
                <LocalizedField
                  label="Field Label"
                  value={selectedField.label}
                  onChange={(label) => updateField(selectedField.id, { label })}
                  languages={languages}
                  required
                />
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Internal Field Key</label>
                  <input
                    type="text"
                    value={selectedField.name}
                    onChange={(e) =>
                      updateField(selectedField.id, {
                        name: e.target.value.replace(/[^a-zA-Z0-9_]/g, ''),
                      })
                    }
                    className="h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 font-mono text-xs"
                  />
                </div>
                <LocalizedField
                  label="Placeholder"
                  value={selectedField.placeholder}
                  onChange={(placeholder) => updateField(selectedField.id, { placeholder })}
                  languages={languages}
                />
                <LocalizedField
                  label="Help Text"
                  value={selectedField.helpText}
                  onChange={(helpText) => updateField(selectedField.id, { helpText })}
                  languages={languages}
                />
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Column Width</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['full', 'half', 'third'] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => updateField(selectedField.id, { width: w })}
                        className={`h-8 rounded border text-xs font-semibold capitalize ${
                          (selectedField.width || 'half') === w
                            ? 'border-[var(--adm-primary)] bg-[var(--adm-primary)] text-white'
                            : 'border-[var(--adm-border)]'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : propTab === 'validation' ? (
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={selectedField.required}
                    onChange={(e) => updateField(selectedField.id, { required: e.target.checked })}
                  />
                  Required field
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold">Min Length</label>
                    <input
                      type="number"
                      value={selectedField.validation?.minLength ?? ''}
                      onChange={(e) =>
                        updateField(selectedField.id, {
                          validation: {
                            ...selectedField.validation,
                            minLength: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="mt-1 h-9 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Max Length</label>
                    <input
                      type="number"
                      value={selectedField.validation?.maxLength ?? ''}
                      onChange={(e) =>
                        updateField(selectedField.id, {
                          validation: {
                            ...selectedField.validation,
                            maxLength: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="mt-1 h-9 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Regex Pattern (optional)</label>
                  <input
                    type="text"
                    value={selectedField.validation?.pattern ?? ''}
                    onChange={(e) =>
                      updateField(selectedField.id, {
                        validation: { ...selectedField.validation, pattern: e.target.value || undefined },
                      })
                    }
                    className="mt-1 h-9 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 font-mono text-xs"
                  />
                </div>
              </div>
            ) : propTab === 'options' ? (
              <RepeaterField
                label="Field Options"
                items={(selectedField.options || []).map((o, idx) => ({ ...o, _rid: o._rid || `opt-${idx}` }))}
                onChange={(options) => updateField(selectedField.id, { options })}
                createItem={() => ({ value: `opt_${Date.now()}`, label: { [defaultLang]: 'New Option' } })}
                renderItem={(opt, _idx, updateOpt) => (
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Stored value"
                      value={opt.value}
                      onChange={(e) => updateOpt({ value: e.target.value })}
                      className="h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 font-mono text-xs"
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
            ) : (
              <div className="space-y-3">
                <label className="block text-xs font-semibold">Show this field only when:</label>
                <select
                  value={selectedField.conditional?.field || ''}
                  onChange={(e) =>
                    updateField(selectedField.id, {
                      conditional: e.target.value
                        ? { field: e.target.value, operator: 'equals', equals: selectedField.conditional?.equals || '' }
                        : null,
                    })
                  }
                  className="h-9 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 text-xs"
                >
                  <option value="">Always visible (no condition)</option>
                  {form.fields
                    .filter((f) => f.id !== selectedField.id)
                    .map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.label?.[defaultLang] || f.name}
                      </option>
                    ))}
                </select>
                {selectedField.conditional?.field && (
                  <input
                    type="text"
                    placeholder="Equals value..."
                    value={selectedField.conditional.equals}
                    onChange={(e) =>
                      updateField(selectedField.id, {
                        conditional: { ...selectedField.conditional!, equals: e.target.value },
                      })
                    }
                    className="h-9 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 text-xs"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Collapsed Advanced JSON Drawer */}
      <Drawer
        open={advancedOpen}
        onOpenChange={setAdvancedOpen}
        title="Advanced: Form Fields JSON"
        description="For import/export/debugging only. Validated before applying."
        footer={
          <button
            type="button"
            onClick={() => {
              try {
                const parsed = JSON.parse(advancedJson);
                if (!Array.isArray(parsed)) throw new Error('Must be an array');
                updateForm({ fields: parsed });
                setAdvancedOpen(false);
                toast.success('Applied JSON fields');
              } catch {
                toast.error('Invalid JSON array');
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
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove Form Field?"
        danger
        confirmLabel="Remove Field"
        description={`Removing "${deleteTarget?.name}" hides it from future submissions. Existing submission records remain intact.`}
        onConfirm={() => {
          if (deleteTarget && form) {
            updateForm({ fields: form.fields.filter((f) => f.id !== deleteTarget.id) });
            if (selectedFieldId === deleteTarget.id) setSelectedFieldId('');
          }
        }}
      />
    </div>
  );
}
