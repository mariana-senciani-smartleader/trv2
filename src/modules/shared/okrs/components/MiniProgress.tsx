import { ProgressBar } from '@smartleader/ui';
import styles from '../styles/kr.module.css';

interface MiniProgressProps {
  value: number;
  /** Texto à direita da barra · omitido = o próprio percentual arredondado. */
  label?: string;
  /** Sobrescreve o peso da fonte do valor · omitido = peso padrão (500) do estilo. */
  labelWeight?: number;
  /** Sobrescreve a cor do valor · omitido = cor padrão (text-secondary) do estilo. */
  labelColor?: string;
}

/**
 * Barra de progresso com o valor à direita.
 *
 * A BARRA é o `ProgressBar` do `@smartleader/ui`. Aqui mora só a composição · a
 * linha flex e o texto do valor, que o DS não oferece. Até 25/10/2026 este
 * componente desenhava o próprio track e fill, duplicando clamp, radius,
 * transição e o `prefers-reduced-motion` do DS · saiu na revisão do Bruno.
 *
 * **Quem precisa só da barra importa o `ProgressBar` direto**, sem passar por
 * aqui · era o que o antigo `hideLabel` fazia.
 *
 * O `flex: 1` vive num wrapper e não numa classe passada ao `ProgressBar`: o DS é
 * fonte de verdade do visual dele, e o que o módulo tem a dizer é só onde o
 * elemento fica na linha.
 *
 * O preenchimento trava em 100% (o DS clampa) e o label mostra o valor real, pra
 * superávit continuar visível.
 */
export default function MiniProgress({
  value,
  label,
  labelWeight,
  labelColor,
}: MiniProgressProps) {
  const display = Math.max(0, Math.round(value));
  return (
    <div className={styles.miniProgress}>
      <div className={styles.miniProgressBar}>
        <ProgressBar value={value} size="sm" label={`${display}%`} />
      </div>
      <span
        className={styles.miniProgressLabel}
        style={labelWeight || labelColor ? { fontWeight: labelWeight, color: labelColor } : undefined}
      >
        {label ?? `${display}%`}
      </span>
    </div>
  );
}
