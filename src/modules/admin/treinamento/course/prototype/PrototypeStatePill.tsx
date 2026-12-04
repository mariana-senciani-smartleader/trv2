import type { PrototypeFill } from '../data/prototypeState';
import styles from './PrototypeStatePill.module.css';

export interface PrototypeStatePillProps {
  fill: PrototypeFill;
  label: string;
}

/**
 * Selo do estado do protótipo, desenhado dentro do `leftAction` do TopMenu
 * (botão de 24px logo antes do sininho). Pílula "solta" · quem posiciona o
 * grupo (e o `RoleViewBadge` ao lado) fora da borda do botão é o
 * `TopMenuLeftBadges`.
 */
export function PrototypeStatePill({ fill, label }: PrototypeStatePillProps) {
  return (
    <span className={styles.pill} data-fill={fill} aria-hidden="true">
      <span className={styles.dot} />
      <span className={styles.caption}>Protótipo</span>
      {label}
    </span>
  );
}
