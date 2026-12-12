import React from 'react';
import { TrendingUp, TrendingDown, LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  delta?: number;
  subtitle?: string;
  icon: LucideIcon;
  accent?: 'bronze' | 'emerald' | 'slate' | 'sky' | 'amber';
}

const accentStyles = {
  bronze: 'bg-[#F4EFE6] text-[#9A7B4F]',
  emerald: 'bg-emerald-50 text-emerald-600',
  slate: 'bg-slate-100 text-slate-700',
  sky: 'bg-sky-50 text-sky-600',
  amber: 'bg-amber-50 text-amber-600',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  delta,
  subtitle,
  icon: Icon,
  accent = 'bronze',
}) => {
  const isPositive = delta !== undefined && delta >= 0;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-panel hover:border-[#C9A978]/70 transition">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentStyles[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        {delta !== undefined ? (
          <span
            className={`inline-flex items-center gap-1 font-semibold ${
              isPositive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            {isPositive ? '+' : ''}
            {delta}% vs prev.
          </span>
        ) : (
          <span className="text-slate-400">{subtitle || 'Live dataset'}</span>
        )}
        {subtitle && delta !== undefined && <span className="text-slate-400">{subtitle}</span>}
      </div>
    </div>
  );
};
