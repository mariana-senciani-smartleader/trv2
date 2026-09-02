import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ModuleHeader, type ModuleHeaderTab } from '@smartleader/ui';

import type { FolderTab } from '../types';
import styles from '../styles/goals.module.css';

/* Casca do módulo de Metas · dois níveis de aba.

   Nível 1 (Metas · Plano de metas · OKRs) vem do `tabs` do ModuleHeader, que é
   a faixa de pílulas do DS. Nível 2 (Plano de metas · Acompanhamento ·
   Configurações) são folder tabs locais: aba ativa branca conectada ao painel,
   arranjo que o DS não cobre.

   Ambos derivam da URL (invariante 16) · não há estado de aba em lugar nenhum,
   então deep link e botão de voltar funcionam de graça. */

interface TopTab {
  id: string;
  label: string;
  path: string;
  /** Prefixos de URL que mantêm esta aba ativa. */
  match: string[];
}

const TOP_TABS: TopTab[] = [
  { id: 'goals', label: 'Metas', path: '/goals/list', match: ['/goals/list', '/goals/cycles', '/goals/pending'] },
  { id: 'plan', label: 'Plano de metas', path: '/goals/plan', match: ['/goals/plan'] },
  { id: 'okrs', label: 'OKRs', path: '/goals/okrs', match: ['/goals/okrs'] },
];

interface GoalsShellProps {
  /** Abas de nível 2 · omitir quando a aba de nível 1 não tem subdivisão. */
  folderTabs?: FolderTab[];
  children: ReactNode;
  /** Conteúdo já vem embrulhado no próprio painel branco (telas de formulário). */
  bare?: boolean;
}

/* Vence o prefixo mais longo · `/goals/plan/settings` fica em Configurações e
   `/goals/plan/aninha` (detalhe da pessoa) continua em Plano de metas, sem
   precisar listar as rotas filhas uma a uma. */
function findActiveFolderTab(pathname: string, tabs: FolderTab[]): FolderTab | undefined {
  return tabs
    .filter((t) => pathname === t.path || pathname.startsWith(`${t.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
}

export function GoalsShell({ folderTabs, children, bare = false }: GoalsShellProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const activeTop =
    TOP_TABS.find((t) => t.match.some((m) => pathname.startsWith(m))) ?? TOP_TABS[0];

  const moduleTabs: ModuleHeaderTab[] = TOP_TABS.map((t) => ({
    label: t.label,
    active: t.id === activeTop.id,
  }));

  /* O ModuleHeader devolve o LABEL, não o id · é a API do DS. */
  const handleTopTabChange = (label: string) => {
    const tab = TOP_TABS.find((t) => t.label === label);
    if (tab) navigate(tab.path);
  };

  const activeFolder = folderTabs && findActiveFolderTab(pathname, folderTabs);

  return (
    <div>
      <ModuleHeader
        title="Metas"
        subtitle="Planeje, apure e tome decisões com base em resultados objetivos."
        tabs={moduleTabs}
        onTabChange={handleTopTabChange}
      />

      <div className={styles.body}>
        {folderTabs ? (
          <div className={styles.tabbedSection}>
            <div className={styles.folderTabs} role="tablist" aria-label="Seções do Plano de metas">
              {folderTabs.map((tab) => {
                const active = tab.id === activeFolder?.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`${styles.folderTab} ${active ? styles.folderTabActive : ''}`.trim()}
                    onClick={() => navigate(tab.path)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className={styles.panel}>{children}</div>
          </div>
        ) : bare ? (
          children
        ) : (
          <div className={styles.panel}>{children}</div>
        )}
      </div>
    </div>
  );
}
