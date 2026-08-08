import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { doctorsApi } from '../services/api.service';
import { SPECIALTIES, PARTNERS, type Doctor } from '../types';

interface FormState {
  name: string;
  specialtyId: string;
  partnerId: string;
  price: string;
  phone: string;
  bio: string;
  photoUrl: string;
  rating: string;
  reviewCount: string;
  isAvailableNow: boolean;
}

const emptyForm: FormState = {
  name: '',
  specialtyId: 'general',
  partnerId: 'djama',
  price: '',
  phone: '',
  bio: '',
  photoUrl: '',
  rating: '4.5',
  reviewCount: '0',
  isAvailableNow: true,
};

export default function DoctorForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [customPartner, setCustomPartner] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    if (!id) return;
    doctorsApi.list({}).then(({ data }) => {
      const found = data.find((d: Doctor) => d.id === id);
      if (!found) {
        setError('Médecin introuvable');
        setLoading(false);
        return;
      }
      const known = PARTNERS.some((p) => p.id === found.partnerId);
      if (!known) setCustomPartner(found.partnerId);
      setForm({
        name: found.name,
        specialtyId: found.specialtyId,
        partnerId: known ? found.partnerId : '__custom__',
        price: String(found.price),
        phone: found.phone || '',
        bio: found.bio || '',
        photoUrl: found.photoUrl || '',
        rating: String(found.rating),
        reviewCount: String(found.reviewCount ?? 0),
        isAvailableNow: found.isAvailableNow === 1,
      });
      setLoading(false);
    }).catch((err) => {
      setError(err.message);
      setLoading(false);
    });
  }, [id]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const resolvedPartnerId = form.partnerId === '__custom__' ? customPartner.trim() : form.partnerId;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const price = Number(form.price);
    if (!form.name.trim()) {
      setError('Le nom du médecin est requis');
      return;
    }
    if (!resolvedPartnerId) {
      setError('La structure (partenaire) est requise');
      return;
    }
    if (Number.isNaN(price) || price <= 0) {
      setError('Le prix doit être un nombre positif');
      return;
    }

    const payload = {
      name: form.name.trim(),
      specialtyId: form.specialtyId,
      partnerId: resolvedPartnerId,
      price,
      phone: form.phone.trim(),
      bio: form.bio.trim(),
      photoUrl: form.photoUrl.trim() || null,
      rating: Number(form.rating) || 4.5,
      reviewCount: Math.max(0, parseInt(form.reviewCount, 10) || 0),
      isAvailableNow: form.isAvailableNow,
    };

    setSaving(true);
    try {
      if (isEdit && id) {
        await doctorsApi.update(id, payload);
      } else {
        await doctorsApi.create(payload);
      }
      navigate('/medecins');
    } catch (err: any) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-400">Chargement…</div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEdit ? 'Modifier le médecin' : 'Recruter un médecin'}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {isEdit
            ? 'Mettez à jour les informations du médecin.'
            : 'Le médecin sera immédiatement disponible dans la téléconsultation de l\'application.'}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
        <div className="flex items-start gap-4">
          <div className="shrink-0">
            {form.photoUrl && !photoError ? (
              <img
                src={form.photoUrl}
                alt="Aperçu"
                className="w-20 h-20 rounded-full object-cover border-4 border-medical-100"
                onError={() => setPhotoError(true)}
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-medical-100 flex items-center justify-center text-medical-700 text-2xl font-bold">
                {form.name ? form.name.charAt(0) : '?'}
              </div>
            )}
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom complet *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => { set('name', e.target.value); setPhotoError(false); }}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none text-sm"
              placeholder="Dr Kouamé Alain"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Spécialité</label>
            <select
              value={form.specialtyId}
              onChange={(e) => set('specialtyId', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 outline-none text-sm bg-white"
            >
              {SPECIALTIES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Structure (partenaire) *</label>
            <select
              value={form.partnerId}
              onChange={(e) => set('partnerId', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 outline-none text-sm bg-white"
            >
              {PARTNERS.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
              <option value="__custom__">Autre structure…</option>
            </select>
            {form.partnerId === '__custom__' && (
              <input
                type="text"
                value={customPartner}
                onChange={(e) => setCustomPartner(e.target.value)}
                className="mt-2 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 outline-none text-sm"
                placeholder="ID de la structure (ex: clinique-abidjan)"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Prix (FCFA) *</label>
            <input
              type="number"
              min="0"
              step="500"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none text-sm"
              placeholder="5000"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Note (0–5)</label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={form.rating}
              onChange={(e) => set('rating', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nb d'avis</label>
            <input
              type="number"
              min="0"
              step="1"
              value={form.reviewCount}
              onChange={(e) => set('reviewCount', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none text-sm"
              placeholder="+225 07 00 00 00 00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">URL de la photo</label>
            <input
              type="url"
              value={form.photoUrl}
              onChange={(e) => { set('photoUrl', e.target.value); setPhotoError(false); }}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none text-sm"
              placeholder="https://…"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Biographie</label>
          <textarea
            value={form.bio}
            onChange={(e) => set('bio', e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none text-sm"
            placeholder="Spécialités, expérience, parcours…"
          />
        </div>

        <label className="flex items-center gap-3 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.isAvailableNow}
            onChange={(e) => set('isAvailableNow', e.target.checked)}
            className="w-4 h-4 text-medical-600 rounded focus:ring-medical-500"
          />
          Disponible immédiatement pour les consultations
        </label>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/medecins')}
            className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2.5 bg-medical-700 text-white rounded-lg hover:bg-medical-800 disabled:opacity-50 text-sm font-medium"
          >
            {saving ? 'Enregistrement…' : isEdit ? 'Enregistrer' : 'Recruter le médecin'}
          </button>
        </div>
      </form>
    </div>
  );
}
