import { Navigate, Route, Routes } from 'react-router';
import { ModuleHeader } from '@smartleader/ui';
import { SUB_SLUGS } from '../../../config/navigation/routes';
import { useNavigation } from '../../../hooks/useNavigation';
import {
  DESEMPENHO_DEFAULT_LEAF,
  DESEMPENHO_LEAVES,
  EVALUATIONS_LEAF,
} from './nav';
import EvaluationsView from './views/EvaluationsView';
import PlaceholderView from './views/PlaceholderView';
import styles from './desempenho.module.css';

const LEAF_SLUGS = SUB_SLUGS.desempenho ?? {};
const DEFAULT_SLUG = LEAF_SLUGS[DESEMPENHO_DEFAULT_LEAF] ?? '';

/** Uma rota por folha · slug vem do registry, nunca hardcoded aqui. */
const LEAF_ROUTES = DESEMPENHO_LEAVES.map((leaf) => ({
  ...leaf,
  slug: LEAF_SLUGS[leaf.id],
})).filter((leaf) => Boolean(leaf.slug));

const HEADER_TABS = DESEMPENHO_LEAVES.filter((leaf) => Boolean(leaf.tab));

/** As folhas `ae-*` vivem dentro do grupo Avaliações Expressas no menu. */
function tabLeafFor(activeSubNavId: string | null): string {
  if (!activeSubNavId) return DESEMPENHO_DEFAULT_LEAF;
  if (activeSubNavId.startsWith('ae-')) return 'avaliacoes-expressas';
  return activeSubNavId;
}

/**
 * Módulo Desempenho · avaliações, formulários e PDIs.
 *
 * O header com as abas é do módulo inteiro · o corpo troca por folha. As abas
 * navegam pela URL (`navigateToSub`), então cada uma tem deep link próprio e o
 * menu lateral acompanha.
 */
export default function DesempenhoModule() {
  const { activeSubNavId, navigateToSub } = useNavigation();
  const activeLeaf = tabLeafFor(activeSubNavId);

  const tabs = HEADER_TABS.map((leaf) => ({
    label: leaf.tab ?? leaf.label,
    active: leaf.id === activeLeaf,
  }));

  function handleTabChange(label: string) {
    const leaf = HEADER_TABS.find((item) => (item.tab ?? item.label) === label);
    if (leaf) navigateToSub('desempenho', leaf.id);
  }

  return (
    <div>
      <ModuleHeader
        title="Módulo de Desempenho"
        subtitle="Gerencie avaliações, formulários e PDIs para o desenvolvimento da sua equipe."
        tabs={tabs}
        onTabChange={handleTabChange}
      />

      <div className={styles.body}>
        <Routes>
          <Route index element={<Navigate to={DEFAULT_SLUG} replace />} />
          {LEAF_ROUTES.map((leaf) => (
            <Route
              key={leaf.id}
              path={leaf.slug}
              element={
                leaf.id === EVALUATIONS_LEAF ? (
                  <EvaluationsView />
                ) : (
                  <PlaceholderView title={leaf.label} />
                )
              }
            />
          ))}
          <Route path="*" element={<Navigate to={DEFAULT_SLUG} replace />} />
        </Routes>
      </div>
    </div>
  );
}
