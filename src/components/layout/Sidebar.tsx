import { NavLink } from 'react-router-dom';
import { logoutDoctorAdmin } from '../../auth/DoctorAdminGuard';
import { useState } from 'react';

const navItems = [
  { to: '/', label: 'Tableau de bord', icon: '📊', end: true },
  { to: '/medecins', label: 'Médecins', icon: '🩺' },
  { to: '/medecins/recruter', label: 'Recruter un médecin', icon: '➕' },
  { to: '/parametres', label: 'Paramètres', icon: '⚙️' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`bg-clinical-900 text-white flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="flex items-center justify-between px-4 h-16 border-b border-clinical-800">
        {!collapsed && (
          <div>
            <h1 className="font-bold text-lg">MediGuard+</h1>
            <p className="text-xs text-clinical-300">Télémédecine</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-clinical-800 text-clinical-300"
          title={collapsed ? 'Étendre' : 'Réduire'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-medical-600 text-white'
                  : 'text-clinical-200 hover:bg-clinical-800 hover:text-white'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-clinical-800">
        <button
          onClick={logoutDoctorAdmin}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-clinical-300 hover:bg-red-900 hover:text-white transition-colors"
          title="Déconnexion"
        >
          <span className="text-lg">🚪</span>
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
}
