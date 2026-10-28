import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { SubHeader } from '@smartleader/ui';
import { SUB_TABS, activeTab } from '../data/tabs';

/** Abas Lista · Ciclos · Pendências com o painel conectado. A ativa vem da URL e
 *  o clique navega · o SubHeader do DS devolve o rótulo, não o id. */
export function GoalsSubHeader({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const active = activeTab(SUB_TABS, pathname);

  return (
    <SubHeader
      variant="tabs"
      tabs={SUB_TABS.map((t) => ({ label: t.label, active: t.id === active.id }))}
      onTabClick={(label) => {
        const tab = SUB_TABS.find((t) => t.label === label);
        if (tab) navigate(tab.path);
      }}
    >
      {children}
    </SubHeader>
  );
}
