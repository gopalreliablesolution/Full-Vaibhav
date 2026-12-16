import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-white text-[#0F172A] antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
