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
