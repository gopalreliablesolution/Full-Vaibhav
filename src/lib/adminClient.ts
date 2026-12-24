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

function getStored(key: string): string {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function setStored(key: string, val: string) {
  if (typeof window === 'undefined') return;
  try {
    if (val) sessionStorage.setItem(key, val);
    else sessionStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

export async function adminFetch<T = Record<string, unknown>>(
  path: string,
  init: RequestInit = {},
  retryOn401 = true
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const api = getApiV1();
  if (!api) return { ok: false, status: 0, data: null, error: 'NEXT_PUBLIC_API_URL not set' };

  if (path === '/auth/logout') {
    setStored('vs_admin_token', '');
    setStored('vs_admin_refresh', '');
    setStored('vs_admin_csrf', '');
  }

  const headers = new Headers(init.headers || {});
  const csrf = getCookie('vs_csrf') || getStored('vs_admin_csrf');
  const bearer = getStored('vs_admin_token');
  if (bearer && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${bearer}`);
  }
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

  if (res.status === 401 && retryOn401 && path !== '/auth/login' && path !== '/auth/refresh') {
    const storedRefresh = getStored('vs_admin_refresh');
    const refHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (csrf) refHeaders['x-csrf-token'] = csrf;
    const refRes = await fetch(`${api}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: refHeaders,
      body: JSON.stringify(storedRefresh ? { refreshToken: storedRefresh } : {}),
    });
    if (refRes.ok) {
      const refData = (await refRes.json().catch(() => null)) as {
        token?: string;
        refreshToken?: string;
        csrfToken?: string;
      } | null;
      if (refData?.token) setStored('vs_admin_token', refData.token);
      if (refData?.refreshToken) setStored('vs_admin_refresh', refData.refreshToken);
      if (refData?.csrfToken) setStored('vs_admin_csrf', refData.csrfToken);
      return adminFetch<T>(path, init, false);
    }
    setStored('vs_admin_token', '');
    setStored('vs_admin_refresh', '');
    setStored('vs_admin_csrf', '');
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin') && !window.location.pathname.startsWith('/admin/login')) {
      window.location.href = '/admin/login?expired=1';
    }
  }

  const data = (await res.json().catch(() => null)) as T | null;
  if (res.ok && data && typeof data === 'object') {
    const rec = data as Record<string, unknown>;
    if (typeof rec.token === 'string') setStored('vs_admin_token', rec.token);
    if (typeof rec.refreshToken === 'string') setStored('vs_admin_refresh', rec.refreshToken);
    if (typeof rec.csrfToken === 'string') setStored('vs_admin_csrf', rec.csrfToken);
  }
  const errMsg =
    data && typeof data === 'object' && 'error' in data
      ? String((data as Record<string, unknown>).error)
      : undefined;

  return { ok: res.ok, status: res.status, data, error: errMsg };
}

export async function adminDownloadBlob(path: string, filename: string): Promise<boolean> {
  const api = getApiV1();
  if (!api) return false;
  const bearer = getStored('vs_admin_token');
  const res = await fetch(`${api}${path}`, {
    credentials: 'include',
    headers: bearer ? { Authorization: `Bearer ${bearer}` } : {},
  });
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
