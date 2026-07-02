import { ListChecks, ClipboardList } from 'lucide-react';
import { ModuleHeader, type ModuleHeaderTab } from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import { useProfile } from '../../../../hooks/useProfile';
import MetasEmptyTab from './MetasEmptyTab';
import MetasCyclesTab from '../tabs/MetasCyclesTab';
import styles from '../styles/metas.module.css';

type TopTab = 'metas' | 'plano-de-metas';
type SubTab = 'lista' | 'ciclos' | 'pendencias';

const TOP_TAB_LABEL: Record<TopTab, string> = {
  metas: 'Metas',
  'plano-de-metas': 'Plano de metas',
};

const TOP_TAB_NAV_ID: Record<TopTab, string> = {
  metas: 'metas',
  'plano-de-metas': 'plano-de-metas',
};

const NAV_ID_TO_TOP_TAB: Record<string, TopTab> = {
  metas: 'metas',
  'metas-lista': 'metas',
  'metas-ciclos': 'metas',
  'metas-pendencias': 'metas',
  'plano-de-metas': 'plano-de-metas',
};

const TOP_TAB_IDS: TopTab[] = ['metas', 'plano-de-metas'];

const SUB_TAB_LABEL: Record<SubTab, string> = {
  lista: 'Lista',
  ciclos: 'Ciclos',
  pendencias: 'Pendências',
};

const SUB_TAB_NAV_ID: Record<SubTab, string> = {
  lista: 'metas-lista',
  ciclos: 'metas-ciclos',
  pendencias: 'metas-pendencias',
};

const NAV_ID_TO_SUB_TAB: Record<string, SubTab> = {
  'metas-ciclos': 'ciclos',
  'metas-pendencias': 'pendencias',
};

function resolveTopTab(activeModuleId: string): TopTab {
  return NAV_ID_TO_TOP_TAB[activeModuleId] ?? 'metas';
}

function resolveSubTab(activeModuleId: string): SubTab {
  return NAV_ID_TO_SUB_TAB[activeModuleId] ?? 'lista';
}

export default function MetasModuleContent() {
  const { activeModuleId, navigateTo } = useNavigation();
  const { currentProfile } = useProfile();
  const topTab = resolveTopTab(activeModuleId);

  // Colaborador não tem a sub-tab Ciclos (segue o nav por perfil).
  const subTabIds: SubTab[] =
    currentProfile === 'collaborator' ? ['lista', 'pendencias'] : ['lista', 'ciclos', 'pendencias'];

  const resolvedSubTab = resolveSubTab(activeModuleId);
  const subTab = subTabIds.includes(resolvedSubTab) ? resolvedSubTab : 'lista';

  const moduleTabs: ModuleHeaderTab[] = TOP_TAB_IDS.map(id => ({
    label: TOP_TAB_LABEL[id],
    active: id === topTab,
  }));

  const handleTabChange = (label: string) => {
    const id = TOP_TAB_IDS.find(k => TOP_TAB_LABEL[k] === label);
    if (id) navigateTo(TOP_TAB_NAV_ID[id]);
  };

  return (
    <div>
      <ModuleHeader
        title="Módulo de Metas"
        subtitle="Defina e acompanhe metas individuais e por equipe"
        tabs={moduleTabs}
        onTabChange={handleTabChange}
      />

      <div className={styles.body}>
        {topTab === 'metas' && (
          <div className={styles.tabbedSection}>
            {/* Folder tabs · aba ativa branca conectada ao container abaixo. */}
            <div className={styles.folderTabs} role="tablist" aria-label="Seções de Metas">
              {subTabIds.map(id => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={id === subTab}
                  className={`${styles.folderTab} ${id === subTab ? styles.folderTabActive : ''}`.trim()}
                  onClick={() => navigateTo(SUB_TAB_NAV_ID[id])}
                >
                  {SUB_TAB_LABEL[id]}
                </button>
              ))}
            </div>

            {subTab === 'lista' && (
              <MetasEmptyTab
                icon={<ListChecks size={48} strokeWidth={1.4} />}
                title="Metas individuais e por equipe"
                subtitle="Listagem de metas entra em fase futura."
              />
            )}

            {subTab === 'ciclos' && <MetasCyclesTab />}

            {subTab === 'pendencias' && (
              <MetasEmptyTab
                icon={<ClipboardList size={48} strokeWidth={1.4} />}
                title="Pendências de metas"
                subtitle="Fila de pendências de metas entra em fase futura."
              />
            )}
          </div>
        )}

        {topTab === 'plano-de-metas' && (
          <MetasEmptyTab
            icon={<ClipboardList size={48} strokeWidth={1.4} />}
            title="Plano de metas"
            subtitle="Estruturação do plano anual de metas entra em fase futura."
          />
        )}
      </div>
    </div>
  );
}
