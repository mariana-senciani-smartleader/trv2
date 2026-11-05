import { HelpIcon } from '@smartleader/ui';
import styles from './FlagHeader.module.css';

/** Cabeçalho de coluna de permissão · rótulo + ajuda com o efeito no perfil. */
export function FlagHeader({ header, help }: { header: string; help: string }) {
  return (
    <span className={styles.headerHelp}>
      {header}
      <HelpIcon text={header} supportingText={help} ariaLabel={`O que é ${header}`} size={16} />
    </span>
  );
}
