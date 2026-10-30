import { Icon } from '@smartleader/ui';
import styles from './EditAction.module.css';

/** Botão de editar seção · ícone só, no canto direito do card. */
export function EditAction({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button type="button" className={styles.iconAction} aria-label={`Editar ${label}`} onClick={onClick}>
      <Icon name="edit-02" variant="single" size={16} strokeWidth={1.75} />
    </button>
  );
}

export default EditAction;
