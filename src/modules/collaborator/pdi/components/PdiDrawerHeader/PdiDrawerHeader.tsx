import { Avatar, Button, Icon } from '@smartleader/ui';
import type { Person } from '../../data/types';
import styles from './PdiDrawerHeader.module.css';

export interface PdiDrawerHeaderProps {
  person: Person;
  pdiCount: number;
  onClose: () => void;
  onCreateFromScratch: () => void;
}

export function PdiDrawerHeader({ person, pdiCount, onClose, onCreateFromScratch }: PdiDrawerHeaderProps) {
  return (
    <header className={styles.header}>
      <button type="button" className={styles.backPill} onClick={onClose}>
        <Icon name="chevron-left" size={16} />
        Fechar PDI
      </button>

      <div className={styles.profile}>
        <Avatar size="md" src={person.avatarUrl} alt={person.name} />
        <div className={styles.profileText}>
          <span className={styles.profileName}>{person.name}</span>
          <span className={styles.profileRole}>{person.role}</span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          iconLeading={<Icon name="plus" size={16} />}
          onClick={onCreateFromScratch}
        >
          Criar PDI do zero
        </Button>
      </div>

      <div className={styles.metaRow}>
        <span className={styles.counter} data-has={pdiCount > 0 ? 'true' : 'false'}>
          <Icon name={pdiCount > 0 ? 'check-circle' : 'target-04'} size={14} />
          {pdiCount} {pdiCount === 1 ? 'PDI adicionado' : 'PDIs adicionados'}
        </span>
      </div>
    </header>
  );
}
