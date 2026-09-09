import { Navigate, Route, Routes } from 'react-router';
import { SUB_SLUGS } from '../../../config/navigation/routes';
import SetupNav from './components/SetupNav';
import { SETUP_DEFAULT_LEAF, SETUP_NAV_GROUPS } from './nav';
import AdminsView from './views/AdminsView';
import PlaceholderView from './views/PlaceholderView';
import styles from './setup.module.css';

const SETUP_SLUGS = SUB_SLUGS.setup ?? {};
const DEFAULT_SLUG = SETUP_SLUGS[SETUP_DEFAULT_LEAF] ?? '';

/** Uma rota por folha do menu · slug vem do registry, nunca hardcoded aqui. */
const LEAF_ROUTES = SETUP_NAV_GROUPS.flatMap((group) =>
  group.children.map((leaf) => ({
    id: leaf.id,
    label: leaf.label,
    slug: SETUP_SLUGS[leaf.id],
  })),
).filter((leaf) => Boolean(leaf.slug));

/**
 * Módulo Setup · configurações gerais da conta.
 *
 * Não tem item no rail (logo, o SideMenu do shell não renderiza submenu pra
 * ele) · o menu "Configurações Gerais" é o `SetupNav` desta coluna. A URL segue
 * sendo a fonte de verdade: cada folha tem slug em `SUB_SLUGS.setup`.
 */
export default function SetupModule() {
  return (
    <div className={styles.layout}>
      <SetupNav />
      <div className={styles.content}>
        <Routes>
          <Route index element={<Navigate to={DEFAULT_SLUG} replace />} />
          {LEAF_ROUTES.map((leaf) => (
            <Route
              key={leaf.id}
              path={leaf.slug}
              element={
                leaf.id === SETUP_DEFAULT_LEAF ? (
                  <AdminsView />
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
