import { FeaturedIcon, Icon, Modal } from '@smartleader/ui';
import { ACTIVITY_ICON } from '../../activityIcons';
import { ACTIVITY_GROUPS, ACTIVITY_TYPES } from '../../rules/course';
import type { ActivityType } from '../../types';
import styles from './modals.module.css';

export interface ActivityTypeModalProps {
  open: boolean;
  onClose: () => void;
  onPick: (type: ActivityType) => void;
}

/**
 * Seletor de tipo do "⊕ Conteúdo" · os mesmos 8 tipos do menu de lista,
 * agora numa grade de cards agrupada. A escolha abre o mesmo formulário.
 */
export function ActivityTypeModal({ open, onClose, onPick }: ActivityTypeModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Adicionar conteúdo"
      subtitle="Escolha o tipo de atividade."
      size="lg"
      featuredIcon={<Icon name="layers-three-01" size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* A grade de tipos passa da tela em notebook · o corpo é que rola. */
      maxHeight="viewport"
    >
      <div className={styles.stack}>
        {ACTIVITY_GROUPS.map((group) => (
          <section key={group.id} className={styles.typeGroup} aria-label={group.label}>
            <h4 className={styles.sectionLabel}>{group.label}</h4>
            <div className={styles.typeGrid}>
              {group.types.map((type) => (
                <button key={type} type="button" className={styles.typeCard} onClick={() => onPick(type)}>
                  <FeaturedIcon size="sm" variant="brand" tinted>
                    <Icon name={ACTIVITY_ICON[type]} size={18} />
                  </FeaturedIcon>
                  <span className={styles.typeText}>
                    <span className={styles.typeLabel}>{ACTIVITY_TYPES[type].label}</span>
                    <span className={styles.typeDescription}>{ACTIVITY_TYPES[type].description}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Modal>
  );
}
