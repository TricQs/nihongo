import React from 'react';

export interface NihongoIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

const baseProps = (size: number, className?: string): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className,
});

/* ============================================================================
   Nihongo Desu Custom Navigation & Module Icon Set
   Cohesive 24x24 optical grid, 1.75px stroke, rounded terminals, subtle
   duotone accent fill (currentColor @ 15%) tuned for Dark & Light modes.
   ============================================================================ */

/** 1. Jalur Belajar — Japanese Torii gate arch framing the study path */
export const JalurBelajarIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M3.5 6.5c3.5-1.2 13.5-1.2 17 0" />
    <path d="M5 10h14" />
    <rect x="7" y="6.2" width="10" height="3.8" fill="currentColor" fillOpacity="0.14" stroke="none" />
    <path d="M7.5 6.5V20" />
    <path d="M16.5 6.5V20" />
    <path d="M12 6.2V10" />
    <path d="M9.75 19.5h4.5" strokeOpacity="0.65" />
  </svg>
);

/** 2. Latihan Kana — Japanese study card with calligraphic brush stroke */
export const LatihanKanaIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="3.5" y="4" width="17" height="16" rx="3.5" fill="currentColor" fillOpacity="0.13" />
    <path d="M8.25 9.25h7.5" />
    <path d="M12 7.25c-.3 3.2-.6 6.2-1.2 8.75" />
    <path d="M14.75 11.75c-.5 3.1-2.5 4.75-4.75 4.75-1.35 0-2.1-.75-2.1-1.9 0-1.55 1.75-2.85 4.2-2.85 2.15 0 3.7 1.15 3.7 2.85 0 1.2-.65 2.05-1.7 2.45" />
  </svg>
);

/** 3. Tabel Kana — Vowel-aligned Gojuon matrix with active vowel cell */
export const TabelKanaIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="3.5" y="4" width="17" height="16" rx="3" />
    <rect x="3.5" y="4" width="5.7" height="5.5" rx="1" fill="currentColor" fillOpacity="0.22" stroke="none" />
    <path d="M9.2 4v16" />
    <path d="M14.8 4v16" />
    <path d="M3.5 9.5h17" />
    <path d="M3.5 14.75h17" />
  </svg>
);

/** 4. Statistik — Calm stepped mastery bars on hairline baseline */
export const StatistikIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="4" y="13.5" width="3.8" height="6" rx="1.2" fill="currentColor" fillOpacity="0.13" />
    <rect x="10.1" y="9.5" width="3.8" height="10" rx="1.2" fill="currentColor" fillOpacity="0.13" />
    <rect x="16.2" y="5" width="3.8" height="14.5" rx="1.2" fill="currentColor" fillOpacity="0.22" />
    <path d="M3 19.5h18" />
  </svg>
);

/** 5. Kosakata Bab — Ring-bound Japanese Tangocho vocab flashcard deck */
export const KosakataIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="4.5" y="7" width="15" height="12.5" rx="2.5" fill="currentColor" fillOpacity="0.14" />
    <path d="M7 7V5.5A1.5 1.5 0 0 1 8.5 4h9A1.5 1.5 0 0 1 19 5.5V7" />
    <circle cx="8.25" cy="11" r="1.1" fill="currentColor" stroke="none" />
    <path d="M11.25 11.25h5" />
    <path d="M8 15h8.25" />
  </svg>
);

/** 6. Pola Kalimat — Interlocking sentence & particle blocks */
export const PolaKalimatIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="3.5" y="5" width="7.5" height="6.5" rx="2" fill="currentColor" fillOpacity="0.15" />
    <rect x="13" y="12.5" width="7.5" height="6.5" rx="2" fill="currentColor" fillOpacity="0.15" />
    <path d="M11 8.25h4a2 2 0 0 1 2 2v2.25" />
    <path d="M7.25 11.5v2.25a2 2 0 0 0 2 2H13" />
  </svg>
);

/** 7. Kanji Dasar — Genko Yoshi writing grid frame with brush mark */
export const KanjiIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="currentColor" fillOpacity="0.11" />
    <path d="M12 3.75v2" strokeOpacity="0.5" />
    <path d="M12 18.25v2" strokeOpacity="0.5" />
    <path d="M3.75 12h2" strokeOpacity="0.5" />
    <path d="M18.25 12h2" strokeOpacity="0.5" />
    <path d="M8.25 9.25h7.5" />
    <path d="M12 7.5v8.75" />
    <path d="M8.5 16c1.5-1.2 2.75-2.6 3.5-4.25.75 1.65 2 3.05 3.5 4.25" />
  </svg>
);

/** 8. Kalimat & Kaiwa — Dual overlapping dialogue bubbles (Sensei & Kamu) */
export const KaiwaIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M4.5 6.5A2.5 2.5 0 0 1 7 4h6.5A2.5 2.5 0 0 1 16 6.5v4A2.5 2.5 0 0 1 13.5 13H8.5l-3 2.5v-2.8A2.4 2.4 0 0 1 4.5 10.5v-4Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M16 9.5h1.5a2 2 0 0 1 2 2v3.2a2 2 0 0 1-1 1.75v2.3l-2.75-2H11.5a2 2 0 0 1-2-2V13" />
    <path d="M8 8.25h4.5" />
  </svg>
);

/** 9. Terjemahan — Bidirectional ID <-> JP exchange mark */
export const TerjemahanIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="3.5" y="4" width="17" height="16" rx="3.5" fill="currentColor" fillOpacity="0.1" />
    <path d="M7.5 9.5h9" />
    <path d="m14 7 2.5 2.5L14 12" />
    <path d="M16.5 14.5h-9" />
    <path d="m10 12-2.5 2.5L10 17" />
  </svg>
);

/** 10. Pengaturan — Minimalist precision two-rail studio sliders */
export const PengaturanIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M4 8.5h4.5" />
    <path d="M13.5 8.5H20" />
    <circle cx="11" cy="8.5" r="2.5" fill="currentColor" fillOpacity="0.18" />
    <path d="M4 15.5h7.5" />
    <path d="M16.5 15.5H20" />
    <circle cx="14" cy="15.5" r="2.5" fill="currentColor" fillOpacity="0.18" />
  </svg>
);

/** 11. Konjugasi N5 — Morphing verb-stem cycle arrows */
export const KonjugasiIcon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="4" y="4.5" width="7" height="6" rx="1.8" fill="currentColor" fillOpacity="0.16" />
    <rect x="13" y="13.5" width="7" height="6" rx="1.8" fill="currentColor" fillOpacity="0.16" />
    <path d="M13.5 7.5h3a2 2 0 0 1 2 2v1.5" />
    <path d="m16.75 9.5 1.75 1.75 1.75-1.75" />
    <path d="M10.5 16.5h-3a2 2 0 0 1-2-2V13" />
    <path d="m7.25 14.5-1.75-1.75-1.75 1.75" />
  </svg>
);

/** 12. Simulasi Ujian JLPT N5 — Timed exam sheet with precision seal */
export const SimulasiN5Icon: React.FC<NihongoIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="4.5" y="3.5" width="15" height="17" rx="2.75" fill="currentColor" fillOpacity="0.12" />
    <path d="M8.5 8.5h7" />
    <path d="M8.5 12h4.5" />
    <circle cx="15" cy="15.25" r="2.25" fill="currentColor" fillOpacity="0.22" />
    <path d="M8.5 15.5h2.5" />
  </svg>
);

/** Celebration crest replacing raw party-popper emoji on Vocab & Kanji completion cards */
export const CompletionCrestIcon: React.FC<NihongoIconProps> = ({ size = 40, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.14" />
    <circle cx="12" cy="12" r="5.75" strokeOpacity="0.45" strokeDasharray="2 2.5" />
    <path d="m9.25 12.25 2 2 3.75-4.25" strokeWidth="2.1" />
  </svg>
);

/* ============================================================================
   Bespoke Badge Seal & Crest Icons (Replaces 100% of OS Emojis in Badges!)
   Genuine Japanese typographic seals (あ, ゛, ゃ, ア, 漢) render as crisp
   font-jp Hanko characters; all other badges render matched custom SVGs.
   ============================================================================ */

const TYPOGRAPHIC_SEALS: Record<string, string> = {
  'kana-first-row': 'あ',
  'kana-yoon': 'ゃ',
  'kana-katakana-start': 'ア',
  'lpk-kanji-10': '漢',
};

interface BadgeEmblemProps {
  badgeId: string;
  size?: number;
  className?: string;
}

export const BadgeEmblem: React.FC<BadgeEmblemProps> = ({ badgeId, size = 20, className }) => {
  const sealChar = TYPOGRAPHIC_SEALS[badgeId];
  if (sealChar) {
    return (
      <span
        lang="ja"
        aria-hidden="true"
        className={`font-jp font-bold leading-none select-none ${className ?? ''}`}
        style={{ fontSize: `${size}px` }}
      >
        {sealChar}
      </span>
    );
  }

  const p = baseProps(size, className);

  switch (badgeId) {
    case 'open-3': // Sprout
      return (
        <svg {...p}>
          <path d="M12 20v-8" />
          <path d="M12 13c-4.5 0-7-2.5-7-6.5 4.2 0 7 2.2 7 6.5Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 11c3.8 0 6.5-2.1 6.5-5.5-3.8 0-6.5 1.8-6.5 5.5Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M8.5 20h7" />
        </svg>
      );
    case 'open-7': // Flame
      return (
        <svg {...p}>
          <path
            d="M12.2 3.5c.8 3.2 4.8 5.2 4.8 9.2a5 5 0 0 1-10 0c0-2.1 1.1-3.9 2.3-5.2.1 1.4.8 2.2 1.6 2.5-.3-2.5.4-4.7 1.3-6.5Z"
            fill="currentColor"
            fillOpacity="0.18"
          />
        </svg>
      );
    case 'open-30': // Discipline bolt
    case 'kana-katakana-basic':
      return (
        <svg {...p}>
          <path
            d="M13 3.5 5.8 13h5.4l-1.2 7.5 7.2-9.5h-5.4L13 3.5Z"
            fill="currentColor"
            fillOpacity="0.16"
          />
        </svg>
      );
    case 'target-1': // Target bullseye
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'target-7': // Trophy cup
      return (
        <svg {...p}>
          <path d="M7.5 4.5h9v5.2a4.5 4.5 0 0 1-9 0V4.5Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M7.5 6.5H5a2 2 0 0 0 0 4h2.5" />
          <path d="M16.5 6.5H19a2 2 0 0 1 0 4h-2.5" />
          <path d="M12 14.2V19" />
          <path d="M8.5 19.5h7" />
        </svg>
      );
    case 'target-30': // Crown
      return (
        <svg {...p}>
          <path
            d="M4.5 17.5 3.5 8l4.75 3.5L12 5.5l3.75 6L20.5 8l-1 9.5H4.5Z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M5.5 20h13" />
        </svg>
      );
    case 'kana-hiragana-basic': // Sakura 5-petal crest
      return (
        <svg {...p}>
          <circle cx="12" cy="7.2" r="2.6" fill="currentColor" fillOpacity="0.15" />
          <circle cx="16.5" cy="10.5" r="2.6" fill="currentColor" fillOpacity="0.15" />
          <circle cx="14.8" cy="15.8" r="2.6" fill="currentColor" fillOpacity="0.15" />
          <circle cx="9.2" cy="15.8" r="2.6" fill="currentColor" fillOpacity="0.15" />
          <circle cx="7.5" cy="10.5" r="2.6" fill="currentColor" fillOpacity="0.15" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'kana-dakuten': // Optically centered Dakuten (tenten) + Handakuten (maru) strokes
      return (
        <svg {...p}>
          <path d="M6.5 8.5 9.25 12" strokeWidth="2.1" />
          <path d="M10.5 7.25 13.25 10.75" strokeWidth="2.1" />
          <circle cx="16.75" cy="14.75" r="3" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case 'kana-similar': // Twin focus lens
      return (
        <svg {...p}>
          <circle cx="9" cy="12" r="4.25" fill="currentColor" fillOpacity="0.14" />
          <circle cx="15" cy="12" r="4.25" fill="currentColor" fillOpacity="0.14" />
          <circle cx="9" cy="12" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="12" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'kana-all': // Master medal ribbon
      return (
        <svg {...p}>
          <circle cx="12" cy="9.5" r="5.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 14.3 7.5 20.5 12 18.2l4.5 2.3-1.5-6.2" />
          <path d="m10.25 9.6 1.25 1.3 2.5-2.6" />
        </svg>
      );
    case 'stage-explorer': // Compass rose
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8.25" fill="currentColor" fillOpacity="0.12" />
          <polygon points="15.2,8.8 13.4,13.4 8.8,15.2 10.6,10.6" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );
    case 'stage-word': // Word sheet
      return (
        <svg {...p}>
          <rect x="5" y="4" width="14" height="16" rx="2.5" fill="currentColor" fillOpacity="0.13" />
          <path d="M8.5 9h7" />
          <path d="M8.5 12.5h7" />
          <path d="M8.5 16h4.5" />
        </svg>
      );
    case 'stage-typist': // Keycaps
      return (
        <svg {...p}>
          <rect x="3.5" y="6" width="17" height="12" rx="2.5" fill="currentColor" fillOpacity="0.13" />
          <path d="M7 10h1.5M11.25 10h1.5M15.5 10H17" />
          <path d="M8.5 14h7" />
        </svg>
      );
    case 'stage-ears': // Listening headphones
      return (
        <svg {...p}>
          <path d="M5 14v-2a7 7 0 0 1 14 0v2" />
          <rect x="4" y="13.5" width="3.5" height="5.5" rx="1.5" fill="currentColor" fillOpacity="0.18" />
          <rect x="16.5" y="13.5" width="3.5" height="5.5" rx="1.5" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 'stage-stroke': // Calligraphy fude brush
      return (
        <svg {...p}>
          <path d="M18.5 4.5 10 13" />
          <path
            d="M10 13c-1.8.4-3 1.7-3.5 3.6-.3 1.1-.8 2-2 2.4 2.1.4 4.7-.2 6.2-1.8 1.2-1.2 1.3-2.9-.7-4.2Z"
            fill="currentColor"
            fillOpacity="0.18"
          />
        </svg>
      );
    case 'stage-draw': // Freehand nib
      return (
        <svg {...p}>
          <path d="m14.5 5 4.5 4.5-9.5 9.5H5v-4.5L14.5 5Z" fill="currentColor" fillOpacity="0.15" />
          <path d="m12.5 7 4.5 4.5" />
        </svg>
      );
    case 'stage-perfect': // Faceted gem
      return (
        <svg {...p}>
          <polygon points="7,5 17,5 20.5,10 12,19.5 3.5,10" fill="currentColor" fillOpacity="0.16" />
          <path d="M3.5 10h17" />
          <path d="M9.5 5 8 10l4 9.5 4-9.5-1.5-5" />
        </svg>
      );
    case 'practice-first': // North star
      return (
        <svg {...p}>
          <polygon
            points="12,3.8 14.4,9.1 20.2,9.7 15.8,13.6 17.1,19.3 12,16.3 6.9,19.3 8.2,13.6 3.8,9.7 9.6,9.1"
            fill="currentColor"
            fillOpacity="0.16"
          />
        </svg>
      );
    case 'practice-all-stages': // 3x3 completed stage grid
      return (
        <svg {...p}>
          <rect x="4" y="4" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="9.75" y="4" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="15.5" y="4" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="4" y="9.75" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="9.75" y="9.75" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="15.5" y="9.75" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="4" y="15.5" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="9.75" y="15.5" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="15.5" y="15.5" width="4.5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 'practice-100-stages': // Seal ring 100
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8.25" fill="currentColor" fillOpacity="0.14" />
          <path d="M7.5 14.5v-5L6.2 10.5" />
          <rect x="10" y="9.5" width="3.2" height="5" rx="1.5" />
          <rect x="15" y="9.5" width="3.2" height="5" rx="1.5" />
        </svg>
      );
    case 'practice-1000-correct': // Ascending summit
      return (
        <svg {...p}>
          <path d="M3.5 18.5 9.5 9l4 5 2.5-3.2 4.5 7.7H3.5Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 4.5v3" />
          <path d="M12 4.5l3 1.2-3 1.2" />
        </svg>
      );
    case 'lpk-vocab-50':
      return <KosakataIcon size={size} className={className} />;
    case 'lpk-grammar-5':
      return <PolaKalimatIcon size={size} className={className} />;
    case 'lpk-sentence-10':
      return <KaiwaIcon size={size} className={className} />;
    case 'lpk-nikki-1': // Nikki notebook
      return (
        <svg {...p}>
          <rect x="5" y="4" width="14" height="16" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M8.5 4v16" />
          <path d="M11.5 9h4.5" />
          <path d="M11.5 12.5h4.5" />
          <path d="M11.5 16h3" />
        </svg>
      );
    case 'lpk-kanji-50': // Japanese pagoda / monument
      return (
        <svg {...p}>
          <path d="M12 3.5v2" />
          <path d="M7 7.5 12 5.5l5 2" />
          <path d="M5.5 12l6.5-2 6.5 2" />
          <rect x="7.5" y="12" width="9" height="7.5" fill="currentColor" fillOpacity="0.15" />
          <path d="M4.5 19.5h15" />
          <path d="M12 12v7.5" />
        </svg>
      );
    default:
      return <CompletionCrestIcon size={size} className={className} />;
  }
};
