/**
 * Modelo de meta da Lista · mock do protótipo.
 *
 * Espelha o card da tela de Metas de hoje: descrição + responsável, colunas por
 * mês com o anel de progresso, e a barra de métricas no rodapé (responsáveis,
 * unidade, direção, peso, ciclo, range, aceite, entrega, resultado anual).
 *
 * As metas criadas pela importação em massa entram aqui como cards novos · ver
 * `buildImportedGoals`.
 */
import type { IconName } from '@smartleader/ui';

export interface GoalMetric {
  /** Responsáveis vinculados. */
  people: number;
  /** Unidade de medida (ex. "%", "R$"). */
  unit: string;
  /** Direção "Melhor-se". */
  direction: 'up' | 'down';
  /** Peso da meta (ex. "10,00"). */
  weight: string;
  /** Ciclo (ex. "Ciclo de metas 2026/2"). */
  cycle: string;
  /** Range mínimo / máximo (ex. "75,00%" / "110,00%"). */
  rangeMin: string;
  rangeMax: string;
  /** Situação de aceite. */
  accepted: boolean;
  /** Data de entrega (DD/MM/AAAA). */
  dueDate: string;
  /** Resultado anual (ex. "0,00%"). */
  annualResult: string;
}

export interface Goal {
  id: string;
  /** Emoji/ícone do card. */
  icon: IconName;
  /** Cor do círculo do ícone (token). */
  iconColor: string;
  iconBg: string;
  title: string;
  owner: string;
  /** Data de criação da meta (DD/MM/AAAA) · aparece abaixo do responsável. Em
   *  meta importada o carimbo de importação (`importedAt`) toma esse lugar. */
  createdAt?: string;
  /** Mês (0-11) onde o anel de progresso aparece. */
  trackingMonth: number;
  /** Progresso 0-100 no mês de acompanhamento. */
  progress: number;
  metric: GoalMetric;
  /** Preenchido quando a meta veio de uma importação em massa (Fase 2). */
  importId?: string;
  /** Data e hora da importação (ex. "02/09/2026 · 15:42") · identificador que o
   *  usuário confere contra o filtro "Metas em massa". Só em meta importada. */
  importedAt?: string;
}

export const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

/** Card semente · reproduz o exemplo do print da tela atual. */
export const SEED_GOALS: Goal[] = [
  {
    id: 'seed-1',
    icon: 'trophy-01',
    iconColor: 'var(--sl-warning-600)',
    iconBg: 'var(--sl-warning-100)',
    title: 'Teste meu tudo meu tudo carga de metas',
    owner: 'Ana Pereira da Silva',
    createdAt: '15/07/2026 · 09:30',
    trackingMonth: 6,
    progress: 0,
    metric: {
      people: 6,
      unit: '%',
      direction: 'up',
      weight: '10,00',
      cycle: 'Ciclo de metas 2026/2',
      rangeMin: '75,00%',
      rangeMax: '110,00%',
      accepted: false,
      dueDate: '31/07/2026',
      annualResult: '0,00%',
    },
  },
];

/* Pool pra gerar cards de importação com cara plausível, sem repetir texto. */
const IMPORTED_TITLES = [
  'Receita de hospedagem',
  'Taxa de ocupação',
  'Diária média (ADR)',
  'RevPAR',
  'Receita de eventos',
  'Receita de A&B',
  'NPS do hóspede',
  'Tempo médio de check-in',
  'Reclamações resolvidas em 24h',
  'Novos contratos corporativos',
  'Custo por quarto ocupado',
  'Consumo de energia por diária',
];
const IMPORTED_OWNERS = [
  'João Carlos Menezes',
  'Ana Pereira da Silva',
  'Marcos Antônio Oliveira',
  'Paula Regina Fonseca',
  'Sônia Maria Albuquerque',
  'Rui Barbosa Nascimento',
];

/** Último dia de cada mês (2026 não é bissexto) · evita data inválida tipo 31/02. */
const LAST_DAY = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Gera os cards das metas criadas por uma importação em massa. */
export function buildImportedGoals(count: number, importId: string, importedAt: string): Goal[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${importId}-${i + 1}`,
    icon: 'target-04' as IconName,
    iconColor: 'var(--sl-brand-600)',
    iconBg: 'var(--sl-brand-100)',
    title: IMPORTED_TITLES[i % IMPORTED_TITLES.length],
    owner: IMPORTED_OWNERS[i % IMPORTED_OWNERS.length],
    trackingMonth: i % 12,
    progress: 0,
    importId,
    importedAt,
    metric: {
      people: 1,
      unit: '%',
      direction: 'up',
      weight: '100,00',
      cycle: 'Ciclo de metas 2026/2',
      rangeMin: '75,00%',
      rangeMax: '110,00%',
      accepted: false,
      dueDate: `${LAST_DAY[i % 12]}/${String((i % 12) + 1).padStart(2, '0')}/2026`,
      annualResult: '0,00%',
    },
  }));
}
