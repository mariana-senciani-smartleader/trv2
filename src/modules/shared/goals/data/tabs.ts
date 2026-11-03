/* Abas do módulo de Metas · derivadas da URL (invariante 16), nunca de state.

   Vivem num arquivo só de dados porque o `react-refresh/only-export-components`
   proíbe um módulo exportar componente e valor ao mesmo tempo. Os paths e o
   arranjo de nível 1 são os mesmos do #80, que monta a casca de `/goals`, pra as
   duas branches encaixarem sem retrabalho. */

export interface GoalsTab {
  id: string;
  label: string;
  path: string;
  /** Prefixos de URL que mantêm esta aba ativa. */
  match: string[];
}

/** Nível 1 · faixa do ModuleHeader. */
export const TOP_TABS: GoalsTab[] = [
  { id: 'goals', label: 'Metas', path: '/goals/list', match: ['/goals/list', '/goals/cycles', '/goals/pending'] },
  { id: 'plan', label: 'Plano de metas', path: '/goals/plan', match: ['/goals/plan'] },
  { id: 'okrs', label: 'OKRs', path: '/goals/okrs', match: ['/goals/okrs'] },
];

/** Nível 2 da aba Metas · abas do SubHeader. */
export const SUB_TABS: GoalsTab[] = [
  { id: 'list', label: 'Lista', path: '/goals/list', match: ['/goals/list'] },
  { id: 'cycles', label: 'Ciclos', path: '/goals/cycles', match: ['/goals/cycles'] },
  { id: 'pending', label: 'Pendências', path: '/goals/pending', match: ['/goals/pending'] },
];

/** Aba ativa pela URL · cai na primeira quando nenhuma casa. */
export function activeTab(tabs: GoalsTab[], pathname: string): GoalsTab {
  return tabs.find((t) => t.match.some((m) => pathname === m || pathname.startsWith(`${m}/`))) ?? tabs[0];
}
