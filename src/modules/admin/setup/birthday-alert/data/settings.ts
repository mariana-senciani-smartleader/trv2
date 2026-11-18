/**
 * Estado, opções e copy fixa do Alerta para Aniversariantes.
 *
 * Mock · a tela ainda não fala com o backend do Setup. Os defaults reproduzem
 * a configuração da tela legada: aviso ligado, meio-dia, três canais, escopo
 * por unidade e os três tipos de aniversário habilitados.
 */

export type AudienceScope = 'company' | 'team' | 'unit';

export type ChannelKey = 'wall' | 'push' | 'email';

export type AnniversaryTypeKey = 'birthday' | 'company' | 'role';

export interface BirthdayAlertsSettings {
  /** 'yes' | 'no' · o Select devolve string. */
  enabled: string;
  /** Hora cheia no fuso da empresa (ex. '12:00'). */
  time: string;
  channels: Record<ChannelKey, boolean>;
  highlightOnWall: boolean;
  audience: AudienceScope;
  types: Record<AnniversaryTypeKey, boolean>;
  customMessages: boolean;
}

export const DEFAULT_SETTINGS: BirthdayAlertsSettings = {
  enabled: 'yes',
  time: '12:00',
  channels: { wall: true, push: true, email: true },
  highlightOnWall: false,
  audience: 'unit',
  types: { birthday: true, company: true, role: true },
  customMessages: false,
};

export const ENABLED_OPTIONS = [
  { value: 'yes', label: 'Sim' },
  { value: 'no', label: 'Não' },
];

/** Horas cheias · 00:00h a 23:00h. */
export const TIME_OPTIONS = Array.from({ length: 24 }, (_, hour) => {
  const value = `${String(hour).padStart(2, '0')}:00`;
  return { value, label: `${value}h` };
});

/** Fuso definido em Configurações Gerais · Fuso Horário. */
export const COMPANY_TIMEZONE = 'GMT -03:00 America/Sao_Paulo';

export const CHANNEL_FIELDS: { key: ChannelKey; label: string }[] = [
  { key: 'wall', label: 'Alertar com publicação no mural' },
  { key: 'push', label: 'Alertar com notificação Push' },
  { key: 'email', label: 'Alertar com e-mail' },
];

export const AUDIENCE_OPTIONS: { value: AudienceScope; label: string }[] = [
  { value: 'company', label: 'Toda a empresa' },
  { value: 'team', label: 'Membros da mesma equipe (sob o mesmo líder)' },
  { value: 'unit', label: 'Mesma Unidade' },
];

export const ANNIVERSARY_TYPE_FIELDS: { key: AnniversaryTypeKey; label: string }[] = [
  { key: 'birthday', label: 'Aniversário (data de nascimento)' },
  { key: 'company', label: 'Tempo de casa (aniversário de empresa)' },
  { key: 'role', label: 'Tempo de cargo' },
];
