/**
 * Persistência mock da visibilidade da dashboard · DESCARTA no port (vira a
 * chamada de API). Cada módulo (Formal e Massa) tem um padrão global, editado no
 * Configurações da lista de avaliações, e cada avaliação pode ter uma exceção,
 * editada no Configurações da dashboard dela. Sem exceção, a avaliação segue o
 * global, inclusive quando ele muda depois. Fica em memória do módulo, então vale
 * pela sessão inteira, inclusive saindo e voltando da tela.
 */
import {
  DEFAULT_DASHBOARD_VISIBILITY,
  sameVisibility,
  type DashboardModule,
  type DashboardVisibilityConfig,
  type DashboardVisibilitySavedEvent,
} from '../rules/dashboard-visibility';

const globals = new Map<DashboardModule, DashboardVisibilityConfig>();
const exceptions = new Map<string, DashboardVisibilityConfig>();

const exceptionKey = (module: DashboardModule, evaluationId: string) => `${module}:${evaluationId}`;

/** Padrão do módulo · sem nada salvo, todo perfil vê tudo. */
export function loadGlobalDashboardVisibility(module: DashboardModule): DashboardVisibilityConfig {
  return globals.get(module) ?? DEFAULT_DASHBOARD_VISIBILITY;
}

/** Exceção que ficou igual ao novo padrão deixa de ser exceção · volta a acompanhar o global. */
export function saveGlobalDashboardVisibility(module: DashboardModule, config: DashboardVisibilityConfig): void {
  globals.set(module, config);
  for (const [key, exception] of exceptions) {
    if (key.startsWith(`${module}:`) && sameVisibility(exception, config)) exceptions.delete(key);
  }
}

/** A exceção da avaliação, ou o padrão do módulo quando ela não tem. */
export function loadDashboardVisibility(module: DashboardModule, evaluationId: string): DashboardVisibilityConfig {
  return exceptions.get(exceptionKey(module, evaluationId)) ?? loadGlobalDashboardVisibility(module);
}

export function hasDashboardVisibilityException(module: DashboardModule, evaluationId: string): boolean {
  return exceptions.has(exceptionKey(module, evaluationId));
}

/** Salvar igual ao padrão desfaz a exceção · a avaliação volta a seguir o global. */
export function saveDashboardVisibility(
  module: DashboardModule,
  evaluationId: string,
  config: DashboardVisibilityConfig,
): void {
  const key = exceptionKey(module, evaluationId);
  if (sameVisibility(config, loadGlobalDashboardVisibility(module))) exceptions.delete(key);
  else exceptions.set(key, config);
}

/** Quantas avaliações do módulo têm exceção · o painel global avisa que elas não mudam. */
export function countDashboardVisibilityExceptions(module: DashboardModule): number {
  return [...exceptions.keys()].filter((key) => key.startsWith(`${module}:`)).length;
}

const recorded: DashboardVisibilitySavedEvent[] = [];

/** Telemetria mock · só guarda os eventos em memória, na ordem em que dispararam. */
export function recordDashboardVisibilityEvent(event: DashboardVisibilitySavedEvent): void {
  recorded.push(event);
}

export function recordedDashboardVisibilityEvents(): readonly DashboardVisibilitySavedEvent[] {
  return recorded;
}
