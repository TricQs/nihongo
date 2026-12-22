import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  ariaLabel?: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  size = 'md',
  ariaLabel,
}) => {
  const isSmall = size === 'sm';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`group relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-card)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
        isSmall ? 'h-5 w-9 p-[2px]' : 'h-6 w-11 p-[2px]'
      } ${
        checked
          ? 'bg-[var(--accent)] border-[var(--accent)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]'
          : 'bg-[var(--bg-elevated)] border-[var(--border-strong)] hover:border-[var(--text-muted)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none block rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isSmall ? 'h-3.5 w-3.5' : 'h-[18px] w-[18px]'
        } ${
          checked
            ? `${isSmall ? 'translate-x-4' : 'translate-x-5'} bg-white shadow-sm`
            : 'translate-x-0 bg-[var(--text-secondary)] group-hover:bg-[var(--text-primary)]'
        }`}
      />
    </button>
  );
};
