import { Badge, Icon, Tooltip } from '@smartleader/ui';
import styles from './warningFlag.module.css';

interface WarningFlagProps {
  label: string;
  /** Detalhe do aviso · tooltip na tela e texto pro leitor de tela. */
  detail: string;
  tone: 'cross' | 'already-evaluator';
}

/**
 * Selo de aviso da validação (card 86ajjhzty) · "Avaliação cruzada" na coluna
 * Status e "Já é avaliador" na coluna Indicado. O detalhe abre no tooltip do DS
 * no hover e no foco pelo teclado; como o tooltip não liga `aria-describedby`,
 * o detalhe também vai como texto só pra leitor de tela, dentro do selo.
 */
export function WarningFlag({ label, detail, tone }: WarningFlagProps) {
  const cross = tone === 'cross';
  return (
    <span className={styles.slot}>
      <Tooltip text={detail} arrow>
        <Badge
          className={styles.flag}
          tabIndex={0}
          size="sm"
          color={cross ? 'warning' : 'gray'}
          icon="icon-leading"
          iconLeading={<Icon name={cross ? 'alert-triangle' : 'user-check-01'} size={12} />}
        >
          {label}
          <span className={styles.srOnly}>: {detail}</span>
        </Badge>
      </Tooltip>
    </span>
  );
}
