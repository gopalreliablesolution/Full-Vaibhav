import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected) {
    return NextResponse.json({ error: 'REVALIDATE_SECRET not configured' }, { status: 500 });
  }

  const secret = request.headers.get('x-revalidate-secret');
  if (secret !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { tags?: string[]; paths?: string[] };
  for (const tag of body.tags || []) {
    revalidateTag(tag, 'max');
  }
  for (const p of body.paths || []) {
    revalidatePath(p);
  }
  revalidatePath('/', 'layout');

  return NextResponse.json({ revalidated: true, tags: body.tags || [], paths: body.paths || [] });
}
