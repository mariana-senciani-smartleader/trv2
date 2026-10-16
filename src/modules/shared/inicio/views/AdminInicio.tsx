import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button, ContentContainer, Icon, ModuleHeader } from '@smartleader/ui';
import AgendaEmptyState from '../components/AgendaEmptyState';
import CalendarSyncModal from '../components/CalendarSyncModal';
import { ExpressEvaluationModal } from '../components/ExpressEvaluationModal/ExpressEvaluationModal';
import { useDevMode } from '../../../../hooks/useDevMode';
import { useNotificationCentral } from '../../../../hooks/useNotificationCentral';
import styles from '../styles/inicio.module.css';

const TABS = [
  { label: 'Timeline', active: true },
  { label: 'Agenda', active: false },
  { label: 'Vagas', active: false },
];

export default function AdminInicio() {
  const [tabs, setTabs] = useState(TABS);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [evaluationModalOpen, setEvaluationModalOpen] = useState(false);
  const { isDevMode } = useDevMode();
  const { open: openNotificationCentral } = useNotificationCentral();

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
        <div className={styles.actions}>
          <Button
            variant="primary"
            iconLeading={<Icon name="target-01" size={16} />}
            onClick={() => setEvaluationModalOpen(true)}
          >
            Avaliação expressa automatizada
          </Button>
        </div>
        {activeTab === 'Agenda' ? (
          <ContentContainer>
            <AgendaEmptyState onSync={() => setSyncModalOpen(true)} />
          </ContentContainer>
        ) : (
          <ContentContainer>
            <p className={styles.placeholder}>Conteúdo do módulo Início · visão Admin</p>
            {/* Botão de teste · só no modo dev, até existir o ponto de entrada
                definitivo da Central de Notificação. */}
            {isDevMode && (
              <Button
                variant="secondary"
                iconLeading={<Bell size={16} />}
                onClick={openNotificationCentral}
              >
                Abrir Central de Notificação (teste)
              </Button>
            )}
          </ContentContainer>
        )}
      </div>

      <CalendarSyncModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
      />

      <ExpressEvaluationModal
        open={evaluationModalOpen}
        onClose={() => setEvaluationModalOpen(false)}
      />
    </div>
  );
}
