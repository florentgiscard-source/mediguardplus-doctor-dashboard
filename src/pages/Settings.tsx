import { useEffect, useState } from 'react';
import { getSession } from '../auth/session';
import { logoutDoctorAdmin } from '../auth/DoctorAdminGuard';
import type { SessionUser } from '../types';

export default function Settings() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSession().then(s => {
      setSession(s);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Paramètres du compte</h1>
        <p className="text-sm text-gray-500 mt-1">Informations de votre session d'administrateur médecin</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        {loading ? (
          <div className="p-6 text-center text-gray-400">Chargement…</div>
        ) : session?.authenticated ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-medical-600 flex items-center justify-center text-white text-xl font-bold">
                {(session.email || 'A').charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-800">{session.email || '—'}</p>
                <p className="text-sm text-gray-500">Administrateur Médecin</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">UID</label>
                <p className="text-sm font-mono text-gray-700 bg-gray-50 rounded-lg px-3 py-2">{session.uid}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Rôle</label>
                <p className="text-sm font-medium text-gray-700 bg-gray-50 rounded-lg px-3 py-2">
                  <span className="px-2 py-0.5 rounded-full bg-medical-100 text-medical-700 text-xs">
                    doctor_admin
                  </span>
                </p>
              </div>
            </div>

            <div className="bg-clinical-50 border border-clinical-200 rounded-lg px-4 py-3 text-sm text-clinical-700">
              💡 La session est valable 2 heures. Pensez à vous déconnecter après utilisation sur un poste partagé.
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={logoutDoctorAdmin}
                className="px-4 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 text-sm font-medium"
              >
                🚪 Se déconnecter
              </button>
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-400 py-4">Session non chargée.</p>
        )}
      </div>
    </div>
  );
}
