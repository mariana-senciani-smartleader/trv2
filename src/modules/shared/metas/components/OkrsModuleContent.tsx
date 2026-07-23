import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import {
  Button,
  ModuleHeader,
  Notification,
  Select,
  type ModuleHeaderTab,
} from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useProfile } from '../../../../hooks/useProfile';
import { useMetasLeaderView } from '../../../../hooks/useMetasLeaderView';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import type { MetasLeaderView } from '../../../../contexts/MetasLeaderViewContext';
import CycleClosedBanner from './CycleClosedBanner';
import CycleStandbyBanner from './CycleStandbyBanner';
import OkrsOverviewTab from '../tabs/OkrsOverviewTab';
import OkrsHierarchyTab from '../tabs/OkrsHierarchyTab';
import OkrsReportsTab from '../tabs/OkrsReportsTab';
import OkrsSettingsTab from '../tabs/OkrsSettingsTab';
import OkrsSettingsModal, { type SettingsToastPayload } from './OkrsSettingsModal';
import styles from '../styles/metas.module.css';

type OkrTab = 'overview' | 'hierarchy' | 'reports' | 'settings';

const TAB_OPTIONS: { value: OkrTab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'hierarchy', label: 'KR/OKR/Ciclo' },
  { value: 'reports', label: 'Relatórios' },
  { value: 'settings', label: 'Configurações' },
];

const LEADER_VIEW_OPTIONS = [
  { value: 'org', label: 'Líder de Org' },
  { value: 'team', label: 'Líder de Time' },
];

const TOAST_DURATION_MS = 3000;

interface ToastState extends SettingsToastPayload {
  id: number;
}

function renderTab(tab: OkrTab, onCycleCreated: () => void) {
  switch (tab) {
    case 'overview':
      return <OkrsOverviewTab onCycleCreated={onCycleCreated} />;
    case 'hierarchy':
      // Apresentação "Nova" (B) é o padrão único desde a vitória no teste A/B ·
      // o antigo variant "current" (Atual/V7) ficou dormente.
      return <OkrsHierarchyTab onCycleCreated={onCycleCreated} treeVariant="new" />;
    case 'reports':
      return <OkrsReportsTab />;
    case 'settings':
      return <OkrsSettingsTab />;
  }
}

export default function OkrsModuleContent() {
  const { activeCycle, reopenCycle } = useMetas();
  const { version } = useMetasOkrVersion();
  const { currentProfile } = useProfile();
  const { leaderView, setLeaderView } = useMetasLeaderView();
  const viewProfile = useMetasViewProfile();
  // Configurações é exclusiva do Admin · Relatórios não aparece pro Colaborador.
  const isAdmin = viewProfile === 'admin';
  const isCollaborator = viewProfile === 'collaborator';
  // Sub-seletor de tipo de líder só aparece quando o perfil global é "Líder".
  const showLeaderViewSelect = currentProfile === 'leader';
  const [activeTab, setActiveTab] = useState<OkrTab>('overview');
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  const tabOptions = useMemo(() => {
    let base = version === 'v2'
      ? TAB_OPTIONS.filter(o => o.value !== 'settings')
      : TAB_OPTIONS;
    /* Configurações só Admin · Relatórios não pro Colaborador. */
    if (!isAdmin) base = base.filter(o => o.value !== 'settings');
    if (isCollaborator) base = base.filter(o => o.value !== 'reports');
    /* V5/V6/V7 · "KR/OKR/Ciclo" vira "OKR" */
    return base.map(opt =>
      (version === 'v5' || version === 'v6' || version === 'v7') && opt.value === 'hierarchy'
        ? { ...opt, label: 'OKR' }
        : opt,
    );
  }, [version, isAdmin, isCollaborator]);

  /* Aba ativa cai pra "overview" se não estiver disponível no perfil/versão. */
  const effectiveTab: OkrTab = tabOptions.some(o => o.value === activeTab)
    ? activeTab
    : 'overview';

  const showCycleClosedBanner =
    (effectiveTab === 'hierarchy' || effectiveTab === 'overview') &&
    activeCycle?.status === 'closed';

  /* Ciclo em standby (início futuro) · faixa informativa nas mesmas abas. */
  const showCycleStandbyBanner =
    (effectiveTab === 'hierarchy' || effectiveTab === 'overview') &&
    activeCycle?.status === 'standby';

  const moduleTabs: ModuleHeaderTab[] = tabOptions.map(opt => ({
    label: opt.label,
    active: opt.value === effectiveTab,
  }));

  const handleTabChange = (label: string) => {
    const next = tabOptions.find(opt => opt.label === label)?.value;
    if (next) setActiveTab(next);
  };

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [toast]);

  const handleSavedFromModal = (payload: SettingsToastPayload) => {
    setToast({ id: Date.now(), ...payload });
  };

  const leaderViewId = useId();

  const headerActions = (
    <div className={styles.headerActions}>
      {/* Sub-seletor de tipo de líder · só quando o perfil global é "Líder". */}
      {showLeaderViewSelect && (
        <div className={styles.versionSelectWrap}>
          <Select
            id={leaderViewId}
            searchable={false}
            value={leaderView}
            onChange={v => setLeaderView(v as MetasLeaderView)}
            options={LEADER_VIEW_OPTIONS}
            triggerText={LEADER_VIEW_OPTIONS.find(opt => opt.value === leaderView)?.label ?? leaderView}
            ariaLabel="Selecionar tipo de líder"
          />
        </div>
      )}
      {version === 'v2' && (
        <Button
          variant="secondary"
          size="md"
          iconLeading={<Settings size={20} strokeWidth={1.67} aria-hidden="true" />}
          onClick={() => setSettingsModalOpen(true)}
        >
          Configurações
        </Button>
      )}
    </div>
  );

  return (
    <div>
      {showCycleClosedBanner && activeCycle && (
        <CycleClosedBanner onReopen={() => reopenCycle(activeCycle.id)} canReopen={isAdmin} />
      )}

      {showCycleStandbyBanner && activeCycle && (
        <CycleStandbyBanner startDate={activeCycle.startDate} />
      )}

      <div className={styles.headerWrap}>
        <ModuleHeader
          title="Módulo de OKR"
          subtitle="Planeje, apure e tome decisões com base em resultados objetivos"
          tabs={moduleTabs}
          onTabChange={handleTabChange}
        />
        {/* Controles do módulo · sobrepostos no canto superior direito do hero
            (o ModuleHeader novo do DS não renderiza `actions` sem busca). */}
        <div className={styles.heroToolbar}>
          <div className={styles.heroToolbarInner}>{headerActions}</div>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.okrsPanel}>
          {renderTab(effectiveTab, () => setActiveTab('hierarchy'))}
        </div>
      </div>

      <OkrsSettingsModal
        open={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        onSaved={handleSavedFromModal}
      />

      {toast && (
        <div className={styles.toastWrap}>
          <Notification
            type="icon"
            color="success"
            title={toast.title}
            description={toast.message}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
