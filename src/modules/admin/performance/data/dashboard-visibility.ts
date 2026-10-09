/**
 * Persistência mock da visibilidade da dashboard · DESCARTA no port (vira a
 * chamada de API). Uma configuração por avaliação (cada ciclo tem a sua). Fica
 * em memória do módulo, então vale pela sessão inteira, inclusive saindo e
 * voltando da tela.
 */
import {
  DEFAULT_DASHBOARD_VISIBILITY,
  type DashboardVisibilityConfig,
  type DashboardVisibilitySavedEvent,
} from '../rules/dashboard-visibility';

const saved = new Map<string, DashboardVisibilityConfig>();

/** Avaliação sem configuração salva = todo perfil vê tudo. */
export function loadDashboardVisibility(evaluationId: string): DashboardVisibilityConfig {
  return saved.get(evaluationId) ?? DEFAULT_DASHBOARD_VISIBILITY;
}

export function saveDashboardVisibility(evaluationId: string, config: DashboardVisibilityConfig): void {
  saved.set(evaluationId, config);
}

const recorded: DashboardVisibilitySavedEvent[] = [];

/** Telemetria mock · só guarda os eventos em memória, na ordem em que dispararam. */
export function recordDashboardVisibilityEvent(event: DashboardVisibilitySavedEvent): void {
  recorded.push(event);
}

export function recordedDashboardVisibilityEvents(): readonly DashboardVisibilitySavedEvent[] {
  return recorded;
}
