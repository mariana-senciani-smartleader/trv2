import { useState } from 'react';
import { Button, Icon } from '@smartleader/ui';
import {
  countDashboardVisibilityExceptions,
  loadGlobalDashboardVisibility,
  recordDashboardVisibilityEvent,
  saveGlobalDashboardVisibility,
} from '../data/dashboard-visibility';
import {
  buildSavedEvent,
  type DashboardCapabilities,
  type DashboardModule,
  type DashboardVisibilityConfig,
} from '../rules/dashboard-visibility';
import { DashboardVisibilitySheet } from './DashboardVisibilitySheet';

interface GlobalVisibilitySettingsProps {
  module: DashboardModule;
  capabilities: DashboardCapabilities;
}

/**
 * Botão Configurações da lista de avaliações · edita o padrão de visibilidade
 * da dashboard de todas as avaliações do módulo. Cada avaliação nasce com ele e
 * pode ter uma exceção no Configurações da própria dashboard.
 */
export function GlobalVisibilitySettings({ module, capabilities }: GlobalVisibilitySettingsProps) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<DashboardVisibilityConfig>(() => loadGlobalDashboardVisibility(module));
  const [draft, setDraft] = useState<DashboardVisibilityConfig>(saved);
  const [exceptionCount, setExceptionCount] = useState(0);

  function openSettings() {
    const current = loadGlobalDashboardVisibility(module);
    setSaved(current);
    setDraft(current);
    setExceptionCount(countDashboardVisibilityExceptions(module));
    setOpen(true);
  }

  function save() {
    recordDashboardVisibilityEvent(buildSavedEvent(module, null, saved, draft));
    saveGlobalDashboardVisibility(module, draft);
    setSaved(draft);
    setOpen(false);
  }

  return (
    <>
      <Button variant="secondary" size="sm" iconLeading={<Icon name="settings-01" size={20} />} onClick={openSettings}>
        Configurações
      </Button>
      <DashboardVisibilitySheet
        open={open}
        scope={{ kind: 'global', exceptionCount }}
        capabilities={capabilities}
        saved={saved}
        draft={draft}
        onDraftChange={setDraft}
        onSave={save}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
