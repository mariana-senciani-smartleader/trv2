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

/* --- Configurações do drawer ------------------------------------------------ */

/** Nível de permissão graduado · usado nas configurações de avaliação. */
export type PermissionLevel = 'allowed' | 'own-only' | 'denied';

/* O drawer segue o print · linha de texto + controle, sem quadrado de ícone. */
interface SettingBase {
  key: string;
  title: string;
  description: string;
}

/** Toggle simples (ligado / desligado). */
export interface BooleanSetting extends SettingBase {
  control: 'toggle';
}

/** Select de três níveis. */
export interface LevelSetting extends SettingBase {
  control: 'level';
}

export type EvaluationSetting = BooleanSetting | LevelSetting;

export interface SettingSection {
  id: string;
  /** Opcional · a primeira seção do drawer não tem título, como no print. */
  title?: string;
  description?: string;
  items: EvaluationSetting[];
}

/**
 * Estado das configurações · chave do item → valor. O tipo do valor acompanha o
 * `control` do item na definição (`data/evaluationSettings.ts`).
 */
export interface EvaluationSettings {
  toggles: Record<string, boolean>;
  levels: Record<string, PermissionLevel>;
}
