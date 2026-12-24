'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Image as ImageIcon, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { adminFetch } from '@/lib/adminClient';
import { resolveMediaUrl } from '@/lib/cms';

interface MediaItem {
  _id: string;
  url: string;
  originalName: string;
  folder: string;
}

export function MediaPicker({
  label,
  value,
  onChange,
}: {
  label?: string;
  value?: string;
  onChange: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);

  async function openPicker() {
    setOpen(true);
    const res = await adminFetch<{ items: MediaItem[] }>('/admin/media');
    if (res.ok && res.data?.items) setItems(res.data.items);
  }

  async function uploadFile(file: File | null) {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'cms');
    const res = await adminFetch<{ item: MediaItem }>('/admin/media/upload', {
      method: 'POST',
      body: fd,
    });
    if (res.ok && res.data?.item) {
      toast.success('Uploaded image');
      onChange(res.data.item.url);
      setOpen(false);
    } else {
      toast.error(res.error || 'Upload failed');
    }
  }

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-semibold text-[var(--adm-text)]">{label}</label>}
      <div className="flex items-center gap-2">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolveMediaUrl(value)}
            alt=""
            className="h-10 w-14 rounded border border-[var(--adm-border)] object-cover"
          />
        ) : (
          <div className="flex h-10 w-14 items-center justify-center rounded border border-dashed border-[var(--adm-border)] text-[var(--adm-muted)]">
            <ImageIcon className="h-4 w-4" />
          </div>
        )}
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/... or URL"
          className="h-9 flex-1 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs text-[var(--adm-text)]"
        />
        <button
          type="button"
          onClick={() => void openPicker()}
          className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface-2)] px-3 text-xs font-semibold hover:bg-[var(--adm-border)]"
        >
          Choose
        </button>
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/50" />
          <Dialog.Content className="admin-shell fixed left-1/2 top-1/2 z-[60] flex max-h-[85vh] w-[92vw] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-[10px] border border-[#e2e8f0] bg-white p-5 text-[#0f172a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--adm-border)] pb-3">
              <Dialog.Title className="text-base font-bold">Select or Upload Media</Dialog.Title>
              <div className="flex items-center gap-2">
                <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-3 text-xs font-semibold text-white">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void uploadFile(e.target.files?.[0] || null)}
                  />
                </label>
                <Dialog.Close asChild>
                  <button type="button" aria-label="Close" className="p-1 text-[var(--adm-muted)]">
                    <X className="h-4 w-4" />
                  </button>
                </Dialog.Close>
              </div>
            </div>
            <div className="mt-4 grid flex-1 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
              {items.map((m) => (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => {
                    onChange(m.url);
                    setOpen(false);
                  }}
                  className="overflow-hidden rounded-lg border border-[var(--adm-border)] p-1.5 text-left hover:border-[var(--adm-primary)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveMediaUrl(m.url)}
                    alt={m.originalName}
                    className="aspect-video w-full rounded object-cover"
                  />
                  <p className="mt-1 truncate text-[11px]">{m.originalName}</p>
                </button>
              ))}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
