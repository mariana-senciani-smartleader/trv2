import { useMemo } from 'react';
import { ModuleHeader, ContentContainer } from '@smartleader/ui';
import { SmartboardingProvider } from './SmartboardingProvider';
import { useSmartboarding } from './useSmartboarding';
import { ProcessesPanel } from './processes/ProcessesPanel';
import { ItemsPanel } from './items/ItemsPanel';
import { DirtyBar } from './shared/DirtyBar';
import styles from './styles/smartboarding.module.css';

function SmartboardingPage() {
  const { draft, activeTab, setActiveTab } = useSmartboarding();

  const tabs = useMemo(
    () => [
      {
        label: 'Processos',
        active: activeTab === 'processes',
        badge: draft.processes.length,
      },
      {
        label: 'Itens',
        active: activeTab === 'items',
        badge: draft.items.length,
      },
    ],
    [draft.processes.length, draft.items.length, activeTab],
  );

  function handleTabChange(label: string) {
    setActiveTab(label === 'Processos' ? 'processes' : 'items');
  }

  return (
    <div>
      <ModuleHeader
        title="Smartboarding"
        subtitle="Onboarding e admissão digital · catálogo de itens e processos por grupo"
        tabs={tabs}
        onTabChange={handleTabChange}
      />

      <div className={styles.body}>
        {activeTab === 'processes' ? (
          <ContentContainer>
            <ProcessesPanel />
          </ContentContainer>
        ) : (
          <ContentContainer>
            <ItemsPanel />
          </ContentContainer>
        )}
      </div>

      <DirtyBar />
    </div>
  );
}

export default function SmartboardingModule() {
  return (
    <SmartboardingProvider>
      <SmartboardingPage />
    </SmartboardingProvider>
  );
}
