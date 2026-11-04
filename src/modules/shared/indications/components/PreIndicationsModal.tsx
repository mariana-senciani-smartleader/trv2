import { Badge, Icon, Modal } from '@smartleader/ui';
import styles from './indications.module.css';

interface PreIndicationsModalProps {
  canIndicate: boolean;
  validationCount: number;
  onIndicate: () => void;
  onValidate: () => void;
  onClose: () => void;
}

/**
 * "Escolha uma opção abaixo" (`PreIndicationsModal.vue`) · o líder dentro dos
 * dois períodos escolhe entre indicar os próprios avaliadores e validar as
 * indicações da equipe direta.
 */
export function PreIndicationsModal({ canIndicate, validationCount, onIndicate, onValidate, onClose }: PreIndicationsModalProps) {
  return (
    <Modal open onClose={onClose} size="xl" title="Escolha uma opção abaixo">
      <div className={styles.choices}>
        {canIndicate && (
          <button type="button" className={styles.choice} onClick={onIndicate}>
            <span className={styles.choiceIcon}>
              <Icon name="users-plus" size={40} />
            </span>
            <span className={styles.choiceTitle}>Indicar</span>
          </button>
        )}
        <button type="button" className={styles.choice} onClick={onValidate}>
          <span className={styles.choiceIcon}>
            <Icon name="user-check-01" size={40} />
          </span>
          <span className={styles.choiceTitle}>
            Validar
            <Badge size="md" color="blue">
              {String(validationCount).padStart(2, '0')}
            </Badge>
          </span>
        </button>
      </div>
    </Modal>
  );
}
