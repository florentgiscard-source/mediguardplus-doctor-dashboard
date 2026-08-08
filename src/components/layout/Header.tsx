import { useState, useEffect } from 'react';
import { getSession } from '../../auth/session';

interface UserInfo {
  email?: string;
  name?: string;
  role?: string;
}

export default function Header() {
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    getSession().then(session => {
      if (session?.authenticated) {
        setUser({
          email: session.email || undefined,
          name: session.email?.split('@')[0] || 'Administrateur',
          role: 'Administrateur Médecin',
        });
      }
    });
  }, []);

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-400">
          {new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-800">{user.name}</p>
              <p className="text-xs text-gray-400">{user.role}</p>
            </div>
            <div className="w-9 h-9 bg-medical-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {user.name?.charAt(0).toUpperCase() || 'M'}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
