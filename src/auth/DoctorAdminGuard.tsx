import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getSession, logout } from './session';

export default function DoctorAdminGuard({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [valid, setValid] = useState(false);

  useEffect(() => {
    getSession().then(session => {
      setValid(!!session?.authenticated && session.role === 'doctor_admin');
      setChecking(false);
    });
  }, []);

  if (checking) return null;
  if (!valid) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function logoutDoctorAdmin() {
  logout();
  window.location.href = '/login';
}
