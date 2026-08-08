import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/doctor-admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erreur de connexion');
        return;
      }
      navigate('/');
    } catch {
      setError('Impossible de contacter le serveur');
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
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-medical-700 text-white py-2.5 rounded-lg hover:bg-medical-800 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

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
