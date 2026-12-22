import React, { useState } from 'react';
import { X } from 'lucide-react';
import { HIRAGANA_ITEMS, KATAKANA_ITEMS } from '../data/kanaData';

interface CustomGroupModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, chars: string[]) => void;
}

export const CustomGroupModal: React.FC<CustomGroupModalProps> = ({ open, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [tab, setTab] = useState<'hiragana' | 'katakana'>('hiragana');

  if (!open) return null;

  const toggle = (ch: string) => {
    setSelected((prev) => (prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]));
  };

  const list = tab === 'hiragana' ? HIRAGANA_ITEMS : KATAKANA_ITEMS;
  const canCreate = selected.length >= 3;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreate) return;
    onCreate(name.trim() || `Grup Kustom (${selected.length})`, selected);
    setName('');
    setSelected([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-2xl animate-pop-in"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Tambah grup kustom</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Pilih setidaknya 3 karakter untuk fokus pada huruf yang masih sulit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto overscroll-contain flex-1">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Nama grup
              </label>
              <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                {name.length}/60
              </span>
            </div>
            <input
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Huruf Sulit, Katakana Mirip, Persiapan Tes..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-base sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl p-1 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setTab('hiragana')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  tab === 'hiragana'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Hiragana ({HIRAGANA_ITEMS.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('katakana')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  tab === 'katakana'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Katakana ({KATAKANA_ITEMS.length})
              </button>
            </div>

            <div className="text-xs text-[var(--text-secondary)]">
              Dipilih: <span className="font-bold text-[var(--text-primary)]">{selected.length}</span>
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="ml-2 text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Hapus semua
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-1.5">
            {list.map((item) => {
              const active = selected.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggle(item.id)}
                  className={`flex flex-col items-center justify-center py-2 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <span lang="ja" className="font-jp text-base font-semibold leading-tight">{item.kana}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{item.romaji}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 rounded-b-2xl">
          <span className="text-xs tabular-nums text-[var(--text-muted)] min-w-0">
            {canCreate ? `${selected.length} karakter siap dibuat.` : 'Pilih setidaknya 3 karakter untuk grup ini.'}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!canCreate}
              className="px-5 py-2 text-sm font-semibold rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              Buat
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
