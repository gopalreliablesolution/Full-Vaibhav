'use client';

const INTERNAL_ROUTES = [
  { label: 'Home', value: '/' },
  { label: 'About Us', value: '/about-us' },
  { label: 'Fabrics Hub', value: '/fabrics' },
  { label: 'Finished Products', value: '/finished-textile-products' },
  { label: 'Applications & Markets', value: '/applications' },
  { label: 'Export', value: '/export' },
  { label: 'Contact Us', value: '/contact-us' },
  { label: 'Request a Quote', value: '/request-a-quote' },
  { label: 'Catalogue', value: '/catalogue' },
  { label: 'Privacy Policy', value: '/privacy-policy' },
  { label: 'Terms', value: '/terms' },
];

export function LinkPicker({
  label,
  value,
  onChange,
}: {
  label?: string;
  value?: string;
  onChange: (href: string) => void;
}) {
  const val = value || '';
  const isInternal = INTERNAL_ROUTES.some((r) => r.value === val);

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-semibold text-[var(--adm-text)]">{label}</label>}
      <div className="grid gap-2 sm:grid-cols-2">
        <select
          value={isInternal ? val : '__custom'}
          onChange={(e) => {
            if (e.target.value !== '__custom') onChange(e.target.value);
          }}
          className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-xs text-[var(--adm-text)]"
        >
          <option value="__custom">Custom / External / Anchor / Tel</option>
          {INTERNAL_ROUTES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label} ({r.value})
            </option>
          ))}
        </select>
        <input
          type="text"
          value={val}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/fabrics, #quote, https://..., tel:, mailto:"
          className="h-9 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 font-mono text-xs text-[var(--adm-text)]"
        />
      </div>
    </div>
  );
}
