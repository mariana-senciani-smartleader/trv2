import type { EmployeeSort, TurnoverEmployee } from '../types';
import { reasonShortLabel } from './reasons';

/** Linhas por página da "Tabela de usuários" (legado: `per_page: 10`). */
export const EMPLOYEES_PAGE_SIZE = 10;

/** Busca sem acento e sem caixa · "joao" acha "João". */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * "Buscar por nome, documento ou email" · documento compara só os dígitos,
 * então "123.456.789-00" e "12345678900" acham a mesma pessoa.
 */
export function matchesEmployeeSearch(employee: TurnoverEmployee, query: string): boolean {
  const q = normalizeSearchText(query);
  if (!q) return true;
  const digits = q.replace(/\D/g, '');
  return (
    normalizeSearchText(employee.name).includes(q) ||
    employee.email.toLowerCase().includes(q) ||
    (digits.length > 0 && employee.document.includes(digits))
  );
}

/** Partes da lotação, na ordem da coluna · a Área primeiro, o resto embaixo. */
const ALLOCATION_PARTS = [
  { key: 'subsidiary', label: 'Unidade' },
  { key: 'board', label: 'Diretoria' },
  { key: 'sectional', label: 'Regional' },
  { key: 'cell', label: 'Célula' },
] as const;

export interface AllocationLines {
  /** Área · "-" quando a pessoa não tem. */
  primary: string;
  /** Unidade, Diretoria, Regional e Célula preenchidas, separadas por "·" · vazio quando nenhuma. */
  secondary: string;
  /** Tudo com rótulo ("Área: TI · Unidade: São Paulo"), pro hover da célula. */
  detail: string;
}

/**
 * Lotação em duas linhas, como o cargo embaixo do nome · substitui as cinco
 * colunas do legado (Área, Unidade, Diretoria, Regional, Célula), que não
 * cabiam na tela (review de DS do PR #100). Só entra o que está preenchido.
 */
export function allocationLines(employee: TurnoverEmployee): AllocationLines {
  const rest = ALLOCATION_PARTS.flatMap(({ key, label }) => {
    const value = employee[key];
    return value ? [{ label, value }] : [];
  });
  const labeled = [
    ...(employee.department ? [`Área: ${employee.department}`] : []),
    ...rest.map(({ label, value }) => `${label}: ${value}`),
  ];
  return {
    primary: employee.department ?? '-',
    secondary: rest.map(({ value }) => value).join(' · '),
    detail: labeled.join(' · '),
  };
}

/** Valor comparável de cada coluna ordenável · vazio vai para o fim. */
function sortValue(employee: TurnoverEmployee, key: EmployeeSort['key']): string {
  switch (key) {
    case 'name':
      return employee.name;
    case 'reason':
      return reasonShortLabel(employee.reasonId);
    case 'exitDate':
      return employee.exitDate ?? '';
    case 'entryDate':
      return employee.entryDate;
    case 'allocation':
      /* Pela Área e, empatando, pelo resto da lotação. */
      return [employee.department, ...ALLOCATION_PARTS.map(({ key: part }) => employee[part])]
        .filter(Boolean)
        .join(' ');
  }
}

/** Ordena uma cópia · datas ISO ordenam como texto; vazio fica sempre no fim. */
export function sortEmployees(
  employees: readonly TurnoverEmployee[],
  sort: EmployeeSort | null,
): TurnoverEmployee[] {
  const list = [...employees];
  if (!sort) return list;
  const factor = sort.direction === 'asc' ? 1 : -1;
  return list.sort((a, b) => {
    const va = sortValue(a, sort.key);
    const vb = sortValue(b, sort.key);
    if (!va && vb) return 1;
    if (va && !vb) return -1;
    return va.localeCompare(vb, 'pt-BR', { sensitivity: 'base' }) * factor;
  });
}

/** `YYYY-MM-DD` → `DD/MM/YYYY` por texto, sem `Date` (data civil não tem fuso). */
export function formatIsoDate(iso: string | undefined): string {
  if (!iso) return '';
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

/** Iniciais do avatar · primeira letra do primeiro e do último nome. */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
}
