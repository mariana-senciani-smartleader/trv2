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

  /** Card 86agk3ba8 · regras da Elasticidade do range (abaixo do modo elástico). */
  elasticityRules: ElasticityRules;
}

/** Regras que o admin define abaixo do modo "Elasticidade do range".
 *  Os dois primeiros são o PADRÃO aplicado ao colaborador; `visibleToCollaborator`
 *  controla se ele vê/edita esses dois campos · quando oculto, o padrão do admin
 *  é aplicado mesmo assim. */
export interface ElasticityRules {
  /** "Objetivo fixo" · padrão do admin. */
  fixedTarget: boolean;
  /** "Valor elástico como base" · padrão do admin. */
  elasticBase: boolean;
  /** Se "Objetivo fixo" e "Valor elástico como base" ficam visíveis pro colaborador. */
  visibleToCollaborator: boolean;
}

export const DEFAULT_ELASTICITY_RULES: ElasticityRules = {
  fixedTarget: false,
  elasticBase: false,
  visibleToCollaborator: false,
};

/** Ordem de exibição dos toggles das regras de elasticidade. */
export const ELASTICITY_RULES_KEYS = [
  'fixedTarget',
  'elasticBase',
  'visibleToCollaborator',
] as const;

export const ELASTICITY_RULES_META: Record<
  keyof ElasticityRules,
  {
    label: string;
    /** Linha de descrição sob o label (quando não há tooltip de ajuda). */
    description?: string;
    /** Ícone de ajuda (?) com tooltip completo, no lugar da descrição. */
    tooltip?: { text: string; supportingText?: string };
  }
> = {
  fixedTarget: {
    label: 'Objetivo fixo',
    description:
      'Quando ativado, o objetivo (meta) é tratado como ponto fixo na interpolação · o range se ajusta ao redor dele.',
  },
  elasticBase: {
    label: 'Valor de range como base',
    description:
      'Quando ativado, o resultado mínimo e máximo continua sendo o do range padrão, independente dos valores da elasticidade.',
    tooltip: {
      text: 'Quando ativado, a elasticidade preserva o delta do Range padrão: os resultados mínimo e máximo continuam sendo os do range padrão. O delta da elasticidade é adequado ao do range padrão · muda apenas quais valores apurados atingem esses extremos.',
      supportingText:
        'Exemplo (Range padrão 80%–125%): o apurado mínimo (ex.: 50%) resulta em 80% e o apurado máximo (ex.: 180%) resulta em 125% · os extremos do resultado coincidem com o range padrão.',
    },
  },
  visibleToCollaborator: {
    label: 'Visível para o colaborador',
    description:
      'Quando ativado, o colaborador vê e pode ajustar os dois botões acima. Desativado, o padrão definido aqui é aplicado e os botões ficam ocultos.',
  },
};

export const DEFAULT_RANGE_TAB_STATE: RangeTabState = {
  companyLevelEnabled: true,
  companyRangeFrom: '60,00%',
  companyRangeTo: '120,00%',
  elasticFieldsVisibility: 'ambos',
  visibility: { ...DEFAULT_RANGE_VISIBILITY },
  elasticityRules: { ...DEFAULT_ELASTICITY_RULES },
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
  description: 'Quando ativado, oculta a seção Configurações de Range na Criação/Edição de meta.',
} as const;
