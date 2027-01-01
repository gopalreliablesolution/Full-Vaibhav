'use client';

import { Copy, Languages, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { adminFetch } from '@/lib/adminClient';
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
  const [translating, setTranslating] = useState<string | null>(null);
  const currentLang = languages.find((l) => l.code === active) || languages[0];
  const map = value || {};
  const val = map[active] || '';
  const sourceRaw = map[defaultCode] || '';
  const sourcePlain = richText
    ? sourceRaw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    : sourceRaw.trim();
  const otherLangs = languages.filter((l) => l.code !== defaultCode);

  async function runTranslate(targetCode: string): Promise<string> {
    const res = await adminFetch<{ ok: boolean; text: string }>('/admin/translations/translate', {
      method: 'POST',
      body: JSON.stringify({ text: sourcePlain, source: defaultCode, target: targetCode }),
    });
    let text = res.ok && res.data?.text ? res.data.text : '';

    if (!text) {
      try {
        const gRes = await fetch(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
            defaultCode
          )}&tl=${encodeURIComponent(targetCode)}&dt=t&q=${encodeURIComponent(sourcePlain)}`
        );
        if (gRes.ok) {
          const gData = (await gRes.json()) as Array<Array<[string]>>;
          text = Array.isArray(gData?.[0])
            ? gData[0].map((p) => (Array.isArray(p) ? p[0] : '')).join('')
            : '';
        }
      } catch {
        // ignore
      }
    }

    if (!text) {
      try {
        const mmRes = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            sourcePlain
          )}&langpair=${encodeURIComponent(`${defaultCode}|${targetCode}`)}`
        );
        if (mmRes.ok) {
          const mmData = (await mmRes.json()) as { responseData?: { translatedText?: string } };
          text = mmData?.responseData?.translatedText || '';
        }
      } catch {
        // ignore
      }
    }

    if (!text) {
      throw new Error(res.error || `Failed to translate to ${targetCode.toUpperCase()}`);
    }
    return richText ? `<p>${text}</p>` : text;
  }

  async function handleTranslateSingle(targetCode: string) {
    if (!sourcePlain) {
      toast.error(`Please enter ${defaultCode.toUpperCase()} text first`);
      return;
    }
    setTranslating(targetCode);
    try {
      const translated = await runTranslate(targetCode);
      onChange({ ...map, [targetCode]: translated });
      toast.success(`Translated to ${targetCode.toUpperCase()}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Translation failed');
    } finally {
      setTranslating(null);
    }
  }

  async function handleTranslateAll() {
    if (!sourcePlain) {
      toast.error(`Please enter ${defaultCode.toUpperCase()} text first`);
      return;
    }
    setTranslating('all');
    try {
      const next = { ...map };
      for (const lang of otherLangs) {
        next[lang.code] = await runTranslate(lang.code);
      }
      onChange(next);
      toast.success(`Translated to ${otherLangs.map((l) => l.code.toUpperCase()).join(', ')}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Translation failed');
    } finally {
      setTranslating(null);
    }
  }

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

      {sourcePlain && otherLangs.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-3 text-[11px]">
          {active === defaultCode ? (
            <button
              type="button"
              disabled={translating !== null}
              onClick={() => void handleTranslateAll()}
              className="inline-flex items-center gap-1 font-semibold text-[var(--adm-primary)] hover:underline disabled:opacity-50"
            >
              {translating === 'all' ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Languages className="h-3 w-3" />
              )}
              Google Translate All ({otherLangs.map((l) => l.code.toUpperCase()).join(' / ')})
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onChange({ ...map, [active]: map[defaultCode] })}
                className="inline-flex items-center gap-1 text-[var(--adm-muted)] hover:text-[var(--adm-text)] hover:underline"
              >
                <Copy className="h-3 w-3" />
                Copy from {defaultCode.toUpperCase()}
              </button>
              <button
                type="button"
                disabled={translating !== null}
                onClick={() => void handleTranslateSingle(active)}
                className="inline-flex items-center gap-1 font-semibold text-[var(--adm-primary)] hover:underline disabled:opacity-50"
              >
                {translating === active ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Languages className="h-3 w-3" />
                )}
                Google Translate ({active.toUpperCase()})
              </button>
            </>
          )}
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
