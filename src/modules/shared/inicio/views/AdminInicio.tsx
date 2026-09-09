import { useState } from 'react';
import { ContentContainer, Icon, ModuleHeader } from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import AgendaEmptyState from '../components/AgendaEmptyState';
import CalendarSyncModal from '../components/CalendarSyncModal';
import styles from '../styles/inicio.module.css';
import cardStyles from './AdminInicio.module.css';

const TABS = [
  { label: 'Timeline', active: true },
  { label: 'Agenda', active: false },
  { label: 'Vagas', active: false },
];

export default function AdminInicio() {
  const [tabs, setTabs] = useState(TABS);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const { navigateTo } = useNavigation();

  function handleTabChange(label: string) {
    setTabs(tabs.map((tab) => ({ ...tab, active: tab.label === label })));
  }

  const activeTab = tabs.find((tab) => tab.active)?.label ?? 'Timeline';

  return (
    <div>
      <ModuleHeader
        title="Módulo Início"
        subtitle="Seu feed de informações e interações"
        tabs={tabs}
        onTabChange={handleTabChange}
      />
      <div className={styles.body}>
        {activeTab === 'Agenda' ? (
          <ContentContainer>
            <AgendaEmptyState onSync={() => setSyncModalOpen(true)} />
          </ContentContainer>
        ) : (
          <ContentContainer>
            <div className={cardStyles.shortcutGrid}>
              <button
                type="button"
                className={cardStyles.shortcut}
                onClick={() => navigateTo('setup')}
              >
                <span className={cardStyles.shortcutIcon}>
                  <Icon name="settings-01" variant="single" size={20} strokeWidth={1.75} />
                </span>
                <span className={cardStyles.shortcutText}>
                  <span className={cardStyles.shortcutTitle}>Setup</span>
                  <span className={cardStyles.shortcutDesc}>
                    Configurações gerais da conta
                  </span>
                </span>
                <Icon
                  name="chevron-right"
                  variant="single"
                  size={18}
                  strokeWidth={2}
                  className={cardStyles.shortcutChevron}
                />
              </button>
            </div>
          </ContentContainer>
        )}
      </div>

      <CalendarSyncModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
      />
    </div>
  );
}
