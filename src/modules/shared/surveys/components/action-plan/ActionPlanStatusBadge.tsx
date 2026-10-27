import { Badge, type BadgeColor } from '@smartleader/ui';
import { ACTION_PLAN_STATUS_LABELS, resolveActionPlanStatus } from '../../rules';
import type { ActionPlan, ActionPlanStatus } from '../../types';

/**
 * Cores do status (pedido do Victor em 13/10/2026): a iniciar cinza, em andamento
 * azul, atrasado laranja, concluído verde. O vermelho fica só pro excluído, pra
 * os dois não se confundirem na tabela com "Planos excluídos" ligado nos filtros.
 */
const STATUS_COLORS: Record<ActionPlanStatus, BadgeColor> = {
  'to-start': 'gray',
  'in-progress': 'brand',
  late: 'warning',
  done: 'success',
};

/** Status do plano (tabela, modal e "Meus planos") · `Badge` de pílula do DS. */
export function ActionPlanStatusBadge({ plan, today }: { plan: ActionPlan; today: string }) {
  if (plan.deletedAt !== null) {
    return (
      <Badge type="pill-color" size="sm" color="error">
        Excluído
      </Badge>
    );
  }
  const status = resolveActionPlanStatus(plan, today);
  return (
    <Badge type="pill-color" size="sm" color={STATUS_COLORS[status]}>
      {ACTION_PLAN_STATUS_LABELS[status]}
    </Badge>
  );
}
