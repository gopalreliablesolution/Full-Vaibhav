import { NextRequest, NextResponse } from 'next/server';
import { connection } from 'next/server';
import { fetchBootstrap, settingStr } from '@/lib/cms';

export async function GET(request: NextRequest) {
  await connection();
  const bootstrap = await fetchBootstrap('en', true);
  const customRobots = settingStr(bootstrap?.settings, 'seo.robotsTxt');
  if (customRobots && customRobots.trim().length > 0) {
    return new NextResponse(customRobots, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const host = request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || 'https';
  const envUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const siteUrl =
    envUrl && !envUrl.includes('full-vaibhav.vercel.app')
      ? envUrl
      : host
        ? `${proto}://${host}`
        : 'https://vaibhav-silks.vercel.app';

  return new NextResponse(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
}
