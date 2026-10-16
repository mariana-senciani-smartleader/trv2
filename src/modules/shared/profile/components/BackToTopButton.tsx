import { Icon } from '@smartleader/ui';
import styles from './BackToTopButton.module.css';

export interface BackToTopButtonProps {
  onClick: () => void;
}

/**
 * Volta ao topo · aparece depois que a página rola (inclusive no scroll suave
 * que o indicador de completude dispara ao ir até uma seção).
 */
export function BackToTopButton({ onClick }: BackToTopButtonProps) {
  return (
    <button type="button" className={styles.button} onClick={onClick} aria-label="Voltar ao topo">
      <Icon name="arrow-up" variant="single" size={18} strokeWidth={2} />
    </button>
  );
}

export default BackToTopButton;
