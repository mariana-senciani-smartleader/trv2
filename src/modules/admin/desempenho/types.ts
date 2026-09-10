/* --- Ciclo avaliativo ------------------------------------------------------- */

export interface EvaluationRow {
  id: string;
  name: string;
  /** ISO · a célula formata em dd/MM/yyyy + HH:mm:ss. */
  createdAt: string;
  /** Avaliação liberada pros avaliadores. */
  releasedEvaluation: boolean;
  /** Notas liberadas pros avaliados. */
  releasedScores: boolean;
  /** Quantidade de indicações pendentes · 0 esconde o marcador. */
  nominations: number;
  /** Peso das metas no resultado final, em pontos percentuais. */
  goalsWeight: number;
  active: boolean;
}

export type EvaluationStatusFilter = 'active' | 'inactive' | 'all';

/* --- Configurações do modal ------------------------------------------------- */

/* Linha de texto + controle, sem quadrado de ícone · o card com ícone é o
   PermissionCard do Setup, usado no modal de permissões. */
export interface EvaluationSetting {
  key: string;
  title: string;
  description: string;
  control: 'toggle';
}

export interface SettingSection {
  id: string;
  /** Opcional · a seção de exibição não tem título, como no print. */
  title?: string;
  description?: string;
  items: EvaluationSetting[];
}

/**
 * Estado das configurações · chave do item → valor. Só exibição hoje · as
 * permissões de avaliação moraram aqui até voltarem pro modal Configurar
 * Permissões do Setup.
 */
export interface EvaluationSettings {
  toggles: Record<string, boolean>;
}
