import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doctorsApi } from '../services/api.service';
import { SPECIALTY_LABELS, SPECIALTIES, formatPrice, type Doctor } from '../types';
import StatusBadge from '../components/shared/StatusBadge';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import EmptyState from '../components/shared/EmptyState';

const PAGE_SIZE = 10;

export default function DoctorsList() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [active, setActive] = useState('');
  const [page, setPage] = useState(1);
  const [confirmDeactivate, setConfirmDeactivate] = useState<Doctor | null>(null);

  const load = (params: { specialty?: string; search?: string; active?: string }) => {
    setLoading(true);
    setError('');
    setPage(1);
    doctorsApi.list({
      specialty: params.specialty || undefined,
      search: params.search || undefined,
      active: params.active || undefined,
    }).then(({ data }) => {
      setDoctors(data);
      setLoading(false);
    }).catch((err) => {
      setError(err.message);
      setLoading(false);
    });
  };

  useEffect(() => {
    load({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyFilters = () => {
    load({ specialty: specialty || undefined, search: search || undefined, active: active || undefined });
  };

  const toggleAvailability = async (d: Doctor) => {
    try {
      await doctorsApi.setAvailability(d.id, d.isAvailableNow === 0);
      load({ specialty: specialty || undefined, search: search || undefined, active: active || undefined });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const confirmDeactivation = async () => {
    if (!confirmDeactivate) return;
    try {
      await doctorsApi.deactivate(confirmDeactivate.id);
      setConfirmDeactivate(null);
      load({ specialty: specialty || undefined, search: search || undefined, active: active || undefined });
    } catch (err: any) {
      setError(err.message);
      setConfirmDeactivate(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(doctors.length / PAGE_SIZE));
  const pageItems = doctors.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Médecins</h1>
          <p className="text-sm text-gray-500 mt-1">Médecins recrutés pour les consultations en ligne</p>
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

      <div className="flex flex-col md:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
          placeholder="Rechercher un médecin…"
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none text-sm"
        />
        <select
          value={specialty}
          onChange={(e) => { setSpecialty(e.target.value); applyFilters(); }}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 outline-none text-sm bg-white"
        >
          <option value="">Toutes les spécialités</option>
          {SPECIALTIES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
        <select
          value={active}
          onChange={(e) => { setActive(e.target.value); applyFilters(); }}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 outline-none text-sm bg-white"
        >
          <option value="">Tous les statuts</option>
          <option value="true">Actifs</option>
          <option value="false">Désactivés</option>
        </select>
        <button
          onClick={applyFilters}
          className="px-4 py-2.5 bg-clinical-700 text-white rounded-lg hover:bg-clinical-800 text-sm font-medium"
        >
          Rechercher
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Chargement…</div>
        ) : doctors.length === 0 ? (
          <EmptyState
            title="Aucun médecin trouvé"
            message="Utilisez « Recruter un médecin » pour en ajouter."
            action={
              <Link to="/medecins/recruter" className="px-4 py-2 bg-medical-700 text-white rounded-lg text-sm hover:bg-medical-800">
                Recruter un médecin
              </Link>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Médecin</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Spécialité</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Structure</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Prix</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Note</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pageItems.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/medecins/${d.id}`)}>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          {d.photoUrl ? (
                            <img src={d.photoUrl} alt={d.name} className="w-9 h-9 rounded-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-medical-100 flex items-center justify-center text-medical-700 font-semibold">
                              {d.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-800">{d.name}</p>
                            <p className="text-xs text-gray-400">{d.phone || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-sm text-gray-600">
                        {SPECIALTY_LABELS[d.specialtyId] || d.specialtyId}
                      </td>
                      <td className="px-6 py-3.5 text-sm text-gray-600">{d.partnerId}</td>
                      <td className="px-6 py-3.5 text-sm font-semibold text-medical-700">{formatPrice(d.price)}</td>
                      <td className="px-6 py-3.5 text-sm text-gray-600">
                        ⭐ {d.rating.toFixed(1)} <span className="text-gray-400">({d.reviewCount})</span>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex flex-col gap-1">
                          <StatusBadge label={d.active ? 'Actif' : 'Désactivé'} tone={d.active ? 'active' : 'inactive'} />
                          <StatusBadge
                            label={d.isAvailableNow === 1 ? 'Disponible' : 'Indisponible'}
                            tone={d.isAvailableNow === 1 ? 'available' : 'unavailable'}
                          />
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/medecins/editer/${d.id}`)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-clinical-50 text-clinical-700 hover:bg-clinical-100"
                          >
                            Modifier
                          </button>
                          <button
                            onClick={() => toggleAvailability(d)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-medical-50 text-medical-700 hover:bg-medical-100"
                          >
                            {d.isAvailableNow === 1 ? 'Suspendre' : 'Disponible'}
                          </button>
                          {d.active && (
                            <button
                              onClick={() => setConfirmDeactivate(d)}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100"
                            >
                              Désactiver
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  {doctors.length} médecin{doctors.length > 1 ? 's' : ''} — page {page}/{totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
                  >
                    ← Précédent
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
                  >
                    Suivant →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmDeactivate}
        title="Désactiver ce médecin ?"
        message={confirmDeactivate ? `${confirmDeactivate.name} ne sera plus visible dans l'application de téléconsultation.` : ''}
        confirmLabel="Désactiver"
        danger
        onConfirm={confirmDeactivation}
        onCancel={() => setConfirmDeactivate(null)}
      />
    </div>
  );
}
