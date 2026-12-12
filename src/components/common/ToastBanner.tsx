import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const icon =
    toast.variant === 'error' ? (
      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
    ) : toast.variant === 'warning' ? (
      <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
    ) : toast.variant === 'info' ? (
      <Info className="w-5 h-5 text-sky-500 shrink-0" />
    ) : (
      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
    );

  return (
    <div className="fixed top-5 right-5 z-50 max-w-sm animate-in fade-in slide-in-from-top-3">
      <div className="flex items-start gap-3 rounded-xl border border-[#D9CEBD] bg-white px-4 py-3.5 shadow-xl">
        {icon}
        <div className="flex-1 text-sm">
          <div className="font-semibold text-[#1F1D1B]">{toast.title}</div>
          {toast.description && (
            <div className="text-xs text-[#4A453F] mt-0.5">{toast.description}</div>
          )}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          className="text-slate-400 hover:text-slate-700"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
