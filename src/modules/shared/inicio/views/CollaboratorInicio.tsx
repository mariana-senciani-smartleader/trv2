import { useState } from 'react';
import ModuleHeader from '../../../../components/shared/ModuleHeader/ModuleHeader';
import ContentContainer from '../../../../components/layout/ContentContainer';
import AgendaEmptyState from '../components/AgendaEmptyState';
import CalendarSyncModal from '../components/CalendarSyncModal';
import styles from '../styles/inicio.module.css';

const TABS = [
  { label: 'Timeline', active: true },
  { label: 'Agenda', active: false },
  { label: 'Vagas', active: false },
];

export default function CollaboratorInicio() {
  const [tabs, setTabs] = useState(TABS);
  const [syncModalOpen, setSyncModalOpen] = useState(false);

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
            <p className={styles.placeholder}>Conteúdo do módulo Início · visão Colaborador</p>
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
