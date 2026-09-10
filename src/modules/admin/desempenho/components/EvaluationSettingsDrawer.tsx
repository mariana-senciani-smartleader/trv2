import { useState } from 'react';
import { Alert, Button, Sheet } from '@smartleader/ui';
import { SETTING_SECTIONS } from '../data/evaluationSettings';
import type { EvaluationSettings, PermissionLevel } from '../types';
import SettingRow from './SettingRow';
import styles from './EvaluationSettingsDrawer.module.css';

interface EvaluationSettingsDrawerProps {
  open: boolean;
  settings: EvaluationSettings;
  onClose: () => void;
  onSave: (settings: EvaluationSettings) => void;
}

/**
 * Drawer de Configurações do ciclo avaliativo · `Sheet` do DS, desliza da
 * direita.
 *
 * Edita um draft próprio · fechar descarta, "Salvar" commita. O consumidor passa
 * `key` pra garantir draft limpo a cada abertura.
 */
export default function EvaluationSettingsDrawer({
  open,
  settings,
  onClose,
  onSave,
}: EvaluationSettingsDrawerProps) {
  const [draft, setDraft] = useState<EvaluationSettings>(settings);

  function setToggle(key: string, checked: boolean) {
    setDraft((prev) => ({ ...prev, toggles: { ...prev.toggles, [key]: checked } }));
  }

  function setLevel(key: string, level: PermissionLevel) {
    setDraft((prev) => ({ ...prev, levels: { ...prev.levels, [key]: level } }));
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Configurações"
      size="lg"
      actions={
        <Button variant="primary" className={styles.saveButton} onClick={() => onSave(draft)}>
          Salvar
        </Button>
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
    </Sheet>
  );
}
