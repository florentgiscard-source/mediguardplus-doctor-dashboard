interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color?: string;
  hint?: string;
  loading?: boolean;
}

const colorClasses: Record<string, string> = {
  medical: 'bg-medical-600',
  clinical: 'bg-clinical-600',
  emerald: 'bg-emerald-600',
  amber: 'bg-amber-600',
  red: 'bg-red-600',
  indigo: 'bg-indigo-600',
};

export default function StatCard({ label, value, icon, color = 'medical', hint, loading }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <div className="flex items-center gap-3">
        <div className={`w-11 h-11 rounded-lg ${colorClasses[color] || colorClasses.medical} flex items-center justify-center text-xl`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold text-gray-800 leading-tight">
            {loading ? '…' : value}
          </p>
          <p className="text-xs text-gray-500 truncate">{label}</p>
          {hint && <p className="text-[11px] text-gray-400">{hint}</p>}
        </div>
      </div>
    </div>
  );
}
