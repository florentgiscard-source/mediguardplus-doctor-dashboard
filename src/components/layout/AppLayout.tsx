import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function AppLayout() {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <Outlet />
        </main>
        <footer className="bg-white border-t border-gray-200 px-6 py-2 text-xs text-gray-400 flex items-center justify-between">
          <span>MediGuard+ — Recrutement des médecins pour la téléconsultation</span>
          <span className="text-red-500 font-medium">
            ⚠ Réservé aux administrateurs médecins habilités.
          </span>
        </footer>
      </div>
    </div>
  );
}
