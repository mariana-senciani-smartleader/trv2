import { minLengthStatus } from '../../rules';
import styles from './MinLengthCounter.module.css';

interface MinLengthCounterProps {
  /** id ligado ao campo por `aria-describedby`. */
  id: string;
  text: string;
  minCharacters: number;
}

/**
 * "N/M caracteres mínimos" embaixo do campo, à direita, como no `SmlTextareaField` do
 * Smartleader atual: vermelho vazio, amarelo abaixo do mínimo, verde ao atingir.
 * O `CharCounter` do DS conta pra um MÁXIMO (avisa ao se aproximar do limite), o
 * oposto daqui · por isso é local.
 */
export function MinLengthCounter({ id, text, minCharacters }: MinLengthCounterProps) {
  return (
    <span id={id} className={styles.counter} data-status={minLengthStatus(text, minCharacters)} aria-live="polite">
      {text.length}/{minCharacters} caracteres mínimos
    </span>
  );
}
