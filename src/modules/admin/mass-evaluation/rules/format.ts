/* Datas do módulo trafegam como ISO `YYYY-MM-DD` · o DatePicker do DS trabalha
   com `Date`, então a conversão fica concentrada aqui. */

export function formatDate(iso: string | null): string {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function isoToDate(iso: string | null): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function dateToIso(date: Date | null): string | null {
  if (!date) return null;
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function todayIso(): string {
  return dateToIso(new Date()) ?? '';
}

/** "1 ano e 1 mês" · formato da coluna "Tempo de empresa" da produção. */
export function formatTenure(admissionIso: string, now: Date = new Date()): string {
  const admission = isoToDate(admissionIso);
  if (!admission) return '-';
  let months =
    (now.getFullYear() - admission.getFullYear()) * 12 + (now.getMonth() - admission.getMonth());
  if (now.getDate() < admission.getDate()) months -= 1;
  if (months < 1) return 'Menos de 1 mês';
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yearsLabel = years === 1 ? '1 ano' : `${years} anos`;
  const monthsLabel = rest === 1 ? '1 mês' : `${rest} meses`;
  if (years === 0) return monthsLabel;
  if (rest === 0) return yearsLabel;
  return `${yearsLabel} e ${monthsLabel}`;
}
