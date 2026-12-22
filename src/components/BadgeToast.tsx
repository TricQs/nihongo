import React from 'react';
import { Award, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BadgeEmblem } from './icons/NihongoIcons';

export const BadgeToast: React.FC = () => {
  const { activeToastBadge, dismissBadgeToast } = useApp();
  if (!activeToastBadge) return null;

  return (
    <div className="fixed top-20 left-1/2 z-[60] animate-toast-in pointer-events-auto w-[min(360px,calc(100vw-2rem))]">
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--accent-border)] shadow-lg">
        <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)]/60 text-[var(--accent)] flex items-center justify-center shrink-0">
          <BadgeEmblem badgeId={activeToastBadge.id} size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent)]">
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Pencapaian terbuka</span>
          </div>
          <div className="text-sm font-bold truncate" title={activeToastBadge.name}>
            {activeToastBadge.name}
          </div>
        </div>
        <button
          type="button"
          onClick={dismissBadgeToast}
          aria-label="Tutup notifikasi"
          className="p-1.5 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-muted)] shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
