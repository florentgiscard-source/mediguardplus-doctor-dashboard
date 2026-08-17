import { useCallback, useEffect, useState } from 'react';
import {
  RateLimitedError,
  globalCooldownMs,
  saveGlobalCooldown,
} from '../services/rateLimit';

/**
 * Compte à rebours local alimenté par le verrouillage global (429/423).
 * `setCooldown` déclenche le cooldown ; le bouton peut se désactiver et
 * afficher le temps restant via `remainingSeconds`.
 */
export function useCooldown() {
  const [remainingMs, setRemainingMs] = useState<number>(globalCooldownMs);

  useEffect(() => {
    if (remainingMs <= 0) return;
    const id = setInterval(() => {
      setRemainingMs((prev) => {
        const next = Math.max(0, prev - 1000);
        if (next === 0) saveGlobalCooldown(0);
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [remainingMs]);

  const setCooldown = useCallback((ms: number) => {
    saveGlobalCooldown(ms);
    setRemainingMs(ms);
  }, []);

  return {
    remainingMs,
    remainingSeconds: Math.ceil(remainingMs / 1000),
    isActive: remainingMs > 0,
    setCooldown,
  };
}

/**
 * Hook de requête limité (rate limiting côté client) : enveloppe un appel
 * API, applique le cooldown sur les erreurs 429/423 (RateLimitedError) et
 * expose le compte à rebours pour désactiver les boutons.
 */
export function useRateLimitedRequest<TArgs extends unknown[], TResult>(
  mutator: (...args: TArgs) => Promise<TResult>,
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { remainingSeconds, isActive, setCooldown } = useCooldown();

  const execute = useCallback(
    async (...args: TArgs): Promise<TResult | null> => {
      setLoading(true);
      setError(null);
      try {
        return await mutator(...args);
      } catch (e) {
        if (e instanceof RateLimitedError) {
          setCooldown(e.retryAfterMs);
          setError(e.message);
        } else {
          setError(e instanceof Error ? e.message : 'Erreur inconnue');
        }
        return null;
      } finally {
        setLoading(false);
      }
    },
    [mutator, setCooldown],
  );

  return {
    execute,
    loading,
    error,
    cooldownSeconds: remainingSeconds,
    cooldownActive: isActive,
  };
}
