import { useState } from 'react';
import { Icon } from '@smartleader/ui';
import styles from './ProfileCompleteBadge.module.css';

/**
 * Selo permanente de perfil completo · fica ao lado do nome depois dos 100%,
 * no espírito do verificado do LinkedIn.
 *
 * A forma é uma roseta de 8 pontas (dois quadrados arredondados sobrepostos,
 * um girado 45°) em gradiente de marca, com o check por cima.
 *
 * O tooltip é local, e não o `Tooltip` do pacote: o do DS posiciona o painel
 * com `position: fixed` só na abertura e não acompanha o trigger quando a
 * página rola · 120px de scroll viram 120px de vão, e o bico fica flutuando no
 * meio do conteúdo. Aqui ele é `position: absolute` ancorado no próprio selo,
 * então acompanha por construção. Visual copiado do DS (mesmos tokens do
 * `Tooltip`). Ver `.sml-ui-pending/tooltip-reposition-on-scroll.md`.
 */
export interface ProfileCompleteBadgeProps {
  /** No modal de 100% o texto já está na tela · o tooltip vira ruído. */
  withTooltip?: boolean;
  size?: number;
}

export function ProfileCompleteBadge({
  withTooltip = true,
  size = 23,
}: ProfileCompleteBadgeProps = {}) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className={styles.anchor}
      onMouseEnter={withTooltip ? () => setOpen(true) : undefined}
      onMouseLeave={withTooltip ? () => setOpen(false) : undefined}
    >
      <span
        className={styles.seal}
        style={{ width: size, height: size }}
        tabIndex={withTooltip ? 0 : -1}
        role="img"
        aria-label="Perfil completo"
        onFocus={withTooltip ? () => setOpen(true) : undefined}
        onBlur={withTooltip ? () => setOpen(false) : undefined}
      >
        <span className={styles.shape} aria-hidden="true" />
        <span className={styles.shapeRotated} aria-hidden="true" />
        <Icon
          name="check"
          variant="single"
          size={Math.round(size * 0.52)}
          strokeWidth={3.5}
          className={styles.check}
        />
      </span>

      {withTooltip && open && (
        <span className={styles.tipWrap}>
          <span className={styles.tip} role="tooltip">
            <span className={styles.arrow} aria-hidden="true" />
            <span className={styles.tipTitle}>Perfil completo</span>
            <span className={styles.tipText}>
              Todas as informações do perfil estão preenchidas.
            </span>
          </span>
        </span>
      )}
    </span>
  );
}

export default ProfileCompleteBadge;
