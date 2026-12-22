import React from 'react';
import { Award, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BadgeToast: React.FC = () => {
  const { activeToastBadge, dismissBadgeToast } = useApp();
  if (!activeToastBadge) return null;

  return (
    <div className="fixed top-4 left-1/2 z-[60] animate-toast-in pointer-events-auto">
      <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-amber-100 text-amber-950 border border-amber-300 shadow-2xl min-w-[270px]">
        <div className="w-9 h-9 rounded-xl bg-amber-200 flex items-center justify-center text-lg shrink-0">
          {activeToastBadge.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
            <Award className="w-3.5 h-3.5" />
            Lencana diperoleh
          </div>
          <div className="text-sm font-bold truncate">{activeToastBadge.name}</div>
        </div>
        <button
          type="button"
          onClick={dismissBadgeToast}
          aria-label="Tutup notifikasi"
          className="p-1 rounded-lg hover:bg-amber-200/70 text-amber-900 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
