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
    hintLeader: 'O líder receberá 1 lembrete por semana mais 1 dia.',
  },
  {
    value: 'quinzenal',
    label: 'Quinzenalmente',
    hintCollaborator: 'O colaborador receberá 1 lembrete a cada 2 semanas.',
    hintLeader: 'O líder receberá 1 lembrete a cada 2 semanas mais 2 dias.',
  },
  {
    value: 'mensal',
    label: 'Mensalmente',
    hintCollaborator: 'O colaborador receberá 1 lembrete por mês.',
    hintLeader: 'O líder receberá 1 lembrete por mês mais 3 dias.',
  },
  {
    value: 'desabilitado',
    label: 'Desabilitar notificações para esse perfil',
    hintCollaborator: 'O colaborador não receberá nenhuma notificação de check-in.',
    hintLeader: 'O líder não receberá nenhuma notificação sobre check-ins dos liderados.',
  },
];

export const DEFAULT_FREQUENCY: Frequency = 'semanal';

export function frequencyLabel(freq: Frequency): string {
  return FREQUENCY_OPTIONS.find(o => o.value === freq)?.label ?? freq;
}
