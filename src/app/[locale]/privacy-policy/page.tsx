import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { Locale } from '@/lib/i18n';

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={locale as Locale} />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold text-[#0F172A]">Privacy Policy</h1>
        <p className="mt-4 text-base leading-relaxed text-[#475569]">
          Vaibhav Silks collects B2B enquiry details (company name, contact person, email, phone,
          and fabric specifications) solely to respond to wholesale and export quotation requests.
        </p>
      </main>
      <Footer />
    </div>
  );
}
