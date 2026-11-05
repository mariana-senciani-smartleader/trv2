import { useState } from 'react';
import { FolderTabs } from '@smartleader/ui';
import { PERMISSION_TABS } from '../data/permissionTabs';
import type { PermissionLevel, PermissionSettings, PermissionTabId } from '../types';
import PermissionsList from './PermissionsList';

interface PermissionsPanelProps {
  settings: PermissionSettings;
  onChange: (settings: PermissionSettings) => void;
}

/**
 * Aba Permissões da tela de Administradores · mesmo conteúdo do modal Configurar
 * Permissões, subdividido por motivo em subtabs.
 *
 * `FolderTabs` e não a fita de pílulas: as pílulas já foram gastas um nível acima,
 * nas abas do `ModuleHeader`, e o próprio DS reserva o FolderTabs pro segundo
 * nível dentro de uma tela.
 *
 * **Grava direto no store, sem draft nem botão Salvar** · aqui não existe o
 * "fechar descarta" do modal, e um rascunho preso a uma aba se perderia sem aviso
 * ao trocar de aba. O modal segue com draft + Salvar, de propósito · as duas
 * superfícies leem o mesmo estado.
 */
export default function PermissionsPanel({ settings, onChange }: PermissionsPanelProps) {
  const [tabId, setTabId] = useState<PermissionTabId>(PERMISSION_TABS[0].id);

  const activeTab = PERMISSION_TABS.find((tab) => tab.id === tabId) ?? PERMISSION_TABS[0];

  function setToggle(key: string, checked: boolean) {
    onChange({ ...settings, toggles: { ...settings.toggles, [key]: checked } });
  }

  function setLevel(key: string, level: PermissionLevel) {
    onChange({ ...settings, levels: { ...settings.levels, [key]: level } });
  }

  function isTabId(value: string): value is PermissionTabId {
    return PERMISSION_TABS.some((tab) => tab.id === value);
  }

  return (
    <FolderTabs
      tabs={PERMISSION_TABS.map((tab) => ({ id: tab.id, label: tab.label }))}
      value={tabId}
      onChange={(id) => {
        if (isTabId(id)) setTabId(id);
      }}
      ariaLabel="Frentes de permissão"
    >
      <PermissionsList
        tab={activeTab}
        settings={settings}
        onToggleChange={setToggle}
        onLevelChange={setLevel}
      />
    </FolderTabs>
  );
}
