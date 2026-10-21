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
  // Administrador comum vê · mesmo menu do Admin. Ver a ressalva de escopo de
  // dado no `TurnoverViewerProfile` (types.ts): hoje ele vê a conta inteira.
  if (profile === 'admin-unit') return true;
  if (profile === 'leader') return leaderCanViewTurnover;
  return false;
}

/** Ação da seta na linha da tabela · depende da lista. */
export function rowActionFor(list: EmployeeListType): 'reactivate' | 'inactivate' {
  return list === 'inactive' ? 'reactivate' : 'inactivate';
}

/**
 * "Importar relatório de Turnover" é só do Admin (legado: `$auth.user.isAdmin`).
 *
 * O Administrador comum fica de FORA, ao contrário da leitura: importar grava
 * dado da conta inteira, e ele responde por uma unidade só. Enquanto o módulo
 * não souber recortar por unidade, escrita global não é dele.
 */
export function canImportTurnoverReport(profile: TurnoverViewerProfile): boolean {
  return profile === 'admin' || profile === 'superadmin';
}
