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
import { GripVertical, Plus, Trash2, Wand2 } from 'lucide-react';
import { ReactNode } from 'react';

export function SlugField({
  label = 'URL Slug',
  value,
  sourceText,
  onChange,
}: {
  label?: string;
  value?: string;
  sourceText?: string;
  onChange: (slug: string) => void;
}) {
  function generate() {
    if (!sourceText) return;
    const slug = sourceText
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    onChange(slug);
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[var(--adm-text)]">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) =>
            onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-/]/g, '-'))
          }
          className="h-9 flex-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 font-mono text-xs text-[var(--adm-text)]"
        />
        {sourceText && (
          <button
            type="button"
            onClick={generate}
            className="inline-flex h-9 items-center gap-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface-2)] px-3 text-xs font-medium hover:bg-[var(--adm-border)]"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Auto
          </button>
        )}
      </div>
    </div>
  );
}

const COLOR_TOKENS = [
  { label: 'Brand Blue', value: '#0072BC' },
  { label: 'Deep Navy', value: '#0B2A4A' },
  { label: 'Brand Orange', value: '#E8821E' },
  { label: 'Emerald', value: '#0F766E' },
  { label: 'Slate', value: '#475569' },
  { label: 'Amber', value: '#D97706' },
  { label: 'Crimson', value: '#DC2626' },
];

export function ColorTokenPicker({
  label,
  value,
  onChange,
}: {
  label?: string;
  value?: string;
  onChange: (hex: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-semibold text-[var(--adm-text)]">{label}</label>}
      <div className="flex flex-wrap items-center gap-2">
        {COLOR_TOKENS.map((t) => (
          <button
            key={t.value}
            type="button"
            title={t.label}
            onClick={() => onChange(t.value)}
            className={`h-7 w-7 rounded-full border-2 transition ${
              value?.toLowerCase() === t.value.toLowerCase()
                ? 'scale-110 border-[var(--adm-text)]'
                : 'border-transparent'
            }`}
            style={{ backgroundColor: t.value }}
          />
        ))}
        <input
          type="color"
          value={value || '#0072BC'}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded border border-[var(--adm-border)] bg-transparent p-0.5"
        />
        <span className="font-mono text-xs text-[var(--adm-muted)]">{value || '#0072BC'}</span>
      </div>
    </div>
  );
}

function SortableRepeaterRow({
  id,
  onRemove,
  children,
}: {
  id: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-start gap-2 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface-2)]/60 p-3"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="mt-1 cursor-grab text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex-1 space-y-2">{children}</div>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove item"
        className="mt-1 text-red-500 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function RepeaterField<T extends object>({
  label,
  items,
  onChange,
  createItem,
  renderItem,
}: {
  label: string;
  items: T[];
  onChange: (next: T[]) => void;
  createItem: () => Omit<NoInfer<T>, '_rid'>;
  renderItem: (item: T, index: number, update: (patch: Partial<NoInfer<T>>) => void) => ReactNode;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const ids = items.map((it, idx) => String((it as { _rid?: string })._rid || `row-${idx}`));

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex !== -1 && newIndex !== -1) {
      onChange(arrayMove(items, oldIndex, newIndex));
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-[var(--adm-text)]">{label}</label>
        <button
          type="button"
          onClick={() => onChange([...items, { ...createItem(), _rid: `r-${Date.now()}-${items.length}` } as T])}
          className="inline-flex h-7 items-center gap-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs font-semibold hover:bg-[var(--adm-surface-2)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {items.map((item, idx) => (
              <SortableRepeaterRow
                key={ids[idx]}
                id={ids[idx]}
                onRemove={() => onChange(items.filter((_, i) => i !== idx))}
              >
                {renderItem(item, idx, (patch) =>
                  onChange(items.map((x, i) => (i === idx ? { ...x, ...patch } : x)))
                )}
              </SortableRepeaterRow>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
