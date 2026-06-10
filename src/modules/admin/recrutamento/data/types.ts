export type JobStatus = 'ativa' | 'encerrada' | 'rascunho' | 'congelada';

export type JobType = 'interno' | 'externo' | 'interno-externo' | 'nao-publicada';

export type JobContract =
  | 'clt-efetivo'
  | 'clt-temporario'
  | 'pj'
  | 'freelancer'
  | 'cooperado'
  | 'estagio'
  | 'jovem-aprendiz'
  | 'autonomo'
  | 'temporario';

export interface Job {
  id: string;
  title: string;
  department: string;
  type: JobType;
  contract: JobContract;
  status: JobStatus;
  openedAt: string;
  closedAt: string | null;
  applicants: number;
  externalLink: string;
  internalLink: string;
}

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  ativa: 'Ativa',
  encerrada: 'Encerrada',
  rascunho: 'Em rascunho',
  congelada: 'Congelada',
};

export const JOB_TYPE_LABEL: Record<JobType, string> = {
  interno: 'Interna',
  externo: 'Externa',
  'interno-externo': 'Interna / Externa',
  'nao-publicada': 'Não publicada',
};

export const JOB_CONTRACT_LABEL: Record<JobContract, string> = {
  'clt-efetivo': 'CLT (Efetivo)',
  'clt-temporario': 'CLT (Temporário)',
  pj: 'PJ (Pessoa Jurídica)',
  freelancer: 'Freelancer',
  cooperado: 'Cooperado',
  estagio: 'Estágio',
  'jovem-aprendiz': 'Jovem aprendiz',
  autonomo: 'Autônomo',
  temporario: 'Temporário',
};
