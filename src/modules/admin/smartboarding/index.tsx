import { useMemo } from 'react';
import { ModuleHeader, ContentContainer } from '@smartleader/ui';
import { SmartboardingProvider } from './SmartboardingProvider';
import { useSmartboarding } from './useSmartboarding';
import { AdmitteesProvider } from './admittees/AdmitteesProvider';
import { useAdmittees } from './admittees/useAdmittees';
import { ProcessesPanel } from './processes/ProcessesPanel';
import { ItemsPanel } from './items/ItemsPanel';
import { AdmitteesPanel } from './admittees/AdmitteesPanel';
import { DirtyBar } from './shared/DirtyBar';
import type { SmartboardingTab } from './SmartboardingContext';
import styles from './styles/smartboarding.module.css';

/* Label da tab ↔ id do tab interno · fonte única pro render e pro onChange
   (o ModuleHeader devolve só o label da tab clicada). */
const TAB_BY_LABEL: Record<string, SmartboardingTab> = {
  Processos: 'processes',
  Itens: 'items',
  Admissões: 'admittees',
};

function SmartboardingPage() {
  const { draft, activeTab, setActiveTab } = useSmartboarding();
  const { admittees } = useAdmittees();

  const tabs = useMemo(
    () => [
      {
        label: 'Admissões',
        active: activeTab === 'admittees',
        badge: admittees.length,
      },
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
    [draft.processes.length, draft.items.length, admittees.length, activeTab],
  );

  function handleTabChange(label: string) {
    setActiveTab(TAB_BY_LABEL[label] ?? 'processes');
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
        <ContentContainer>
          {activeTab === 'processes' && <ProcessesPanel />}
          {activeTab === 'items' && <ItemsPanel />}
          {activeTab === 'admittees' && <AdmitteesPanel />}
        </ContentContainer>
      </div>

      <DirtyBar />
    </div>
  );
}

export default function SmartboardingModule() {
  return (
    <SmartboardingProvider>
      <AdmitteesProvider>
        <SmartboardingPage />
      </AdmitteesProvider>
    </SmartboardingProvider>
  );
}
