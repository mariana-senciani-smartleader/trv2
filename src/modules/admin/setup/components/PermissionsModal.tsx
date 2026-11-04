import { useState } from 'react';
import { Button, Modal, Tabs } from '@smartleader/ui';
import { PERMISSION_TABS } from '../data/permissionTabs';
import type { PermissionLevel, PermissionSettings, PermissionTabId } from '../types';
import PermissionsList from './PermissionsList';
import styles from './PermissionsModal.module.css';

interface PermissionsModalProps {
  open: boolean;
  settings: PermissionSettings;
  onClose: () => void;
  onSave: (settings: PermissionSettings) => void;
}

/**
 * Modal Configurar Permissões · uma aba por frente (Avaliações e Gestão de
 * colaboradores) e, dentro dela, a lista de cards de permissão.
 *
 * O modal edita um draft próprio · "Cancelar" descarta, "Salvar permissões"
 * commita. O `key` no consumidor garante draft limpo a cada abertura.
 *
 * A aba é estado local e não vai pra URL · o modal é uma sobreposição da tela de
 * Administradores, não um destino navegável (invariante 16).
 */
export default function PermissionsModal({
  open,
  settings,
  onClose,
  onSave,
}: PermissionsModalProps) {
  const [draft, setDraft] = useState<PermissionSettings>(settings);
  const [tabId, setTabId] = useState<PermissionTabId>(PERMISSION_TABS[0].id);

  const activeTab = PERMISSION_TABS.find((tab) => tab.id === tabId) ?? PERMISSION_TABS[0];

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
      <div className={styles.tabs}>
        {/* O `Tabs` do DS identifica a aba pelo LABEL, não por id · o estado
            segue tipado no id e a conversão acontece só na borda. */}
        <Tabs
          items={PERMISSION_TABS.map((tab) => ({ label: tab.label }))}
          value={activeTab.label}
          onChange={(label) => {
            const next = PERMISSION_TABS.find((tab) => tab.label === label);
            if (next) setTabId(next.id);
          }}
          aria-label="Frentes de permissão"
        />
      </div>

      <div className={styles.list}>
        <PermissionsList
          tab={activeTab}
          settings={draft}
          onToggleChange={setToggle}
          onLevelChange={setLevel}
        />
      </div>
    </Modal>
  );
}
