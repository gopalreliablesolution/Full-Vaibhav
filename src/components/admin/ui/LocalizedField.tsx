'use client';

import { Copy, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { CmsLanguage } from '@/lib/cms';
import { RichTextEditor } from './RichTextEditor';

export function LocalizedField({
  label,
  value,
  onChange,
  languages,
  multiline = false,
  richText = false,
  required = false,
  placeholder = '',
}: {
  label: string;
  value?: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
  languages: CmsLanguage[];
  multiline?: boolean;
  richText?: boolean;
  required?: boolean;
  placeholder?: string;
}) {
  const defaultCode = languages.find((l) => l.isDefault)?.code || languages[0]?.code || 'en';
  const [active, setActive] = useState(defaultCode);
  const currentLang = languages.find((l) => l.code === active) || languages[0];
  const map = value || {};
  const val = map[active] || '';

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[var(--adm-text)]">
          {label}
          {required && ' *'}
        </label>
        <div className="flex flex-wrap items-center gap-1">
          {languages.map((lang) => {
            const hasVal = Boolean(map[lang.code]?.trim());
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setActive(lang.code)}
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold uppercase transition ${
                  active === lang.code
                    ? 'bg-[var(--adm-primary)] text-[var(--adm-primary-fg)]'
                    : 'bg-[var(--adm-surface-2)] text-[var(--adm-muted)] hover:text-[var(--adm-text)]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasVal ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {lang.code}
              </button>
            );
          })}
        </div>
      </div>

      {active !== defaultCode && map[defaultCode] && (
        <div className="flex items-center justify-end gap-3 text-[11px]">
          <button
            type="button"
            onClick={() => onChange({ ...map, [active]: map[defaultCode] })}
            className="inline-flex items-center gap-1 text-[var(--adm-primary)] hover:underline"
          >
            <Copy className="h-3 w-3" />
            Copy from {defaultCode.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => toast.info('Auto-translate integration hook ready (connect provider in Settings)')}
            className="inline-flex items-center gap-1 text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
          >
            <Sparkles className="h-3 w-3" />
            Auto-translate
          </button>
        </div>
      )}

      {richText ? (
        <RichTextEditor
          value={val}
          dir={currentLang?.dir || 'ltr'}
          onChange={(html) => onChange({ ...map, [active]: html })}
        />
      ) : multiline ? (
        <textarea
          rows={3}
          dir={currentLang?.dir || 'ltr'}
          placeholder={placeholder}
          value={val}
          onChange={(e) => onChange({ ...map, [active]: e.target.value })}
          className="w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 py-2 text-sm text-[var(--adm-text)]"
        />
      ) : (
        <input
          type="text"
          dir={currentLang?.dir || 'ltr'}
          placeholder={placeholder}
          value={val}
          onChange={(e) => onChange({ ...map, [active]: e.target.value })}
          className="h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-sm text-[var(--adm-text)]"
        />
      )}
    </div>
  );
}
