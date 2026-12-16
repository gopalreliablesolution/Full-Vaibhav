import { getApiBaseUrl } from './cms';

function getApiV1(): string {
  const base = getApiBaseUrl();
  if (!base) return '';
  return base.endsWith('/v1') ? base : `${base}/v1`;
}

function getCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : '';
}

export async function adminFetch<T = Record<string, unknown>>(
  path: string,
  init: RequestInit = {},
  retryOn401 = true
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const api = getApiV1();
  if (!api) return { ok: false, status: 0, data: null, error: 'NEXT_PUBLIC_API_URL not set' };

  const headers = new Headers(init.headers || {});
  const csrf = getCookie('vs_csrf');
  if (csrf && init.method && init.method !== 'GET') {
    headers.set('x-csrf-token', csrf);
  }
  if (!(init.body instanceof FormData) && !headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${api}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && retryOn401) {
    const refRes = await fetch(`${api}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: csrf ? { 'x-csrf-token': csrf } : {},
    });
    if (refRes.ok) {
      return adminFetch<T>(path, init, false);
    }
  }

  const data = (await res.json().catch(() => null)) as T | null;
  const errMsg =
    data && typeof data === 'object' && 'error' in data
      ? String((data as Record<string, unknown>).error)
      : undefined;

  return { ok: res.ok, status: res.status, data, error: errMsg };
}

export async function adminDownloadBlob(path: string, filename: string): Promise<boolean> {
  const api = getApiV1();
  if (!api) return false;
  const res = await fetch(`${api}${path}`, { credentials: 'include' });
  if (!res.ok) return false;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return true;
}
