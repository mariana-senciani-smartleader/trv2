/**
 * Persistência mock da visibilidade da dashboard · DESCARTA no port (vira a
 * chamada de API). Fica em memória do módulo, então vale pela sessão inteira,
 * inclusive saindo e voltando da tela.
 */
import {
  DEFAULT_DASHBOARD_VISIBILITY,
  type DashboardVisibilityConfig,
  type DashboardVisibilitySavedEvent,
} from '../rules/dashboard-visibility';

let saved: DashboardVisibilityConfig = DEFAULT_DASHBOARD_VISIBILITY;

export function loadDashboardVisibility(): DashboardVisibilityConfig {
  return saved;
}

export function saveDashboardVisibility(config: DashboardVisibilityConfig): void {
  saved = config;
}

const recorded: DashboardVisibilitySavedEvent[] = [];

/** Telemetria mock · só guarda os eventos em memória, na ordem em que dispararam. */
export function recordDashboardVisibilityEvent(event: DashboardVisibilitySavedEvent): void {
  recorded.push(event);
}

export function recordedDashboardVisibilityEvents(): readonly DashboardVisibilitySavedEvent[] {
  return recorded;
}
