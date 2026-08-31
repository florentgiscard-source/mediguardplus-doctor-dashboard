import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCooldown } from '../hooks/useRateLimitedRequest';
import { parseRetryAfterMs } from '../services/rateLimit';

const API_BASE = import.meta.env.VITE_API_URL || 'https://api.mediguardci.com/api/v1';

type Phase = 'login' | '2fa' | 'setup' | 'confirm';

interface SetupData {
  secret: string;
  qrCode: string;
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [phase, setPhase] = useState<Phase>('login');
  const [setupToken, setSetupToken] = useState<string | null>(null);
  const [setup, setSetup] = useState<SetupData | null>(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { remainingSeconds, isActive, setCooldown } = useCooldown();

  const handleBlocked = (res: Response): boolean => {
    if (res.status === 429 || res.status === 423) {
      const retryAfterMs = parseRetryAfterMs(res.headers) || 60_000;
      setCooldown(retryAfterMs);
      setError(
        res.status === 423
          ? 'Compte temporairement verrouillé. Réessayez plus tard.'
          : 'Trop de tentatives. Réessayez plus tard.',
      );
      return true;
    }
    return false;
  };

  const handleLogin = async (code: string | null) => {
    const res = await fetch(`${API_BASE}/auth/doctor-admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password, twoFactorCode: code }),
    });
    if (handleBlocked(res)) return;
    const data = await res.json();

    if (res.status === 400 && data.error && data.error.includes('2FA')) {
      setPhase('2fa');
      setInfo('');
      return;
    }
    if (!res.ok) {
      throw new Error(data.error || 'Erreur de connexion');
    }
    if (data.requires2FASetup) {
      setSetupToken(data.setupToken);
      setPhase('setup');
      return;
    }
    navigate('/');
  };

  const start2FASetup = async () => {
    if (!setupToken) return;
    const res = await fetch(`${API_BASE}/doctor-admin/2fa/setup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${setupToken}`,
      },
    });
    if (handleBlocked(res)) return;
    const data = await res.json();
    if (res.status === 409) {
      setPhase('2fa');
      return;
    }
    if (!res.ok) {
      throw new Error(data.error || 'Erreur lors de la configuration 2FA');
    }
    setSetup({ secret: data.secret, qrCode: data.qrCode });
    setPhase('confirm');
  };

  const confirm2FASetup = async () => {
    if (!setupToken) return;
    const res = await fetch(`${API_BASE}/doctor-admin/2fa/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${setupToken}`,
      },
      body: JSON.stringify({ code: twoFactorCode }),
    });
    if (handleBlocked(res)) return;
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Code 2FA invalide');
    }
    setInfo('Authentification à deux facteurs configurée. Connectez-vous avec votre code.');
    setTwoFactorCode('');
    setPhase('2fa');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (phase === 'login') await handleLogin(null);
      else if (phase === '2fa') await handleLogin(twoFactorCode || null);
      else if (phase === 'setup') await start2FASetup();
      else await confirm2FASetup();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de contacter le serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-clinical-900 via-medical-900 to-clinical-800">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl w-[420px] overflow-hidden">
        <div className="bg-medical-700 px-8 py-6 text-center">
          <div className="text-4xl mb-2">🩺</div>
          <h1 className="text-2xl font-bold text-white">MediGuard+ Télémédecine</h1>
          <p className="text-medical-200 text-sm">Recrutement des médecins pour les consultations en ligne</p>
        </div>

        <div className="p-8">
          <h2 className="text-lg font-semibold text-clinical-800 mb-1">Espace Administrateur Médecin</h2>
          <p className="text-sm text-gray-500 mb-6">Connectez-vous pour gérer le recrutement des médecins</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm flex items-center gap-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}
          {info && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">
              {info}
            </div>
          )}

          {phase === 'setup' || phase === 'confirm' ? (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-clinical-800">Configurer l'authentification 2FA</h3>
              <p className="text-sm text-gray-500">
                Scannez le QR code avec votre application d'authentification (Google Authenticator, Authy…), puis confirmez avec un code.
              </p>
              {phase === 'confirm' && setup && (
                <div className="flex flex-col items-center">
                  <img src={setup.qrCode} alt="QR code 2FA" className="w-44 h-44 border rounded-lg mb-3" />
                  <p className="text-xs text-gray-500 text-center break-all mb-3">
                    Secret : <code className="font-mono">{setup.secret}</code>
                  </p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-clinical-700 mb-1.5">Code 2FA</label>
                <input
                  type="text"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none transition text-center tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                  required
                />
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading || isActive}
                className="w-full bg-medical-700 text-white py-2.5 rounded-lg hover:bg-medical-800 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                {isActive ? `Réessayez dans ${remainingSeconds}s` : loading ? 'Vérification...' : phase === 'setup' ? 'Générer le QR code' : 'Confirmer et activer'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-clinical-700 mb-1.5">Email professionnel</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none transition"
                  placeholder="medecin@mediguardplus.app"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-clinical-700 mb-1.5">Mot de passe</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none transition"
                  placeholder="••••••••"
                  required
                />
              </div>
              {phase === '2fa' && (
                <div>
                  <label className="block text-sm font-medium text-clinical-700 mb-1.5">Code 2FA</label>
                  <input
                    type="text"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none transition text-center tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                    required
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading || isActive}
                className="w-full bg-medical-700 text-white py-2.5 rounded-lg hover:bg-medical-800 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                {isActive ? `Réessayez dans ${remainingSeconds}s` : loading ? 'Connexion en cours...' : phase === '2fa' ? 'Vérifier le code' : 'Se connecter'}
              </button>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-400 text-center">
              Accès réservé aux administrateurs médecins habilités.
              <br />
              Session valable 2 heures.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
