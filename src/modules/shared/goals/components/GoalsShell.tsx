import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { FolderTabs } from './FolderTabs';

import { useProfile } from '../../../../hooks/useProfile';
import { planFolderTabs } from '../data/plan-tabs';
import type { FolderTab } from '../types';
import { goalsRoleOf } from '../rules';
import styles from '../styles/goals.module.css';

/* Casca das telas do Plano de metas · só o NÍVEL 2 (Plano de metas ·
   Acompanhamento · Configurações), que são folder tabs locais: aba ativa branca
   conectada ao painel, arranjo que o DS não cobre.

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
          /* `FolderTabs` do DS · o padrão vivia aqui como CSS local até virar
             componente do pacote. A aba é derivada da URL, então o `onChange`
             navega em vez de guardar estado. */
          <FolderTabs
            tabs={folderTabs.map((tab) => ({ id: tab.id, label: tab.label }))}
            value={activeFolder?.id ?? folderTabs[0].id}
            onChange={(id) => {
              const tab = folderTabs.find((t) => t.id === id);
              if (tab) navigate(tab.path);
            }}
            ariaLabel="Seções do Plano de metas"
          >
            {children}
          </FolderTabs>
        ) : bare ? (
          children
      ) : (
        <div className={styles.panel}>{children}</div>
      )}
    </div>
  );
}
