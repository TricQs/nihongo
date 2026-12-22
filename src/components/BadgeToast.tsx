import React from 'react';
import { Award, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BadgeToast: React.FC = () => {
  const { activeToastBadge, dismissBadgeToast } = useApp();
  if (!activeToastBadge) return null;

  return (
    <div className="fixed top-20 left-1/2 z-[60] animate-toast-in pointer-events-auto">
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--accent)]/45 shadow-2xl backdrop-blur-xl min-w-[280px]">
        <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center text-xl shrink-0">
          {activeToastBadge.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
            <Award className="w-3.5 h-3.5" />
            Pencapaian Terbuka
          </div>
          <div className="text-sm font-bold truncate">{activeToastBadge.name}</div>
        </div>
        <button
          type="button"
          onClick={dismissBadgeToast}
          aria-label="Tutup notifikasi"
          className="p-1.5 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-muted)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
