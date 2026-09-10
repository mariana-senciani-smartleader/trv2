/**
 * Folhas do módulo Desempenho.
 *
 * `id` precisa existir em `SUB_SLUGS.desempenho`
 * (`src/config/navigation/routes.ts`) · é ele que resolve a URL.
 *
 * `tab` marca as folhas que aparecem como aba no `ModuleHeader` (as do print).
 * As folhas de Avaliação Expressa vivem só no menu lateral, dentro do grupo.
 */
export interface DesempenhoLeaf {
  id: string;
  label: string;
  /** Rótulo da aba no header · ausente quando a folha não vira aba. */
  tab?: string;
}

export const DESEMPENHO_LEAVES: DesempenhoLeaf[] = [
  { id: 'formularios', label: 'Formulários', tab: 'Formulários' },
  { id: 'avaliacoes', label: 'Avaliações', tab: 'Avaliações' },
  { id: 'avaliacao-massa', label: 'Avaliação em Massa', tab: 'Avaliação em Massa' },
  { id: 'avaliacoes-expressas', label: 'Avaliações Expressas', tab: 'Avaliações Expressas' },
  { id: 'pdi', label: 'PDI', tab: 'PDI' },
  { id: 'ae-dashboard', label: 'Dashboard de Avaliações Expressas' },
  { id: 'ae-avaliacoes', label: 'Avaliações Expressas' },
  { id: 'ae-pendentes', label: 'Avaliações Expressas pendentes' },
  { id: 'ae-automatizadas', label: 'Avaliações Expressas automatizadas' },
  { id: 'ae-configuracoes', label: 'Configurações de Avaliações Expressas' },
];

/** Folha default do módulo · `/performance` redireciona pra ela. */
export const DESEMPENHO_DEFAULT_LEAF = 'formularios';

/** Folha que ganhou tela de verdade · o resto cai no placeholder. */
export const EVALUATIONS_LEAF = 'avaliacoes';
