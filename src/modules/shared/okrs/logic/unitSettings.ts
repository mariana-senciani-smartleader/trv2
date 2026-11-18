import type { KrEditRole } from './visibility';
import type { ConfidenceSettings } from './confidence';
import type { NotificationSettings } from './settings';
import { DEFAULT_CONFIDENCE_SETTINGS } from './confidence';
import { DEFAULT_NOTIFICATION_SETTINGS } from './settings';
import { KR_EDIT_ROLES } from './visibility';

/**
 * Configurações que uma UNIDADE pode ter próprias.
 *
 * O Administrador da conta define o padrão; o **Administrador comum** sobrescreve para
 * a unidade dele. Herança e não cópia: unidade que nunca foi tocada segue o padrão
 * automaticamente, então mudar o padrão alcança quem não se pronunciou · com cópia na
 * criação, mudar o padrão não chegaria a ninguém e o Admin da conta perderia o leme.
 *
 * ⚠️ **A semana do ciclo não está aqui, de propósito.** Ela é o eixo da Saúde do Ciclo,
 * que mede a média de OKRs organizacionais e é um só · duas unidades com semanas
 * diferentes fariam o mesmo "S7" apontar para períodos diferentes conforme quem olha.
 *
 * Consequência aceita (decisão do PO, 15/09/2026): como a semana é também o dia da
 * cobrança de check-in, esse dia é da CONTA e não da unidade. Houve uma versão em que
 * os dois foram separados justamente para o dia poder ser local · voltou atrás porque
 * duas perguntas parecidas na mesma tela custavam mais que a flexibilidade.
 */
export interface UnitSettings {
  notifications: NotificationSettings;
  confidence: ConfidenceSettings;
  krEditRoles: KrEditRole[];
  orgStatusVisible: boolean;
}

/** Padrão da conta · o que vale para toda unidade que não se pronunciou. */
export const DEFAULT_UNIT_SETTINGS: UnitSettings = {
  notifications: DEFAULT_NOTIFICATION_SETTINGS,
  confidence: DEFAULT_CONFIDENCE_SETTINGS,
  krEditRoles: [...KR_EDIT_ROLES],
  orgStatusVisible: true,
};

/** Override de uma unidade · só os campos que ela decidiu ter próprios. */
export type UnitSettingsOverrides = Record<string, Partial<UnitSettings>>;

/**
 * O que VALE para uma unidade · padrão da conta com o override por cima.
 *
 * Mescla rasa de propósito: o override guarda o objeto inteiro de cada configuração
 * (`notifications`, `confidence`), não campo a campo. Mesclar fundo faria a unidade
 * herdar metade de uma configuração e definir a outra, e ninguém conseguiria dizer
 * olhando a tela de qual nível cada valor veio.
 */
export function resolveUnitSettings(
  account: UnitSettings,
  overrides: UnitSettingsOverrides,
  unit: string | null,
): UnitSettings {
  if (!unit) return account;
  const own = overrides[unit];
  if (!own) return account;
  return { ...account, ...own };
}

/** A unidade tem alguma configuração própria? · usado pra dizer na tela que ela
 *  deixou de seguir o padrão da conta. */
export function unitHasOwnSettings(
  overrides: UnitSettingsOverrides,
  unit: string | null,
): boolean {
  if (!unit) return false;
  const own = overrides[unit];
  return !!own && Object.keys(own).length > 0;
}
