import { ListChecks, ClipboardList } from 'lucide-react';
import { ModuleHeader, type ModuleHeaderTab } from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import MetasEmptyTab from './MetasEmptyTab';
import styles from '../styles/metas.module.css';

type TopTab = 'metas' | 'plano-de-metas';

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

function resolveTopTab(activeModuleId: string): TopTab {
  return NAV_ID_TO_TOP_TAB[activeModuleId] ?? 'metas';
}

export default function MetasModuleContent() {
  const { activeModuleId, navigateTo } = useNavigation();
  const topTab = resolveTopTab(activeModuleId);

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
      </div>
    </div>
  );
}
