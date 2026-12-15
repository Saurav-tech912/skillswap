import { CheckCircle2, Clock, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  Booked: {
    bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: Clock,
  },
  Completed: {
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  Cancelled: {
    bg: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: XCircle,
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Booked;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {status}
    </span>
  );
}
