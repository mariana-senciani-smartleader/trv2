import { useState } from 'react';
import { Alert, Button, Modal, SegmentedControl } from '@smartleader/ui';
import { PERMISSION_GROUPS } from '../data/permissionSections';
import type { PermissionGroupId, PermissionLevel, PermissionSettings } from '../types';
import PermissionCard from './PermissionCard';
import styles from './PermissionsModal.module.css';

interface PermissionsModalProps {
  open: boolean;
  settings: PermissionSettings;
  onClose: () => void;
  onSave: (settings: PermissionSettings) => void;
}

/**
 * Modal Configurar Permissões · group button escolhe o grupo (Grupo de usuários
 * ou Administrador Comum) e o corpo lista os cards de permissão do grupo ativo.
 *
 * O modal edita um draft próprio · "Cancelar" descarta, "Salvar permissões"
 * commita. O `key` no consumidor garante draft limpo a cada abertura.
 */
export default function PermissionsModal({
  open,
  settings,
  onClose,
  onSave,
}: PermissionsModalProps) {
  const [draft, setDraft] = useState<PermissionSettings>(settings);
  const [groupId, setGroupId] = useState<PermissionGroupId>(PERMISSION_GROUPS[0].id);

  const activeGroup =
    PERMISSION_GROUPS.find((group) => group.id === groupId) ?? PERMISSION_GROUPS[0];

  function setToggle(key: string, checked: boolean) {
    setDraft((prev) => ({ ...prev, toggles: { ...prev.toggles, [key]: checked } }));
  }

  function setLevel(key: string, level: PermissionLevel) {
    setDraft((prev) => ({ ...prev, levels: { ...prev.levels, [key]: level } }));
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Configurar Permissões"
      size="xl"
      maxHeight="viewport"
      divider
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => onSave(draft)}>
            Salvar permissões
          </Button>
        </>
      }
    >
      <div className={styles.groupSwitch}>
        <SegmentedControl
          ariaLabel="Grupo de permissões"
          value={groupId}
          onChange={setGroupId}
          options={PERMISSION_GROUPS.map((group) => ({
            value: group.id,
            label: group.label,
          }))}
        />
      </div>

      {activeGroup.notice && (
        /* `size` fica no default "floating" · o "full-width" zera radius e as
           bordas de cima/laterais de propósito (é banner de sangrar no container,
           só borda inferior), o que quebra dentro do corpo com padding da modal.
           Sem `onClose` · é ressalva permanente, não notificação. */
        <Alert className={styles.notice} color="warning" title={activeGroup.notice} />
      )}

      {activeGroup.sections.map((section) => (
        <section key={section.id} className={styles.section}>
          <h3 className={styles.sectionTitle}>{section.title}</h3>
          <div className={styles.cardList}>
            {section.items.map((item) => (
              <PermissionCard
                key={item.key}
                item={item}
                checked={draft.toggles[item.key] ?? false}
                level={draft.levels[item.key] ?? 'allowed'}
                onToggleChange={(checked) => setToggle(item.key, checked)}
                onLevelChange={(level) => setLevel(item.key, level)}
              />
            ))}
          </div>
        </section>
      ))}
    </Modal>
  );
}
