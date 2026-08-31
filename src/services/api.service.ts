import type { Doctor, DoctorPayload, ApiListResponse } from '../types';

import { parseRetryAfterMs, readJsonSafe, saveGlobalCooldown, RateLimitedError } from './rateLimit';

const API_BASE = import.meta.env.VITE_API_URL || 'https://api.mediguardci.com/api/v1';
const CSRF_COOKIE_NAME = 'mediguardplus_csrf';

function getCsrfToken(): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${CSRF_COOKIE_NAME}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers, credentials: 'include' });

  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('Session expirée');
  }

  if (res.status === 429 || res.status === 423) {
    const retryAfterMs = parseRetryAfterMs(res.headers) || 60_000;
    saveGlobalCooldown(retryAfterMs);
    const body = await readJsonSafe(res);
    throw new RateLimitedError(
      res.status,
      (body?.error as string) || (res.status === 423 ? 'Compte temporairement verrouillé. Réessayez plus tard.' : 'Trop de requêtes. Réessayez plus tard.'),
      retryAfterMs,
    );
  }

  const data = await readJsonSafe(res);
  if (!res.ok) throw new Error((data?.error as string) || `Erreur ${res.status}`);
  return data as T;
}

export const doctorsApi = {
  list: (params?: { specialty?: string; partnerId?: string; active?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.specialty) qs.set('specialty', params.specialty);
    if (params?.partnerId) qs.set('partnerId', params.partnerId);
    if (params?.active) qs.set('active', params.active);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<ApiListResponse<Doctor>>(`/doctor-admin/doctors${suffix}`);
  },
  create: (payload: DoctorPayload) =>
    request<Doctor>('/doctor-admin/doctors', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<DoctorPayload>) =>
    request<Doctor>(`/doctor-admin/doctors/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deactivate: (id: string) =>
    request<{ success: boolean; message: string }>(`/doctor-admin/doctors/${id}`, { method: 'DELETE' }),
  setAvailability: (id: string, isAvailableNow: boolean) =>
    request<{ id: string; isAvailableNow: number }>(`/doctor-admin/doctors/${id}/availability`, {
      method: 'POST',
      body: JSON.stringify({ isAvailableNow }),
    }),
};
