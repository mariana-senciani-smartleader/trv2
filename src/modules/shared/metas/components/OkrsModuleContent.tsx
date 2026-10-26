import { useId, useMemo, useState } from 'react';
import { ModuleHeader, Select, type ModuleHeaderTab } from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import { useProfile } from '../../../../hooks/useProfile';
import { useMetasViewSelection } from '../../../../hooks/useMetasViewSelection';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import type { MetasViewProfile } from '../logic/visibility';
import type { MetasLeaderView, MetasAdminView } from '../../../../contexts/MetasViewSelectionContext';
import CycleClosedBanner from './CycleClosedBanner';
import CycleStandbyBanner from './CycleStandbyBanner';
import OkrsOverviewTab from '../tabs/OkrsOverviewTab';
import OkrsHierarchyTab from '../tabs/OkrsHierarchyTab';
import OkrsReportsTab from '../tabs/OkrsReportsTab';
import OkrsSettingsTab from '../tabs/OkrsSettingsTab';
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

/* Os dois rótulos são os termos do próprio produto, como estão no catálogo de
   perfis (`ALL_PROFILES`) · não inventar um terceiro ("Administrador da conta")
   só porque o seletor põe os dois lado a lado. */
const ADMIN_VIEW_OPTIONS = [
  { value: 'account', label: 'Administrador' },
  { value: 'unit', label: 'Administrador comum' },
];

/* `viewProfile` entra como KEY da aba de Configurações, não como prop: o rascunho
   dela nasce do contexto UMA vez (ver o docblock do `draft` em OkrsSettingsTab), e
   trocar de ponto de vista troca o conjunto de configurações embaixo dele · sem
   remontar, o Administrador comum veria o rascunho que o Administrador deixou pela
   metade. Antes isso não acontecia porque trocar de administrador era trocar de
   PERFIL, o que remontava o módulo inteiro. */
function renderTab(
  tab: OkrTab,
  viewProfile: MetasViewProfile,
  onCycleCreated: () => void,
  onLeaveSettings: () => void,
) {
  switch (tab) {
    case 'overview':
      return <OkrsOverviewTab onCycleCreated={onCycleCreated} />;
    case 'hierarchy':
      return <OkrsHierarchyTab onCycleCreated={onCycleCreated} />;
    case 'reports':
      return <OkrsReportsTab />;
    case 'settings':
      return <OkrsSettingsTab key={viewProfile} onBack={onLeaveSettings} />;
  }
}

export default function OkrsModuleContent() {
  const { activeCycle, reopenCycle, unitAdminCanConfigure } = useMetas();
  const { currentProfile } = useProfile();
  const { leaderView, setLeaderView, adminView, setAdminView } = useMetasViewSelection();
  const viewProfile = useMetasViewProfile();
  /* `isAdmin` aqui é o Admin da CONTA · governa reabrir ciclo, que é ação de conta.
     A aba Configurações tem gate próprio (`canConfigure`) porque o Administrador comum
     também configura · só que o que ele muda vale para a unidade dele. */
  const isAdmin = viewProfile === 'admin';
  /* Admin comum só configura se a conta delegar · desligado, a aba nem aparece (mostrar
     uma tela inteira em leitura é pior que não mostrar). */
  const canConfigure =
    viewProfile === 'admin' || (viewProfile === 'admin-unit' && unitAdminCanConfigure);
  const isCollaborator = viewProfile === 'collaborator';
  /* Sub-seletor de ponto de vista · desdobra o perfil global em recortes que o
     protótipo não consegue derivar sozinho (não há identidade). Líder e Admin nunca
     coexistem, então é UM seletor que troca de conjunto conforme o perfil. O
     superadmin não entra: ele lê como Admin da conta e não administra unidade. */
  const viewSelect =
    currentProfile === 'leader'
      ? {
          value: leaderView,
          options: LEADER_VIEW_OPTIONS,
          onChange: (v: string) => setLeaderView(v as MetasLeaderView),
          ariaLabel: 'Selecionar tipo de líder',
        }
      : currentProfile === 'admin'
        ? {
            value: adminView,
            options: ADMIN_VIEW_OPTIONS,
            onChange: (v: string) => setAdminView(v as MetasAdminView),
            ariaLabel: 'Selecionar tipo de administrador',
          }
        : null;
  const [activeTab, setActiveTab] = useState<OkrTab>('overview');
  /* Aba de origem do acesso a Configurações · destino do "Voltar" do rodapé.
     Nasce em 'overview' porque é onde o módulo abre: quem chega em Configurações
     por deep link não tem de onde voltar, e a Home é o fallback honesto. */
  const [tabBeforeSettings, setTabBeforeSettings] = useState<OkrTab>('overview');

  const tabOptions = useMemo(() => {
    let base = TAB_OPTIONS;
    /* Configurações só Admin · Relatórios não pro Colaborador. */
    if (!canConfigure) base = base.filter(o => o.value !== 'settings');
    if (isCollaborator) base = base.filter(o => o.value !== 'reports');
    /* "KR/OKR/Ciclo" vira "OKR" */
    return base.map(opt => (opt.value === 'hierarchy' ? { ...opt, label: 'OKR' } : opt));
  }, [canConfigure, isCollaborator]);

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
    if (!next) return;
    /* Guarda de onde a pessoa VEIO ao entrar em Configurações · é pra lá que o "Voltar"
       do rodapé devolve. Só registra na ENTRADA (e nunca a própria settings), senão
       voltar de Configurações levaria a Configurações. */
    if (next === 'settings' && activeTab !== 'settings') setTabBeforeSettings(activeTab);
    setActiveTab(next);
  };

  const viewSelectId = useId();

  const headerActions = (
    <div className={styles.headerActions}>
      {viewSelect && (
        <div className={styles.viewSelectWrap}>
          <Select
            id={viewSelectId}
            searchable={false}
            value={viewSelect.value}
            onChange={viewSelect.onChange}
            options={viewSelect.options}
            triggerText={
              viewSelect.options.find(opt => opt.value === viewSelect.value)?.label ?? viewSelect.value
            }
            ariaLabel={viewSelect.ariaLabel}
          />
        </div>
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
          {renderTab(effectiveTab, viewProfile, () => setActiveTab('hierarchy'), () => setActiveTab(tabBeforeSettings))}
        </div>
      </div>

    </div>
  );
}
