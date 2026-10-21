import {
  Crown,
  Gift,
  Heart,
  Lightbulb,
  Medal,
  Rocket,
  Shield,
  Star,
  Target,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { BADGE_ARTWORK_TONES, type BadgeArtwork } from '../data/badges';
import styles from './BadgeArt.module.css';

const ARTWORK_ICONS: Record<BadgeArtwork, LucideIcon> = {
  rocket: Rocket,
  target: Target,
  users: Users,
  trophy: Trophy,
  star: Star,
  heart: Heart,
  lightbulb: Lightbulb,
  shield: Shield,
  zap: Zap,
  crown: Crown,
  medal: Medal,
  gift: Gift,
};

export type BadgeArtSize = 'sm' | 'md' | 'lg';

const ICON_SIZE: Record<BadgeArtSize, number> = { sm: 16, md: 28, lg: 48 };

export interface BadgeArtProps {
  artwork: BadgeArtwork;
  /** Imagem enviada pelo admin · vence a arte de ícone. */
  imageUrl?: string;
  size?: BadgeArtSize;
}

/** Arte do emblema · a imagem enviada ou, nos emblemas de exemplo, um ícone. */
export function BadgeArt({ artwork, imageUrl, size = 'md' }: BadgeArtProps) {
  if (imageUrl) {
    return <img className={styles.image} data-size={size} src={imageUrl} alt="" />;
  }
  const Icon = ARTWORK_ICONS[artwork];
  return (
    <span className={styles.art} data-tone={BADGE_ARTWORK_TONES[artwork]} data-size={size} aria-hidden>
      <Icon size={ICON_SIZE[size]} strokeWidth={1.75} />
    </span>
  );
}
