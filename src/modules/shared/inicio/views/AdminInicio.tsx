import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Cake } from 'lucide-react';
import { Button, ContentContainer, ModuleHeader } from '@smartleader/ui';
import AgendaEmptyState from '../components/AgendaEmptyState';
import CalendarSyncModal from '../components/CalendarSyncModal';
import { STANDALONE_ROUTES } from '../../../../config/navigation/routes';
import styles from '../styles/inicio.module.css';

const TABS = [
  { label: 'Timeline', active: true },
  { label: 'Agenda', active: false },
  { label: 'Vagas', active: false },
];

export default function AdminInicio() {
  const [tabs, setTabs] = useState(TABS);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const navigate = useNavigate();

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
            <p className={styles.placeholder}>Conteúdo do módulo Início · visão Admin</p>
            {/* Atalhos pras telas de Setup que ainda não têm item de menu. */}
            <div className={styles.shortcuts}>
              <Button
                variant="secondary"
                iconLeading={<Cake size={20} strokeWidth={2} />}
                onClick={() => navigate(STANDALONE_ROUTES.birthdayAlerts)}
              >
                Alerta para aniversariantes
              </Button>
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
