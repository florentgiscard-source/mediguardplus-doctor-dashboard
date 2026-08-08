import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { doctorsApi } from '../services/api.service';
import {
  SPECIALTY_LABELS,
  PARTNER_LABELS,
  formatPrice,
  formatDate,
  type Doctor,
} from '../types';
import StatusBadge from '../components/shared/StatusBadge';
import ConfirmDialog from '../components/shared/ConfirmDialog';

export default function DoctorDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<null | 'deactivate' | 'reactivate'>(null);

  useEffect(() => {
    if (!id) return;
    doctorsApi.list({}).then(({ data }) => {
      const found = data.find((d) => d.id === id);
      if (!found) {
        setError('Médecin introuvable');
        setLoading(false);
        return;
      }
      setDoctor(found);
      setLoading(false);
    }).catch((err) => {
      setError(err.message);
      setLoading(false);
    });
  }, [id]);

  const toggleAvailability = async () => {
    if (!doctor) return;
    try {
      const updated = await doctorsApi.setAvailability(doctor.id, doctor.isAvailableNow === 0);
      setDoctor((d) => d ? { ...d, isAvailableNow: updated.isAvailableNow } : d);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleToggleActive = async () => {
    if (!doctor) return;
    try {
      if (doctor.active) {
        await doctorsApi.deactivate(doctor.id);
        setDoctor((d) => d ? { ...d, active: false, isAvailableNow: 0 } : d);
      } else {
        await doctorsApi.update(doctor.id, { active: true, isAvailableNow: true });
        setDoctor((d) => d ? { ...d, active: true, isAvailableNow: 1 } : d);
      }
      setConfirm(null);
    } catch (err: any) {
      setError(err.message);
      setConfirm(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-400">Chargement…</div>;
  }

  if (error && !doctor) {
    return (
      <div className="space-y-4">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
        <Link to="/medecins" className="text-sm text-medical-700 hover:underline">← Retour à la liste</Link>
      </div>
    );
  }

  if (!doctor) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/medecins" className="text-sm text-medical-700 hover:underline">← Retour aux médecins</Link>
          <h1 className="text-2xl font-bold text-gray-800 mt-1">{doctor.name}</h1>
          <p className="text-sm text-gray-500 mt-1">{SPECIALTY_LABELS[doctor.specialtyId] || doctor.specialtyId}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleAvailability}
            className="px-4 py-2.5 rounded-lg text-sm font-medium bg-medical-50 text-medical-700 hover:bg-medical-100"
          >
            {doctor.isAvailableNow === 1 ? 'Suspendre les consultations' : 'Rendre disponible'}
          </button>
          <Link
            to={`/medecins/editer/${doctor.id}`}
            className="px-4 py-2.5 rounded-lg text-sm font-medium bg-clinical-700 text-white hover:bg-clinical-800"
          >
            Modifier
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
            {doctor.photoUrl ? (
              <img
                src={doctor.photoUrl}
                alt={doctor.name}
                className="w-28 h-28 rounded-full object-cover mx-auto border-4 border-medical-100"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-medical-100 flex items-center justify-center text-medical-700 text-4xl font-bold mx-auto">
                {doctor.name.charAt(0)}
              </div>
            )}
            <h2 className="font-semibold text-gray-800 mt-4">{doctor.name}</h2>
            <p className="text-sm text-gray-500">{SPECIALTY_LABELS[doctor.specialtyId] || doctor.specialtyId}</p>
            <div className="flex items-center justify-center gap-2 mt-3">
              <StatusBadge label={doctor.active ? 'Actif' : 'Désactivé'} tone={doctor.active ? 'active' : 'inactive'} />
              <StatusBadge
                label={doctor.isAvailableNow === 1 ? 'Disponible' : 'Indisponible'}
                tone={doctor.isAvailableNow === 1 ? 'available' : 'unavailable'}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Tarif consultation</span>
              <span className="font-semibold text-medical-700">{formatPrice(doctor.price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Structure</span>
              <span className="font-medium text-gray-800">{PARTNER_LABELS[doctor.partnerId] || doctor.partnerId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Note</span>
              <span className="font-medium text-gray-800">⭐ {doctor.rating.toFixed(1)} ({doctor.reviewCount} avis)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Téléphone</span>
              <span className="font-medium text-gray-800">{doctor.phone || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Ajouté le</span>
              <span className="font-medium text-gray-800">{formatDate(doctor.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-800 mb-3">Biographie</h3>
            <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
              {doctor.bio || 'Aucune biographie renseignée pour le moment.'}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Actions</h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={toggleAvailability}
                className="px-4 py-2.5 rounded-lg text-sm font-medium bg-medical-50 text-medical-700 hover:bg-medical-100"
              >
                {doctor.isAvailableNow === 1 ? '🔴 Suspendre les consultations' : '🟢 Rendre disponible'}
              </button>
              {doctor.active ? (
                <button
                  onClick={() => setConfirm('deactivate')}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100"
                >
                  🚫 Désactiver ce médecin
                </button>
              ) : (
                <button
                  onClick={() => setConfirm('reactivate')}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                >
                  ✅ Réactiver ce médecin
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirm === 'deactivate'}
        title="Désactiver ce médecin ?"
        message={`${doctor.name} ne sera plus visible dans l'application de téléconsultation. Cette action peut être annulée.`}
        confirmLabel="Désactiver"
        danger
        onConfirm={handleToggleActive}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'reactivate'}
        title="Réactiver ce médecin ?"
        message={`${doctor.name} redeviendra visible dans l'application de téléconsultation.`}
        confirmLabel="Réactiver"
        onConfirm={handleToggleActive}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
