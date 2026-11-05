const DAY_MS = 1000 * 60 * 60 * 24;

export function getInitials(name?: string | null): string {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('') || '?';
}

/** Comprimento máx. do Nome do KR exibido na árvore antes de truncar com "…". */
export const KR_TITLE_MAX_DISPLAY = 50;

/**
 * Trunca por contagem de caracteres, anexando "…" quando excede `max`. Usado pra
 * fixar a elipse do Nome do KR em +50 chars (independente da largura). O nome
 * completo continua disponível via tooltip (atributo `title`).
 */
export function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function formatCompact(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) {
    const v = n / 1_000_000;
    return `${Number.isInteger(v) ? v : Number(v.toFixed(1))}M`;
  }
  if (abs >= 1_000) {
    const v = n / 1_000;
    return `${Number.isInteger(v) ? v : Number(v.toFixed(1))}K`;
  }
  return String(n);
}

/**
 * Número por extenso em pt-BR (separador de milhar, sem arredondar). Diferente de
 * `formatCompact`, que abrevia (120,5K): onde o ponto é CONFERIR se as parcelas
 * fecham com o total (distribuição de metas entre sub-KRs), abreviar esconde
 * justamente a diferença que se quer enxergar.
 */
export function formatNumberBR(n: number): string {
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

export function formatKrValue(current: number, target: number, unit?: string): string {
  if (unit === '%') return `${Math.round(current)}/${Math.round(target)}%`;
  const unitSuffix = unit ? ` ${unit}` : '';
  return `${formatCompact(current)} / ${formatCompact(target)}${unitSuffix}`;
}

export function daysSince(iso: string | undefined, now: Date = new Date()): number {
  if (!iso) return Infinity;
  const last = new Date(iso);
  return Math.floor((now.getTime() - last.getTime()) / DAY_MS);
}

export function formatDateBR(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR');
}
