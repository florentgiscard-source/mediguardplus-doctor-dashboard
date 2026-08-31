const API_BASE = import.meta.env.VITE_API_URL || 'https://api.mediguardci.com/api/v1';

export interface SessionUser {
  authenticated: boolean;
  uid: string;
  email: string | null;
  role: string;
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/session`, { credentials: 'include' });
    if (!res.ok) return null;
    return (await res.json()) as SessionUser;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' });
  } catch {
    // la session locale sera invalidée côté client quoi qu'il arrive
  }
}
