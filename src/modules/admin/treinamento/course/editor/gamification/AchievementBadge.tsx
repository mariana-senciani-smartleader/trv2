import type { ReactElement } from 'react';
import { badgeDef } from './achievementBadges';
import styles from './achievementBadge.module.css';

/**
 * Emblemas das conquistas · ilustrações SVG animadas, uma por desafio.
 *
 * As cores são atributos do SVG de propósito: o emblema é uma ilustração com
 * paleta própria (como a arte do certificado), não uma superfície do app. A
 * animação pausa em `prefers-reduced-motion` (ver o CSS ao lado).
 */

/* ── Desenhos ───────────────────────────────────────────────────────────── */

function RocketGlyph(): ReactElement {
  return (
    <g className={styles.rise}>
      <g className={styles.flame}>
        <path d="M36 46c-3 4-3 7 0 10 3-3 3-6 0-10Z" fill="#fb923c" />
        <path d="M36 47c-1.6 2.4-1.6 4.4 0 6.4 1.6-2 1.6-4 0-6.4Z" fill="#fef08a" />
      </g>
      <path d="M36 18c6 5 8 12 8 18l-4 4h-8l-4-4c0-6 2-13 8-18Z" fill="#f8fafc" />
      <circle cx="36" cy="31" r="3.6" fill="#1d4ed8" />
      <path d="M28 34l-5 7h6Z" fill="#ef4444" />
      <path d="M44 34l5 7h-6Z" fill="#ef4444" />
    </g>
  );
}

function TrophyGlyph(): ReactElement {
  return (
    <g>
      <path d="M26 20h20v9a10 10 0 0 1-20 0v-9Z" fill="#fff7d6" />
      <path d="M26 22h-5a7 7 0 0 0 7 7M46 22h5a7 7 0 0 1-7 7" stroke="#fff7d6" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <rect x="33" y="38" width="6" height="7" fill="#fff7d6" />
      <rect x="27" y="45" width="18" height="4.5" rx="2" fill="#fff7d6" />
      <g className={styles.shine}>
        <path d="M31 24l2.2 4.4 4.4 2.2-4.4 2.2L31 37l-2.2-4.2-4.4-2.2 4.4-2.2Z" fill="#ffffff" opacity="0.9" />
      </g>
    </g>
  );
}

function StarGlyph(): ReactElement {
  return (
    <g className={styles.beat}>
      <path
        d="M36 17l5.6 11.4 12.6 1.8-9.1 8.9 2.2 12.5L36 45.7l-11.3 5.9 2.2-12.5-9.1-8.9 12.6-1.8Z"
        fill="#fffbeb"
      />
      <path d="M36 24l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1Z" fill="#fbbf24" />
    </g>
  );
}

function FlameGlyph(): ReactElement {
  return (
    <g className={styles.flicker}>
      <path d="M36 15c9 8 13 14 13 21a13 13 0 0 1-26 0c0-5 3-9 6-13 1 3 2.5 4.5 4 5 0-5 1-9 3-13Z" fill="#fff1e0" />
      <path d="M36 30c4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2-6 6-10Z" fill="#f97316" />
    </g>
  );
}

function TargetGlyph(): ReactElement {
  return (
    <g>
      <circle cx="36" cy="36" r="17" fill="none" stroke="#ecfdf5" strokeWidth="3" />
      <circle cx="36" cy="36" r="10" fill="none" stroke="#ecfdf5" strokeWidth="3" />
      <circle cx="36" cy="36" r="3.6" fill="#ecfdf5" />
      <g className={styles.strike}>
        <path d="M50 22L38 34" stroke="#fde68a" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M50 22l-1.5 6.5L55 27Z" fill="#ef4444" />
      </g>
    </g>
  );
}

function LightbulbGlyph(): ReactElement {
  return (
    <g>
      <g className={styles.glow}>
        <circle cx="36" cy="32" r="17" fill="#fef9c3" opacity="0.55" />
      </g>
      <path d="M36 17a12 12 0 0 1 7 21.8V44H29v-5.2A12 12 0 0 1 36 17Z" fill="#fffbeb" />
      <rect x="30" y="46" width="12" height="3.4" rx="1.7" fill="#e9d5ff" />
      <rect x="31.5" y="51" width="9" height="3.2" rx="1.6" fill="#e9d5ff" />
      <path d="M36 26v10" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

function ShieldGlyph(): ReactElement {
  return (
    <g>
      <path d="M36 16l15 6v12c0 9-6 16-15 20-9-4-15-11-15-20V22Z" fill="#eff6ff" />
      <path d="M29 35.5l5 5.2 9.5-10" stroke="#1d4ed8" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g className={styles.sweep}>
        <rect x="18" y="14" width="7" height="44" fill="#ffffff" opacity="0.45" transform="rotate(18 36 36)" />
      </g>
    </g>
  );
}

function CrownGlyph(): ReactElement {
  return (
    <g>
      <path d="M20 44l-3-20 10 7 9-13 9 13 10-7-3 20Z" fill="#fff1f7" />
      <rect x="20" y="46" width="32" height="5" rx="2.5" fill="#fff1f7" />
      <g className={styles.twinkle}>
        <circle cx="27" cy="38" r="2.6" fill="#f472b6" />
        <circle cx="36" cy="36" r="3" fill="#a855f7" className={styles.delay1} />
        <circle cx="45" cy="38" r="2.6" fill="#f472b6" className={styles.delay2} />
      </g>
    </g>
  );
}

const GLYPHS: Record<string, () => ReactElement> = {
  rocket: RocketGlyph,
  trophy: TrophyGlyph,
  star: StarGlyph,
  flame: FlameGlyph,
  target: TargetGlyph,
  lightbulb: LightbulbGlyph,
  shield: ShieldGlyph,
  crown: CrownGlyph,
};

export interface AchievementBadgeProps {
  badgeId: string;
  size?: number;
  className?: string;
}

export function AchievementBadge({ badgeId, size = 64, className }: AchievementBadgeProps) {
  const def = badgeDef(badgeId);
  const Glyph = GLYPHS[def.id] ?? TrophyGlyph;
  const gradientId = `badge-grad-${def.id}`;

  return (
    <svg
      className={[styles.badge, className].filter(Boolean).join(' ')}
      width={size}
      height={size}
      viewBox="0 0 72 72"
      role="img"
      aria-label={`Emblema ${def.label}`}
    >
      <defs>
        <radialGradient id={gradientId} cx="35%" cy="25%" r="80%">
          <stop offset="0%" stopColor={def.from} />
          <stop offset="100%" stopColor={def.to} />
        </radialGradient>
      </defs>

      <circle className={styles.halo} cx="36" cy="36" r="33" fill={def.ring} opacity="0.35" />
      <circle cx="36" cy="36" r="30" fill={`url(#${gradientId})`} />
      <circle cx="36" cy="36" r="30" fill="none" stroke={def.ring} strokeWidth="2" opacity="0.8" />

      <Glyph />

      <g className={styles.sparkles} fill="#ffffff">
        <circle className={styles.sparkA} cx="12" cy="20" r="2.2" />
        <circle className={styles.sparkB} cx="60" cy="26" r="1.8" />
        <circle className={styles.sparkC} cx="55" cy="58" r="2" />
      </g>
    </svg>
  );
}
