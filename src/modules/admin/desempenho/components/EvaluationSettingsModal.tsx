import { useState } from 'react';
import { Alert, Button, Icon, Modal } from '@smartleader/ui';
import { SETTING_SECTIONS } from '../data/evaluationSettings';
import type { EvaluationSettings, PermissionLevel } from '../types';
import SettingRow from './SettingRow';
import styles from './EvaluationSettingsModal.module.css';

interface EvaluationSettingsModalProps {
  open: boolean;
  settings: EvaluationSettings;
  onClose: () => void;
  onSave: (settings: EvaluationSettings) => void;
}

/**
 * Configurações do ciclo avaliativo · mesmo formato do modal de Configurações de
 * visibilidade do organograma (`size="xl"` + `maxHeight="viewport"` + featured
 * icon), com header e rodapé sticky e corpo rolável.
 *
 * Edita um draft próprio · fechar descarta, "Salvar" commita. O consumidor passa
 * `key` pra garantir draft limpo a cada abertura.
 */
export default function EvaluationSettingsModal({
  open,
  settings,
  onClose,
  onSave,
}: EvaluationSettingsModalProps) {
  const [draft, setDraft] = useState<EvaluationSettings>(settings);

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
      size="xl"
      maxHeight="viewport"
      title="Configurações"
      subtitle="Defina o que aparece nos indicadores e o que o administrador comum pode fazer"
      featuredIcon={<Icon name="settings-01" variant="single" size={22} strokeWidth={1.75} />}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => onSave(draft)}>
            Salvar
          </Button>
        </>
      }
    >
      {SETTING_SECTIONS.map((section) => (
        <section key={section.id} className={styles.section}>
          {section.title && <h3 className={styles.sectionTitle}>{section.title}</h3>}
          {section.description && (
            /* `size` fica no default "floating" · o "full-width" zera radius e as
               bordas de cima/laterais (é banner de sangrar no container). */
            <Alert className={styles.sectionAlert} color="warning" title={section.description} />
          )}

          <div className={styles.rows}>
            {section.items.map((item) => (
              <SettingRow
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
