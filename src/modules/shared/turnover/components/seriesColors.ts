import type { StatusSeriesKey } from '../types';

/**
 * Cor de cada contagem · tons claros (300), os mesmos matizes e quase os
 * mesmos valores do legado (pedido do Victor em 08/10/2026: "cor muito forte").
 *
 * Trade-off registrado: no validador da skill dataviz o par verde/vermelho 300
 * fica igual para deuteranopia (ΔE 2,4) e abaixo de 3:1 no fundo claro. O que
 * segura a leitura é a codificação secundária · toda barra tem o número
 * escrito, a legenda nomeia as séries e a ordem é fixa (Entradas antes de Saídas).
 */
export const SERIES_COLORS: Record<StatusSeriesKey, string> = {
  active: 'var(--sl-brand-300)',
  entries: 'var(--sl-success-300)',
  exits: 'var(--sl-error-300)',
};

/** Barras de "Inativações por tipo" · mesmo azul claro de Ativos. */
export const REASON_BAR_COLOR = 'var(--sl-brand-300)';
