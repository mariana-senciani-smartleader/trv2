import type { SurveyPulse } from '../types';

/**
 * `YYYY-MM-DD` → `DD/MM/YYYY` por texto, sem `Date` · data civil não tem fuso, e
 * passar por `new Date()` desloca um dia em quem está a oeste de UTC.
 */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

/** `Date` do DatePicker (meia-noite local) → `YYYY-MM-DD`, lendo os campos locais. */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** `YYYY-MM-DD` → `Date` à meia-noite local, pro DatePicker. */
export function fromIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Rótulo do pulso na coluna e no XLSX · o pulso aberto não tem fim ainda. */
export function formatPulsePeriod(pulse: SurveyPulse): string {
  const start = formatIsoDate(pulse.startsAt);
  return pulse.endsAt ? `${start} a ${formatIsoDate(pulse.endsAt)}` : `${start} · em andamento`;
}

/** Período inteiro de uma pesquisa em andamento · a opção "todos os pulsos" do seletor. */
export function formatOpenPeriod(startsAt: string): string {
  return `${formatIsoDate(startsAt)} - agora`;
}

/** Busca sem acento e sem caixa · "nao" acha "não", "SALÁRIO" acha "salário". */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Nome de arquivo em minúsculas com hífen, sem acento. */
export function slugForFile(value: string): string {
  return (
    normalizeSearchText(value)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'export'
  );
}
