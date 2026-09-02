/* Quem pode o quê no Plano de Metas · cards 86ak6ehbg e 86ak6tjyf.
 *
 * PORTÁVEL · zero React.
 *
 * Os dois cards são explícitos: cada bloqueio vale **também no backend**. Então
 * estas funções são a definição, não a decoração · a tela as consulta para
 * esconder o controle, e o store as consulta para rejeitar a operação. Uma UI
 * que esconde sem o backend rejeitar não atende o DoD. */

/**
 * Papéis do ponto de vista destes cards.
 *
 * O produto tem quatro (`superadmin` incluso), mas as regras só distinguem três
 * · `superadmin` age como Admin. A tradução acontece em `goalsRoleOf`, num
 * lugar só, para o resto do módulo não repetir o `||`.
 */
export type GoalsRole = 'admin' | 'leader' | 'collaborator';

export function goalsRoleOf(profile: string): GoalsRole {
  if (profile === 'admin' || profile === 'superadmin') return 'admin';
  if (profile === 'leader') return 'leader';
  return 'collaborator';
}

/**
 * Alterar as regras do plano, incluindo as duas flags.
 *
 * Só Admin. O card 86ak6ehbg diz "o gestor não altera a flag" e o 86ak6tjyf
 * repete para o switch de evidência · cenário 8 dos dois.
 */
export function mayEditPlanRules(role: GoalsRole): boolean {
  return role === 'admin';
}

/**
 * Encerrar e reativar meta no plano do colaborador.
 *
 * Admin e gestor. O gestor **executa** mesmo sem poder mexer na flag · é a
 * distinção que o card faz de propósito (cenário 2 do 86ak6ehbg). Colaborador
 * apenas visualiza (cenário 10).
 */
export function mayCloseGoals(role: GoalsRole): boolean {
  return role === 'admin' || role === 'leader';
}

/** Lançar a apuração mensal · todos os perfis, seguindo a regra vigente. */
export function mayAppraise(): boolean {
  return true;
}
