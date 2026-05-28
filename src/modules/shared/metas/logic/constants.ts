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

export const KR_UNITS = [
  '%',
  'R$',
  'U$',
  'Unidades',
  'Pontos',
  'Horas',
  'Dias',
  'Leads',
  'Clientes',
  'Vendas',
  'Contratos',
  'NPS',
  'Kg',
] as const;

export type KrUnit = string;

export const MAX_ACTIVE_CYCLES = 2;
export const KR_HISTORY_PREVIEW_LIMIT = 5;
