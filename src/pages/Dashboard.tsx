import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doctorsApi } from '../services/api.service';
import {
  SPECIALTY_LABELS,
  PARTNER_LABELS,
  formatPrice,
  type Doctor,
} from '../types';
import StatCard from '../components/shared/StatCard';
import StatusBadge from '../components/shared/StatusBadge';
import EmptyState from '../components/shared/EmptyState';

export default function Dashboard() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    doctorsApi.list().then(({ data }) => {
      setDoctors(data);
      setLoading(false);
    }).catch((err) => {
      setError(err.message);
      setLoading(false);
    });
  }, []);

  const active = doctors.filter(d => d.active);
  const available = doctors.filter(d => d.active && d.isAvailableNow === 1);
  const averagePrice = doctors.length
    ? Math.round(doctors.reduce((s, d) => s + d.price, 0) / doctors.length)
    : 0;
  const averageRating = doctors.length
    ? Math.round((doctors.reduce((s, d) => s + d.rating, 0) / doctors.length) * 10) / 10
    : 0;

  const bySpecialty = SPECIALTY_LABELS;
  const specialtyCounts = Object.entries(bySpecialty)
    .map(([id, label]) => ({ id, label, count: active.filter(d => d.specialtyId === id).length }))
    .filter(s => s.count > 0)
    .sort((a, b) => b.count - a.count);

  const partnerCounts = Array.from(
    active.reduce((map, d) => {
      const key = PARTNER_LABELS[d.partnerId] || d.partnerId;
      map.set(key, (map.get(key) || 0) + 1);
      return map;
    }, new Map<string, number>())
  ).map(([label, count]) => ({ label, count }));

  const recent = [...doctors].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tableau de bord</h1>
          <p className="text-sm text-gray-500 mt-1">Recrutement des médecins pour la téléconsultation</p>
        </div>
        <Link
          to="/medecins/recruter"
          className="px-4 py-2.5 bg-medical-700 text-white rounded-lg hover:bg-medical-800 text-sm font-medium"
        >
          ➕ Recruter un médecin
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Médecins recrutés" value={doctors.length} icon="🩺" color="medical" loading={loading} hint={`dont ${active.length} actifs`} />
        <StatCard label="Disponibles maintenant" value={available.length} icon="🟢" color="emerald" loading={loading} />
        <StatCard label="Note moyenne" value={doctors.length ? averageRating.toFixed(1) : '—'} icon="⭐" color="amber" loading={loading} />
        <StatCard label="Prix moyen (FCFA)" value={averagePrice.toLocaleString('fr-FR')} icon="💳" color="clinical" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-800">Répartition par spécialité</h2>
          </div>
          {specialtyCounts.length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-400">Aucun médecin actif.</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {specialtyCounts.map((s) => {
                const max = Math.max(...specialtyCounts.map(x => x.count), 1);
                return (
                  <li key={s.id} className="flex items-center gap-3 px-6 py-3">
                    <span className="text-sm text-gray-700 w-40 shrink-0">{s.label}</span>
                    <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-medical-500"
                        style={{ width: `${(s.count / max) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-gray-700 w-6 text-right">{s.count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-800">Répartition par structure</h2>
          </div>
          {partnerCounts.length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-400">Aucune structure.</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {partnerCounts.map((p) => (
                <li key={p.label} className="flex items-center justify-between px-6 py-3">
                  <span className="text-sm text-gray-700">{p.label}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-clinical-50 text-clinical-700 text-xs font-medium">
                    {p.count} médecin{p.count > 1 ? 's' : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Derniers médecins recrutés</h2>
          <Link to="/medecins" className="text-sm text-medical-700 hover:underline">Voir tout →</Link>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-400">Chargement…</div>
        ) : recent.length === 0 ? (
          <EmptyState
            title="Aucun médecin recruté"
            message="Commencez par recruter votre premier médecin."
            action={
              <Link to="/medecins/recruter" className="px-4 py-2 bg-medical-700 text-white rounded-lg text-sm hover:bg-medical-800">
                Recruter un médecin
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-gray-100">
            {recent.map((d) => (
              <li key={d.id} className="flex items-center gap-4 px-6 py-3.5">
                <div className="w-10 h-10 rounded-full bg-medical-100 flex items-center justify-center text-medical-700 font-semibold">
                  {d.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{d.name}</p>
                  <p className="text-xs text-gray-500">{SPECIALTY_LABELS[d.specialtyId] || d.specialtyId}</p>
                </div>
                <span className="text-sm font-semibold text-medical-700">{formatPrice(d.price)}</span>
                <StatusBadge
                  label={d.isAvailableNow === 1 ? 'Disponible' : 'Indisponible'}
                  tone={d.isAvailableNow === 1 ? 'available' : 'unavailable'}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
