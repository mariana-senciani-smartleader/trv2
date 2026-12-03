import type { PrototypeFill } from '../data/prototypeState';
import styles from './PrototypeStatePill.module.css';

export interface PrototypeStatePillProps {
  fill: PrototypeFill;
  label: string;
}

/**
 * Selo do estado do protótipo, desenhado dentro do `leftAction` do TopMenu
 * (botão de 24px logo antes do sininho). O selo cresce pra esquerda a partir
 * da borda direita do botão, então não cobre o sininho.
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
