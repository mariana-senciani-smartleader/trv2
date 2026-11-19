import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { SubHeader } from '@smartleader/ui';

import { useProfile } from '../../../../hooks/useProfile';
import { planFolderTabs } from '../data/plan-tabs';
import type { FolderTab } from '../types';
import { goalsRoleOf } from '../rules';
import styles from '../styles/goals.module.css';

/* Casca das telas do Plano de metas · só o NÍVEL 2 (Plano de metas ·
   Acompanhamento · Configurações), desenhado com o `SubHeader` do DS, o mesmo
   que a aba Metas usa no `GoalsSubHeader`. Já foi um `FolderTabs` local, com o
   argumento de que o DS não cobria o arranjo · cobria.

   O nível 1 (Metas · Plano de metas · OKRs) é do módulo, em `index.tsx`, e vale
   para todas as rotas de `/goals`. Esta casca desenhava ele também, e com o
   merge da main isso virava dois ModuleHeader empilhados.

   As abas derivam da URL (invariante 16) · não há estado de aba em lugar
   nenhum, então deep link e botão de voltar funcionam de graça. */

interface GoalsShellProps {
  /** Mostra as abas de nível 2 da aba "Plano de metas" · filtradas por papel. */
  planTabs?: boolean;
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

export function GoalsShell({ planTabs = false, children, bare = false }: GoalsShellProps) {
  const { currentProfile } = useProfile();
  /* As abas são resolvidas aqui, e não em cada view · antes cada tela importava
     a constante e a filtragem por papel teria que ser repetida em cinco lugares. */
  const folderTabs = planTabs ? planFolderTabs(goalsRoleOf(currentProfile)) : undefined;
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const activeFolder = folderTabs && findActiveFolderTab(pathname, folderTabs);

  return (
    <div className={styles.body}>
      {folderTabs ? (
        /* `SubHeader` do DS, o mesmo do `GoalsSubHeader` da aba Metas. Era um
           `FolderTabs` local cujo comentário dizia ser "do DS" e não era · as
           duas abas de nível 2 do mesmo módulo desenhavam diferente uma da
           outra. A aba é derivada da URL (invariante 16), então o clique navega
           em vez de guardar estado, e o `SubHeader` devolve o rótulo, não o id ·
           é a API do DS. */
        <SubHeader
          variant="tabs"
          tabs={folderTabs.map((tab) => ({
            label: tab.label,
            active: tab.id === (activeFolder?.id ?? folderTabs[0].id),
          }))}
          onTabClick={(label) => {
            const tab = folderTabs.find((t) => t.label === label);
            if (tab) navigate(tab.path);
          }}
        >
          {children}
        </SubHeader>
      ) : bare ? (
        children
      ) : (
        <div className={styles.panel}>{children}</div>
      )}
    </div>
  );
}
