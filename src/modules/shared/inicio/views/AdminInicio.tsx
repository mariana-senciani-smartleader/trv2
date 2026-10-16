import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Bell, Cake } from 'lucide-react';
import { Button, ContentContainer, ModuleHeader } from '@smartleader/ui';
import AgendaEmptyState from '../components/AgendaEmptyState';
import CalendarSyncModal from '../components/CalendarSyncModal';
import { useDevMode } from '../../../../hooks/useDevMode';
import { useNotificationCentral } from '../../../../hooks/useNotificationCentral';
import { pathForSub } from '../../../../config/navigation/routes';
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
        {activeTab === 'Agenda' ? (
          <ContentContainer>
            <AgendaEmptyState onSync={() => setSyncModalOpen(true)} />
          </ContentContainer>
        ) : (
          <ContentContainer>
            <p className={styles.placeholder}>Conteúdo do módulo Início · visão Admin</p>
            <div className={styles.shortcuts}>
              {/* Atalho temporário · sai quando o módulo Setup (PR #86) trouxer
                  a folha "Alerta de Aniversariantes" no SetupNav. */}
              <Button
                variant="secondary"
                iconLeading={<Cake size={20} strokeWidth={2} />}
                onClick={() => navigate(pathForSub('setup', 'setup-birthday-alert'))}
              >
                Alerta para aniversariantes
              </Button>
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
