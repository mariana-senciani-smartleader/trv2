import type { ReactNode } from 'react';
import { BadgeCheck } from 'lucide-react';
import styles from './SmartAppCard.module.css';

type PlanType = 'basic' | 'pro';
type ProductStatus = 'default' | 'new';

interface SmartAppCardProps {
  icon: ReactNode;
  name: string;
  description: string;
  plan: PlanType;
  status?: ProductStatus;
  iconGradientFrom: string;
  iconGradientTo: string;
  accentColor?: string;
  index?: number;
  onClick?: () => void;
}

export default function SmartAppCard({
  icon,
  name,
  description,
  plan,
  status = 'default',
  iconGradientFrom,
  iconGradientTo,
  accentColor,
  index = 0,
  onClick,
}: SmartAppCardProps) {
  const planLabel = plan === 'pro' ? 'Plano PRO' : 'Plano Básico';
  const isAddon = !!accentColor;

  return (
    <button
      className={`${styles.card} ${isAddon ? styles.cardAccent : ''}`}
      style={{
        '--card-index': index,
        '--icon-from': iconGradientFrom,
        '--icon-to': iconGradientTo,
        ...(accentColor ? { '--accent': accentColor } : {}),
      } as React.CSSProperties}
      onClick={onClick}
      type="button"
    >
      <div className={styles.header}>
        <div className={styles.iconSquare}>
          {icon}
        </div>
        <span className={`${styles.planBadge} ${plan === 'pro' ? styles.planPro : styles.planBasic}`}>
          {plan === 'pro' && <BadgeCheck size={14} />}
          {planLabel}
        </span>
      </div>

      <div className={styles.titleRow}>
        <h3 className={styles.name}>{name}</h3>
        {status === 'new' && (
          <span className={styles.newBadge}>Novo</span>
        )}
      </div>
      <p className={styles.description}>{description}</p>
    </button>
  );
}

export type { SmartAppCardProps, PlanType, ProductStatus };
