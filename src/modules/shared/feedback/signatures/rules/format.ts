/**
 * `YYYY-MM-DD` → `DD/MM/YYYY` por texto, sem `Date` · data civil não tem fuso, e
 * passar por `new Date()` desloca um dia em quem está a oeste de UTC.
 */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

/** `Date` (campos locais) → `YYYY-MM-DD`. */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Dias corridos entre duas datas civis · em UTC pra horário de verão não comer um dia. */
export function daysBetween(fromIso: string, toIso: string): number {
  const toUtc = (iso: string) => {
    const [year, month, day] = iso.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toUtc(toIso) - toUtc(fromIso)) / 86_400_000);
}

/** "hoje", "há 1 dia", "há 12 dias". */
export function formatDaysAgo(days: number): string {
  if (days <= 0) return 'hoje';
  return days === 1 ? 'há 1 dia' : `há ${days} dias`;
}

/** Busca sem acento e sem caixa · "joao" acha "João". */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}
