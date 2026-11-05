export type Frequency = 'semanal' | 'quinzenal' | 'mensal' | 'desabilitado';

export interface FrequencyOption {
  value: Frequency;
  label: string;
}

export const FREQUENCY_OPTIONS: FrequencyOption[] = [
  {
    value: 'semanal',
    label: 'Semanalmente',
  },
  {
    value: 'quinzenal',
    label: 'Quinzenalmente',
  },
  {
    value: 'mensal',
    label: 'Mensalmente',
  },
  {
    value: 'desabilitado',
    label: 'Desabilitar notificações para esse perfil',
  },
];

export const DEFAULT_FREQUENCY: Frequency = 'semanal';

export function frequencyLabel(freq: Frequency): string {
  return FREQUENCY_OPTIONS.find(o => o.value === freq)?.label ?? freq;
}

/** Configurações de notificação de check-in (Admin · Configurações). Compartilhado
 *  via MetasContext entre a tela de settings e o detalhe do KR. */
export interface NotificationSettings {
  enabled: boolean;
  collaborator: Frequency;
  leader: Frequency;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  collaborator: DEFAULT_FREQUENCY,
  leader: DEFAULT_FREQUENCY,
};

/** Advérbio da cadência configurada (ex.: "semanalmente") · usado fora do modal de
 *  settings, como no tooltip de notificações do detalhe do KR. */
export function frequencyAdverb(freq: Frequency): string {
  switch (freq) {
    case 'semanal':
      return 'semanalmente';
    case 'quinzenal':
      return 'quinzenalmente';
    case 'mensal':
      return 'mensalmente';
    case 'desabilitado':
      return 'sem notificação';
  }
}

// Escalonamento do gestor sobre o dia configurado · espelha os hints de
// FREQUENCY_OPTIONS (semanal +2, quinzenal +2, mensal +3).
const GESTOR_EXTRA_DAYS: Record<Frequency, number> = {
  semanal: 2,
  quinzenal: 2,
  mensal: 3,
  desabilitado: 0,
};

/** Cadência do gestor (perfil Gestor) · advérbio + escalonamento em dias. */
export function gestorCadence(freq: Frequency): string {
  if (freq === 'desabilitado') return 'sem notificação';
  const days = GESTOR_EXTRA_DAYS[freq];
  return `${frequencyAdverb(freq)} mais ${days} ${days === 1 ? 'dia' : 'dias'}`;
}

/* ── Dia de referência ─────────────────────────────────────────────────────
   O dia que abre a semana (Configurações › Ciclo › Semana do ciclo) é também o dia
   em que a cobrança de check-in sai. Um parâmetro só governando as duas coisas foi
   decisão do PO (15/09/2026): ter um dia pro gráfico e outro pra notificação dava
   duas semanas diferentes convivendo na mesma tela.

   O escalonamento do gestor (+2 no semanal e no quinzenal, +3 no mensal · PRD §14)
   é contado a partir DESSE dia, então o rótulo consegue dizer o dia dele também. */

const WEEKDAYS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
] as const;

/** "no sábado" / "na segunda-feira" · só sábado e domingo levam "no". */
function onDay(day: number): string {
  const label = WEEKDAYS[((day % 7) + 7) % 7];
  return `${label === 'sábado' || label === 'domingo' ? 'no' : 'na'} ${label}`;
}

/**
 * O que a pessoa lê embaixo de cada opção de frequência, já com o DIA resolvido.
 *
 * Substitui os textos fixos ("1 lembrete por semana"), que descreviam o intervalo mas
 * não diziam quando · sem o dia, escolher "Semanalmente" não deixava ninguém saber em
 * que manhã o time seria cobrado.
 *
 * O mensal não nomeia dia da semana de propósito: ele cai no primeiro dia do mês
 * (PRD §14), que muda de dia da semana a cada mês.
 */
export function frequencyHint(
  freq: Frequency,
  profile: 'collaborator' | 'leader',
  startsOn: number,
): string {
  if (freq === 'desabilitado') {
    return profile === 'leader'
      ? 'O gestor não receberá nenhuma notificação sobre check-ins dos liderados.'
      : 'O colaborador não receberá nenhuma notificação de check-in.';
  }

  const who = profile === 'leader' ? 'O gestor' : 'O colaborador';
  const shift = profile === 'leader' ? GESTOR_EXTRA_DAYS[freq] : 0;
  const day = startsOn + shift;

  if (freq === 'mensal') {
    const when = profile === 'leader' ? 'no 3º dia do mês' : 'no primeiro dia do mês';
    return `${who} receberá 1 lembrete por mês, ${when}.`;
  }

  const cadence = freq === 'semanal' ? 'por semana' : 'a cada 2 semanas';
  return `${who} receberá 1 lembrete ${cadence}, ${onDay(day)}.`;
}
