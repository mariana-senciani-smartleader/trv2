import { useEffect, useMemo, useRef, useState } from 'react';
import { ListChecks, ClipboardList, Settings } from 'lucide-react';
import {
  Button,
  ModuleHeader,
  Notification,
  SubHeader,
  type ModuleHeaderTab,
  type SubHeaderTab,
} from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useProfile } from '../../../../hooks/useProfile';
import { useMetasLeaderView } from '../../../../hooks/useMetasLeaderView';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import type { MetasOkrVersion } from '../../../../contexts/MetasOkrVersionContext';
import type { MetasLeaderView } from '../../../../contexts/MetasLeaderViewContext';
import CycleClosedBanner from './CycleClosedBanner';
import MetasEmptyTab from './MetasEmptyTab';
import MetasSelect from './MetasSelect';
import OkrsOverviewTab from '../tabs/OkrsOverviewTab';
import OkrsHierarchyTab from '../tabs/OkrsHierarchyTab';
import OkrsReportsTab from '../tabs/OkrsReportsTab';
import OkrsSettingsTab from '../tabs/OkrsSettingsTab';
import OkrsSettingsModal, { type SettingsToastPayload } from './OkrsSettingsModal';
import styles from '../styles/metas.module.css';

type TopTab = 'metas' | 'plano-de-metas' | 'okrs';
type InnerTab = 'overview' | 'hierarchy' | 'reports' | 'settings';

const TOP_TAB_LABEL: Record<TopTab, string> = {
  metas: 'Metas',
  'plano-de-metas': 'Plano de metas',
  okrs: 'OKRs',
};

const TOP_TAB_NAV_ID: Record<TopTab, string> = {
  metas: 'metas',
  'plano-de-metas': 'plano-de-metas',
  okrs: 'okrs',
};

const NAV_ID_TO_TOP_TAB: Record<string, TopTab> = {
  metas: 'metas',
  'metas-lista': 'metas',
  'metas-ciclos': 'metas',
  'metas-pendencias': 'metas',
  'plano-de-metas': 'plano-de-metas',
  okrs: 'okrs',
};

const INNER_TAB_OPTIONS: { value: InnerTab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'hierarchy', label: 'KR/OKR/Ciclo' },
  { value: 'reports', label: 'Relatórios' },
  { value: 'settings', label: 'Configurações' },
];

const LEADER_VIEW_OPTIONS = [
  { value: 'org', label: 'Líder de Org' },
  { value: 'team', label: 'Líder de Time' },
];

const VERSION_OPTIONS = [
  { value: 'v1', label: 'Versão 1' },
  { value: 'v2', label: 'Versão 2' },
  { value: 'v3', label: 'Versão 3' },
  { value: 'v4', label: 'Versão 4' },
  { value: 'v5', label: 'Versão 5' },
  { value: 'v6', label: 'Versão 6' },
  { value: 'v7', label: 'Versão 7' },
];

const TOAST_DURATION_MS = 3000;

interface ToastState extends SettingsToastPayload {
  id: number;
}

function findInnerTabByLabel(label: string): InnerTab | undefined {
  return INNER_TAB_OPTIONS.find(opt => opt.label === label)?.value;
}

function resolveTopTab(activeModuleId: string): TopTab {
  return NAV_ID_TO_TOP_TAB[activeModuleId] ?? 'okrs';
}

function renderOkrsInnerTab(innerTab: InnerTab) {
  switch (innerTab) {
    case 'overview':
      return <OkrsOverviewTab />;
    case 'hierarchy':
      return <OkrsHierarchyTab />;
    case 'reports':
      return <OkrsReportsTab />;
    case 'settings':
      return <OkrsSettingsTab />;
  }
}

export default function MetasModuleContent() {
  const { activeModuleId, navigateTo } = useNavigation();
  const { activeCycle, reopenCycle } = useMetas();
  const { version, setVersion } = useMetasOkrVersion();
  const { currentProfile } = useProfile();
  const { leaderView, setLeaderView } = useMetasLeaderView();
  const viewProfile = useMetasViewProfile();
  // Configurações é exclusiva do Admin · Relatórios não aparece pro Colaborador.
  const isAdmin = viewProfile === 'admin';
  const isCollaborator = viewProfile === 'collaborator';
  // Sub-seletor de tipo de líder só aparece quando o perfil global é "Líder".
  const showLeaderViewSelect = currentProfile === 'leader';
  const [innerTab, setInnerTab] = useState<InnerTab>('overview');
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  const topTab = resolveTopTab(activeModuleId);

  const innerTabOptions = useMemo(() => {
    let base = version === 'v2'
      ? INNER_TAB_OPTIONS.filter(o => o.value !== 'settings')
      : INNER_TAB_OPTIONS;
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
  const effectiveInnerTab: InnerTab = innerTabOptions.some(o => o.value === innerTab)
    ? innerTab
    : 'overview';

  const showCycleClosedBanner =
    topTab === 'okrs' &&
    (effectiveInnerTab === 'hierarchy' || effectiveInnerTab === 'overview') &&
    activeCycle?.status === 'closed';

  const topTabIds: TopTab[] = ['metas', 'plano-de-metas', 'okrs'];

  const moduleTabs: ModuleHeaderTab[] = topTabIds.map(id => ({
    label: TOP_TAB_LABEL[id],
    active: id === topTab,
  }));

  const handleTabChange = (label: string) => {
    const id = topTabIds.find(k => TOP_TAB_LABEL[k] === label);
    if (id) navigateTo(TOP_TAB_NAV_ID[id]);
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

  const headerActions =
    topTab === 'okrs' ? (
      <div className={styles.headerActions}>
        {/* Sub-seletor de tipo de líder · só quando o perfil global é "Líder". */}
        {showLeaderViewSelect && (
          <div className={styles.versionSelectWrap}>
            <MetasSelect
              value={leaderView}
              onChange={v => setLeaderView(v as MetasLeaderView)}
              options={LEADER_VIEW_OPTIONS}
              triggerText={LEADER_VIEW_OPTIONS.find(opt => opt.value === leaderView)?.label ?? leaderView}
              ariaLabel="Selecionar tipo de líder"
            />
          </div>
        )}
        <div className={styles.versionSelectWrap}>
          <MetasSelect
            value={version}
            onChange={v => setVersion(v as MetasOkrVersion)}
            options={VERSION_OPTIONS}
            triggerText={VERSION_OPTIONS.find(opt => opt.value === version)?.label ?? version}
            ariaLabel="Selecionar versão da jornada de OKR"
          />
        </div>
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
    ) : undefined;

  return (
    <div>
      {showCycleClosedBanner && activeCycle && (
        <CycleClosedBanner onReopen={() => reopenCycle(activeCycle.id)} canReopen={isAdmin} />
      )}

      <ModuleHeader
        title="Módulo de Metas"
        subtitle="Planeje, apure e tome decisões com base em resultados objetivos"
        tabs={moduleTabs}
        onTabChange={handleTabChange}
        actions={headerActions}
      />

      <div className={styles.body}>
        {topTab === 'metas' && (
          <MetasEmptyTab
            icon={<ListChecks size={48} strokeWidth={1.4} />}
            title="Metas individuais e por equipe"
            subtitle="Listagem, ciclos e pendências de metas entram em fase futura."
          />
        )}

        {topTab === 'plano-de-metas' && (
          <MetasEmptyTab
            icon={<ClipboardList size={48} strokeWidth={1.4} />}
            title="Plano de metas"
            subtitle="Estruturação do plano anual de metas entra em fase futura."
          />
        )}

        {topTab === 'okrs' && (() => {
          const innerSubHeaderTabs: SubHeaderTab[] = innerTabOptions.map(opt => ({
            label: opt.label,
            active: opt.value === effectiveInnerTab,
          }));

          const handleInnerTabClick = (label: string) => {
            /* Lookup primeiro na lista derivada (cobre alias V5 "OKR"); fallback na constante. */
            const next =
              innerTabOptions.find(opt => opt.label === label)?.value
              ?? findInnerTabByLabel(label);
            if (next) setInnerTab(next);
          };

          return (
            <SubHeader
              variant="tabs"
              tabs={innerSubHeaderTabs}
              onTabClick={handleInnerTabClick}
            >
              {renderOkrsInnerTab(effectiveInnerTab)}
            </SubHeader>
          );
        })()}
      </div>

      <OkrsSettingsModal
        open={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        onSaved={handleSavedFromModal}
      />

      {toast && (
        <div className={styles.toastWrap}>
          <Notification
            variant="success"
            title={toast.title}
            message={toast.message}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
