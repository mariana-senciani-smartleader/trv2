import type { IconName } from '@smartleader/ui';
import type { ConfidenceLevel, KeyResult, KrConfidence } from '../types';
import { justificationContentError } from './justification';

/** Teto da justificativa. O campo trava no limite (`maxLength`) e o `CharCounter`
 *  do DS sinaliza a aproximação: âmbar a partir de 85% (425) e vermelho ao atingir
 *  os 500. Mesmo padrão do contador do aceite de metas. */
export const CONFIDENCE_JUSTIFICATION_MAX = 500;

export interface ConfidenceOption {
  value: ConfidenceLevel;
  /** Rótulo único · serve pro dropdown e pra pill do card (mesma palavra em todo lugar). */
  label: string;
  /** Nome canônico do `Icon` do DS · a cor vem do contexto, não daqui. */
  icon: IconName;
  /** Frase de apoio no dropdown · traduz o nível em expectativa de entrega. */
  hint: string;
}

/** Fonte única de ícone/rótulo dos três níveis · mudar aqui reflete em dropdown,
 *  pill do card e bloco do detalhe. Escalonamento visual verde → âmbar → vermelho. */
export const CONFIDENCE_OPTIONS: readonly ConfidenceOption[] = [
  {
    value: 'high',
    label: 'Confiança alta',
    icon: 'check-circle',
    hint: 'A meta será atingida no ritmo atual.',
  },
  {
    value: 'medium',
    label: 'Confiança média',
    icon: 'alert-circle',
    hint: 'A meta é atingível, mas depende de ajustes no ritmo.',
  },
  {
    value: 'low',
    label: 'Confiança baixa',
    icon: 'alert-triangle',
    hint: 'A meta está em risco e precisa de ação do gestor.',
  },
];

export function confidenceOption(level: ConfidenceLevel): ConfidenceOption {
  // O array cobre os três valores do union · o fallback existe só pro type narrowing.
  return CONFIDENCE_OPTIONS.find(o => o.value === level) ?? CONFIDENCE_OPTIONS[0];
}

export function confidenceLabel(level: ConfidenceLevel): string {
  return confidenceOption(level).label;
}

/** Confiança VIGENTE do KR · o log é mantido com o mais recente primeiro. É essa
 *  que vira pill no card; as anteriores só aparecem no histórico do detalhe. */
export function latestConfidence(kr: Pick<KeyResult, 'confidenceLog'>): KrConfidence | undefined {
  return kr.confidenceLog?.[0];
}

/** Config global da feature (Admin · Configurações). Desligada, o botão "Nível de
 *  confiança" some do detalhe do KR e as pills somem dos cards. */
export interface ConfidenceSettings {
  enabled: boolean;
  /** Sem justificativa preenchida o Salvar fica travado. */
  justificationRequired: boolean;
  /**
   * Exige CONTEÚDO mínimo na justificativa, não só que ela exista · mínimo de letras
   * e limite de letras iguais em sequência (ver `logic/justification.ts`).
   *
   * Depende de `justificationRequired`: sem justificativa obrigatória não há o que
   * ter conteúdo mínimo, e por isso o controle só aparece com ela ligada.
   */
  justificationMinimum: boolean;
  /** Persistência · com a feature DESLIGADA, o último nível declarado continua
   *  aparecendo (card e detalhe), congelado: não dá pra declarar nem editar. Sem
   *  isso, desligar esconde tudo. Só faz diferença quando `enabled` é false. */
  persistWhenDisabled: boolean;
}

export const DEFAULT_CONFIDENCE_SETTINGS: ConfidenceSettings = {
  enabled: true,
  justificationRequired: false,
  justificationMinimum: false,
  persistWhenDisabled: false,
};

/**
 * A confiança aparece na interface? Ligada, sim. Desligada, só com a persistência
 * ativa · e aí é leitura congelada (quem edita é `canSetConfidence`, que exige
 * `enabled`). Um lugar só pra regra não divergir entre card e detalhe.
 */
export function isConfidenceVisible(settings: ConfidenceSettings): boolean {
  return settings.enabled || settings.persistWhenDisabled;
}

/**
 * Por que a justificativa não pode ser salva? `null` = pode. Uma função só pra
 * regra ficar num lugar (o modal usa pra travar o Salvar e pra mensagem do campo).
 *
 * O estouro do teto é rede de segurança: o campo tem `maxLength`, então digitando
 * não se passa dos 500 · só um valor herdado (vindo do backend antes do limite,
 * por exemplo) chegaria acima.
 */
export function rejectJustificationReason(
  justification: string,
  required: boolean,
  minimum = false,
): string | null {
  const text = justification.trim();
  if (required && text === '') return 'Justificativa obrigatória.';
  if (justification.length > CONFIDENCE_JUSTIFICATION_MAX) {
    const over = justification.length - CONFIDENCE_JUSTIFICATION_MAX;
    return `Limite excedido em ${over} ${over === 1 ? 'caractere' : 'caracteres'}.`;
  }
  /* Conteúdo mínimo por ÚLTIMO · o campo vazio já foi respondido acima com a mensagem
     de obrigatoriedade, que é mais direta que "faltam 10 letras" para quem não digitou
     nada. E só quando ligado: sem a config, o comportamento é o de antes. */
  if (minimum && text !== '') return justificationContentError(justification);
  return null;
}
