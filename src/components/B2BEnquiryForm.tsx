'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { trackCmsEvent } from '@/components/AnalyticsScripts';
import { useCms } from '@/components/CmsProvider';
import { pickLoc, tr } from '@/lib/cms';
import { Locale } from '@/lib/i18n';

const inputClass =
  'mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[var(--vs-primary,#0072BC)] focus:outline-none focus:ring-2 focus:ring-[var(--vs-primary,#0072BC)]/20 sm:px-4 sm:py-3';

export function B2BEnquiryForm({
  locale,
  defaultProduct = '',
}: {
  locale: Locale;
  defaultProduct?: string;
}) {
  const router = useRouter();
  const { bootstrap } = useCms();
  const formDef = bootstrap?.enquiryForm;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const fields = [...(formDef?.fields || [])]
    .filter((f) => f.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (!formDef || fields.length === 0) return null;

  const submitLabel = pickLoc(formDef.submitLabel, locale) || tr(bootstrap?.translations, 'enquiry.submit') || 'Submit';
  const submittingLabel = tr(bootstrap?.translations, 'enquiry.submitting') || submitLabel;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    formData.set('language', locale);
    formData.set('formSlug', formDef!.slug || 'b2b-enquiry');
    if (file) formData.set('attachment', file);

    const rawApi = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
    const apiUrl = rawApi ? (rawApi.endsWith('/v1') ? rawApi : `${rawApi}/v1`) : '';
    if (!apiUrl) {
      setError('API endpoint not configured.');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch(`${apiUrl}/enquiries`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Please check all required fields and try again.');
        setSubmitting(false);
        return;
      }
      trackCmsEvent('generate_lead', { form: formDef!.slug || 'b2b-enquiry' });
      const target = formDef?.redirectUrl
        ? `${formDef.redirectUrl}${formDef.redirectUrl.includes('?') ? '&' : '?'}ref=${encodeURIComponent(data.referenceNumber)}`
        : `/${locale}/request-a-quote/thank-you?ref=${encodeURIComponent(data.referenceNumber)}`;
      router.push(target);
    } catch {
      setError('Unable to reach server. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8"
    >
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Honeypot */}
      <input type="text" name="honeypot" className="hidden" tabIndex={-1} autoComplete="off" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const fieldType = field.type as string;
          const label = pickLoc(field.label, locale);
          if (!label && fieldType !== 'divider') return null;
          const placeholder = pickLoc(field.placeholder, locale);
          const helpText = pickLoc(field.helpText, locale);
          const spanClass = field.width === 'full' ? 'sm:col-span-2' : '';
          const fieldId = `enquiry-${field.name}`;

          if (fieldType === 'divider') {
            return <hr key={field.id} className="my-2 border-[#E2E8F0] sm:col-span-2" />;
          }

          if (fieldType === 'heading') {
            return (
              <h2 key={field.id} className="pt-2 text-lg font-semibold text-[#0F172A] sm:col-span-2">
                {label}
              </h2>
            );
          }

          if (fieldType === 'checkbox') {
            return (
              <div key={field.id} className={spanClass}>
                <label htmlFor={fieldId} className="flex items-start gap-2.5 text-xs text-[#475569]">
                  <input
                    id={fieldId}
                    type="checkbox"
                    name={field.name}
                    value="true"
                    required={field.required}
                    className="mt-0.5 rounded border-[#CBD5E1]"
                  />
                  <span>
                    {label}
                    {field.required ? ' *' : ''}
                  </span>
                </label>
                {helpText && <p className="mt-1 text-xs text-[#64748B]">{helpText}</p>}
              </div>
            );
          }

          if (fieldType === 'file') {
            return (
              <div key={field.id} className={spanClass}>
                <label htmlFor={fieldId} className="block text-sm font-medium text-[#0F172A]">
                  {label}
                  {field.required ? ' *' : ''}
                </label>
                <input
                  id={fieldId}
                  type="file"
                  required={field.required}
                  accept={
                    field.validation?.allowedExtensions?.length
                      ? field.validation.allowedExtensions.join(',')
                      : '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx'
                  }
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="mt-2 block w-full text-xs text-[#475569]"
                />
                {helpText && <p className="mt-1 text-xs text-[#64748B]">{helpText}</p>}
              </div>
            );
          }

          if (fieldType === 'textarea') {
            return (
              <div key={field.id} className={spanClass}>
                <label htmlFor={fieldId} className="block text-sm font-medium text-[#0F172A]">
                  {label}
                  {field.required ? ' *' : ''}
                </label>
                <textarea
                  id={fieldId}
                  name={field.name}
                  rows={4}
                  required={field.required}
                  placeholder={placeholder}
                  className={inputClass}
                />
                {helpText && <p className="mt-1 text-xs text-[#64748B]">{helpText}</p>}
              </div>
            );
          }

          if (fieldType === 'select') {
            const opts = (field.options || [])
              .map((o) => ({ value: o.value, label: pickLoc(o.label, locale) || o.value }))
              .filter((o) => o.label);
            return (
              <div key={field.id} className={spanClass}>
                <label htmlFor={fieldId} className="block text-sm font-medium text-[#0F172A]">
                  {label}
                  {field.required ? ' *' : ''}
                </label>
                <select id={fieldId} name={field.name} required={field.required} className={inputClass}>
                  <option value="">{placeholder || '—'}</option>
                  {opts.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                {helpText && <p className="mt-1 text-xs text-[#64748B]">{helpText}</p>}
              </div>
            );
          }

          const isProductField =
            field.name === 'requiredFabricQuality' || field.name === 'product';
          const inputType =
            fieldType === 'email'
              ? 'email'
              : fieldType === 'tel' || fieldType === 'phone'
                ? 'tel'
                : fieldType === 'number'
                  ? 'number'
                  : fieldType === 'date'
                    ? 'date'
                    : fieldType === 'url'
                      ? 'url'
                      : 'text';

          return (
            <div key={field.id} className={spanClass}>
              <label htmlFor={fieldId} className="block text-sm font-medium text-[#0F172A]">
                {label}
                {field.required ? ' *' : ''}
              </label>
              <input
                id={fieldId}
                name={field.name}
                type={inputType}
                required={field.required}
                defaultValue={isProductField ? defaultProduct : undefined}
                placeholder={placeholder}
                minLength={field.validation?.minLength}
                maxLength={field.validation?.maxLength}
                className={inputClass}
              />
              {helpText && <p className="mt-1 text-xs text-[#64748B]">{helpText}</p>}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end border-t border-[#E2E8F0] pt-6">
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] shrink-0 rounded-lg bg-[var(--vs-primary,#0072BC)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 sm:px-8 sm:py-3.5 disabled:opacity-60"
        >
          {submitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
