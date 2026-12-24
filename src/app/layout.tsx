import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { headers } from 'next/headers';
import { DEFAULT_LOCALE, isRtlLocale, isValidLocale } from '@/lib/i18n';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Vaibhav Silks | Woven Fabric Manufacturer & Exporter in India',
  description:
    'B2B woven fabric manufacturer and exporter in Surat, India (est. 1990). Polyester, viscose, nylon and blended woven fabrics.',
  icons: {
    icon: '/favicon.svg',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hdrs = await headers();
  const rawLoc = hdrs.get('x-locale') || '';
  const lang = isValidLocale(rawLoc) ? rawLoc : DEFAULT_LOCALE;
  const dir = isRtlLocale(lang) ? 'rtl' : 'ltr';

  return (
    <html lang={lang} dir={dir} className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-white text-[#0F172A] antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
