export const SECTORS = [
  'Marketing',
  'Financeiro',
  'Comercial',
  'Operações',
  'Recursos Humanos',
  'Tecnologia',
  'Produto',
  'CS',
  'Suporte',
  'Outro',
] as const;

export type Sector = (typeof SECTORS)[number];

export const KR_UNITS = ['%', 'R$', 'U$', 'UN', 'Kg', 'dias', 'horas', 'min', 'bugs'] as const;

export type KrUnit = (typeof KR_UNITS)[number];

export const MAX_ACTIVE_CYCLES = 2;
export const KR_HISTORY_PREVIEW_LIMIT = 5;
