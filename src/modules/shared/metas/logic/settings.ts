export type Frequency = 'semanal' | 'quinzenal' | 'mensal' | 'desabilitado';

export interface FrequencyOption {
  value: Frequency;
  label: string;
  hintCollaborator: string;
  hintLeader: string;
}

export const FREQUENCY_OPTIONS: FrequencyOption[] = [
  {
    value: 'semanal',
    label: 'Semanalmente',
    hintCollaborator: 'O colaborador receberá 1 lembrete por semana.',
    // Escalonamento da decomposição: o responsável do KR filho é notificado no dia
    // configurado; o responsável do KR de origem recebe em configurado+1 (quando é
    // pessoa distinta do filho); o gestor vem depois. Por isso o semanal do gestor
    // é +2 dias · no quinzenal/mensal o escalonamento já era >= +2.
    hintLeader: 'O gestor receberá 1 lembrete por semana mais 2 dias.',
  },
  {
    value: 'quinzenal',
    label: 'Quinzenalmente',
    hintCollaborator: 'O colaborador receberá 1 lembrete a cada 2 semanas.',
    hintLeader: 'O gestor receberá 1 lembrete a cada 2 semanas mais 2 dias.',
  },
  {
    value: 'mensal',
    label: 'Mensalmente',
    hintCollaborator: 'O colaborador receberá 1 lembrete por mês.',
    hintLeader: 'O gestor receberá 1 lembrete por mês mais 3 dias.',
  },
  {
    value: 'desabilitado',
    label: 'Desabilitar notificações para esse perfil',
    hintCollaborator: 'O colaborador não receberá nenhuma notificação de check-in.',
    hintLeader: 'O gestor não receberá nenhuma notificação sobre check-ins dos liderados.',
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
