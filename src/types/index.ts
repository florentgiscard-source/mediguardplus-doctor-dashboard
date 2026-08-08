export interface Doctor {
  id: string;
  name: string;
  specialtyId: string;
  partnerId: string;
  rating: number;
  reviewCount: number;
  isAvailableNow: number;
  price: number;
  photoUrl: string | null;
  bio: string;
  phone: string;
  active: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  deactivatedAt?: string;
}

export interface DoctorPayload {
  name: string;
  specialtyId: string;
  partnerId: string;
  rating?: number;
  reviewCount?: number;
  isAvailableNow?: boolean;
  price: number;
  photoUrl?: string | null;
  bio?: string;
  phone?: string;
  active?: boolean;
}

export const SPECIALTIES: { id: string; label: string }[] = [
  { id: 'general', label: 'Médecine générale' },
  { id: 'pediatrics', label: 'Pédiatrie' },
  { id: 'cardiology', label: 'Cardiologie' },
  { id: 'dermatology', label: 'Dermatologie' },
  { id: 'gynecology', label: 'Gynécologie' },
  { id: 'psychology', label: 'Psychologie' },
  { id: 'nutrition', label: 'Nutrition' },
  { id: 'other', label: 'Autre' },
];

export const SPECIALTY_LABELS: Record<string, string> = Object.fromEntries(
  SPECIALTIES.map(s => [s.id, s.label])
);

export const PARTNERS: { id: string; label: string }[] = [
  { id: 'djama', label: 'Djama Santé' },
  { id: 'skanmed', label: 'Skanmed' },
  { id: 'medafrica', label: 'MedAfrica' },
];

export const PARTNER_LABELS: Record<string, string> = Object.fromEntries(
  PARTNERS.map(p => [p.id, p.label])
);

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
}

export function formatDate(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export interface StatsSummary {
  totalDoctors: number;
  activeDoctors: number;
  availableNow: number;
  totalConsultations: number;
  averageRating: number;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
}

export interface SessionUser {
  authenticated: boolean;
  uid: string;
  email: string | null;
  role: string;
}
