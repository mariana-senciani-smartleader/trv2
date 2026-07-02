/* Modelo e regras da aba "Range" da Configuração do Ciclo de Metas.
   Card 86agk3ba8 · foco na "Visibilidade das Configurações de Range".

   Persistência, enforcement de backend e telemetria ficam fora do protótipo
   (o estado vive no drawer). Aqui só o shape + as regras puras do controle. */

/** Os 4 modos de visibilidade do range. `disabled` é o "Desativado" exclusivo. */
export type RangeVisibilityKey = 'disabled' | 'standard' | 'intervals' | 'elasticity';

export interface RangeVisibility {
  /** "Desativado" · esconde toda a seção de Configurações de Range pro colaborador. */
  disabled: boolean;
  /** "Range padrão" · piso e teto no resultado. */
  standard: boolean;
  /** "Range com intervalos" · faixas escalonadas. */
  intervals: boolean;
  /** "Elasticidade do range" · interpolação linear entre mínimo/objetivo/máximo. */
  elasticity: boolean;
}

/** As três opções não-Desativado (ordem de exibição). */
export const RANGE_MODE_KEYS = ['standard', 'intervals', 'elasticity'] as const;

/** Default do card · os três modos marcados, Desativado não. */
export const DEFAULT_RANGE_VISIBILITY: RangeVisibility = {
  disabled: false,
  standard: true,
  intervals: true,
  elasticity: true,
};

/** Todos os três modos ligados · usado ao sair do estado "Desativado". */
const ALL_MODES_ON: RangeVisibility = {
  disabled: false,
  standard: true,
  intervals: true,
  elasticity: true,
};

/** Estado "Desativado" · exclusivo, os três modos desligados. */
const DISABLED_STATE: RangeVisibility = {
  disabled: true,
  standard: false,
  intervals: false,
  elasticity: false,
};

/**
 * Aplica uma mudança em UMA chave respeitando as regras do card:
 *
 * - Marcar "Desativado" limpa os três modos (exclusivo).
 * - Marcar qualquer modo limpa "Desativado".
 * - Nunca fica vazio: desmarcar o último modo auto-marca "Desativado".
 * - Desmarcar "Desativado" reativa os três modos (nunca vazio).
 */
export function setRangeVisibility(
  current: RangeVisibility,
  key: RangeVisibilityKey,
  next: boolean,
): RangeVisibility {
  if (key === 'disabled') {
    return next ? { ...DISABLED_STATE } : { ...ALL_MODES_ON };
  }

  const updated: RangeVisibility = { ...current, disabled: false, [key]: next };
  const anyModeOn = RANGE_MODE_KEYS.some(k => updated[k]);
  return anyModeOn ? updated : { ...DISABLED_STATE };
}

/* ── Demais campos da aba Range (seções irmãs, exibidas em contexto) ────────── */

/** Quais campos do range elástico ficam visíveis pro colaborador. */
export type ElasticFieldsVisibility = 'ambos' | 'porcentagem' | 'unidade';

export interface RangeTabState {
  /** Nível Empresa · "Habilitar range padrão nas metas da empresa?" */
  companyLevelEnabled: boolean;
  /** Range padrão da empresa · piso (ex: "60,00%"). */
  companyRangeFrom: string;
  /** Range padrão da empresa · teto (ex: "120,00%"). */
  companyRangeTo: string;

  /** Visibilidade de campos do range · sempre ativo (default "Ambos"). */
  elasticFieldsVisibility: ElasticFieldsVisibility;

  /** Card 86agk3ba8 · visibilidade das configurações de range. */
  visibility: RangeVisibility;
}

export const DEFAULT_RANGE_TAB_STATE: RangeTabState = {
  companyLevelEnabled: true,
  companyRangeFrom: '60,00%',
  companyRangeTo: '120,00%',
  elasticFieldsVisibility: 'ambos',
  visibility: { ...DEFAULT_RANGE_VISIBILITY },
};

export const ELASTIC_FIELDS_OPTIONS: { value: ElasticFieldsVisibility; label: string }[] = [
  { value: 'ambos', label: 'Ambos' },
  { value: 'porcentagem', label: 'Porcentagem' },
  { value: 'unidade', label: 'Unidade de medida' },
];

export const RANGE_MODE_META: Record<
  Exclude<RangeVisibilityKey, 'disabled'>,
  { label: string; description: string }
> = {
  standard: {
    label: 'Range padrão',
    description:
      'Quando ativado, define um piso e um teto para o resultado: abaixo do mínimo vai a zero, acima do máximo trava no teto.',
  },
  intervals: {
    label: 'Range com intervalos',
    description:
      'Quando ativado, o resultado é calculado por faixas escalonadas, onde cada banda pode ter um valor fixo ou o valor real apurado.',
  },
  elasticity: {
    label: 'Elasticidade do range',
    description:
      'Quando ativado, o resultado é calculado por interpolação linear entre três pontos de referência (mínimo, objetivo e máximo), ideal para relações não lineares.',
  },
};

export const RANGE_DISABLED_META = {
  label: 'Desativado',
  description: 'Ativa ou desativa todos os ranges.',
} as const;
