export default function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: 'active' | 'inactive' | 'available' | 'unavailable';
}) {
  const tones: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700',
    inactive: 'bg-gray-200 text-gray-500',
    available: 'bg-medical-100 text-medical-700',
    unavailable: 'bg-gray-100 text-gray-500',
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium w-fit ${tones[tone]}`}>
      {label}
    </span>
  );
}
