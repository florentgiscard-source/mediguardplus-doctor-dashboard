const COOLDOWN_KEY = 'mediguardplus_rate_limit_cooldown';

export class RateLimitedError extends Error {
  status: number;
  retryAfterMs: number;

  constructor(status: number, message: string, retryAfterMs: number) {
    super(message);
    this.name = 'RateLimitedError';
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

/**
 * Lit le délai d'attente (ms) depuis les headers HTTP du backend :
 * `Retry-After` (secondes) ou `ratelimit-reset` (secondes).
 */
export function parseRetryAfterMs(headers: Headers): number {
  const raw = headers.get('Retry-After') ?? headers.get('ratelimit-reset');
  if (!raw) return 0;
  const n = Number(raw);
  if (Number.isNaN(n) || n <= 0) return 0;
  return n * 1000;
}

/**
 * Verrouillage global côté client (429/423) : pendant ce délai, aucune
 * nouvelle requête n'est émise par les composants qui consomment useCooldown.
 * Persisté en localStorage pour survivre à un rechargement de page.
 */
export function saveGlobalCooldown(ms: number) {
  try {
    if (ms > 0) {
      localStorage.setItem(COOLDOWN_KEY, String(Date.now() + ms));
    } else {
      localStorage.removeItem(COOLDOWN_KEY);
    }
  } catch {
    /* stockage indisponible (private mode) : non bloquant */
  }
}

export function globalCooldownMs(): number {
  try {
    const raw = localStorage.getItem(COOLDOWN_KEY);
    if (!raw) return 0;
    const until = Number(raw);
    const left = until - Date.now();
    if (left <= 0) {
      localStorage.removeItem(COOLDOWN_KEY);
      return 0;
    }
    return left;
  } catch {
    return 0;
  }
}

export async function readJsonSafe(res: Response): Promise<Record<string, unknown> | null> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}
