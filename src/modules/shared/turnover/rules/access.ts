import type { EmployeeListType, TurnoverViewerProfile } from '../types';

/**
 * Quem abre o dashboard (legado: `canViewPage`) · Admin sempre; líder só com
 * a flag da conta `leader_can_view_turnover`; colaborador nunca.
 */
export function canViewTurnover(
  profile: TurnoverViewerProfile,
  leaderCanViewTurnover: boolean,
): boolean {
  if (profile === 'admin' || profile === 'superadmin') return true;
  if (profile === 'leader') return leaderCanViewTurnover;
  return false;
}

/** Ação da seta na linha da tabela · depende da lista. */
export function rowActionFor(list: EmployeeListType): 'reactivate' | 'inactivate' {
  return list === 'inactive' ? 'reactivate' : 'inactivate';
}

/** "Importar relatório de Turnover" é só do Admin (legado: `$auth.user.isAdmin`). */
export function canImportTurnoverReport(profile: TurnoverViewerProfile): boolean {
  return profile === 'admin' || profile === 'superadmin';
}
