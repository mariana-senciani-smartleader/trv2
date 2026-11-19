/**
 * Mensagens personalizadas de e-mail, uma por tipo de aniversário.
 *
 * Mock em memória, como o resto da tela. As três mensagens existem sempre
 * (`Record` por `AnniversaryTypeKey`), independente dos toggles de Tipos de
 * Aniversário · o admin pode escrever a mensagem antes de ligar o tipo.
 */
import type { SiaVariable } from '@smartleader/ui';
import type { AnniversaryTypeKey } from './settings';

/** Chave de placeholder · serializa como `{key}` no assunto e no corpo. */
export type EmailVariableKey =
  | 'name'
  | 'team'
  | 'company_tenure'
  | 'job_role'
  | 'job_role_tenure';

const NAME: SiaVariable = { key: 'name', label: 'Nome', description: 'Nome do aniversariante' };
const TEAM: SiaVariable = { key: 'team', label: 'Equipe', description: 'Equipe do aniversariante' };
const COMPANY_TENURE: SiaVariable = {
  key: 'company_tenure',
  label: 'Tempo de casa',
  description: 'Ex. 3 anos',
};
const JOB_ROLE: SiaVariable = { key: 'job_role', label: 'Cargo', description: 'Cargo atual' };
const JOB_ROLE_TENURE: SiaVariable = {
  key: 'job_role_tenure',
  label: 'Tempo de cargo',
  description: 'Ex. 8 meses',
};

/** Variáveis disponíveis por tipo · a ordem é a ordem dos chips na UI. */
export const EMAIL_VARIABLES: Record<AnniversaryTypeKey, readonly SiaVariable[]> = {
  birthday: [NAME, TEAM],
  company: [NAME, COMPANY_TENURE, TEAM],
  role: [NAME, JOB_ROLE, JOB_ROLE_TENURE, TEAM],
};

/** Cabeçalho do painel de cada tipo · o "quando dispara" que a aba não conta. */
export interface EmailHeading {
  title: string;
  description: string;
}

export const EMAIL_HEADINGS: Record<AnniversaryTypeKey, EmailHeading> = {
  birthday: {
    title: 'E-mail de aniversário',
    description: 'Enviado no dia do aniversário de nascimento da pessoa.',
  },
  company: {
    title: 'E-mail de tempo de casa',
    description: 'Enviado no aniversário de entrada na empresa.',
  },
  role: {
    title: 'E-mail de tempo de cargo',
    description: 'Enviado no aniversário de entrada no cargo atual.',
  },
};

export interface EmailMessage {
  subject: string;
  /** Corpo em HTML · formato `html` do SiaTextEditor. */
  body: string;
}

export type EmailMessages = Record<AnniversaryTypeKey, EmailMessage>;

/**
 * Variável no formato que o `SiaTextEditor` reconhece como chip.
 *
 * O corpo padrão **precisa** vir assim: token escrito como texto puro entra no
 * editor como texto comum, e a tela acabava mostrando dois visuais pra mesma
 * coisa (texto cru no padrão, chip no que o usuário insere). O `parseHTML` do nó
 * casa por `span[data-sia-variable]`, então este é o contrato.
 */
const chip = (key: EmailVariableKey): string =>
  `<span data-sia-variable="${key}">{${key}}</span>`;

/* O assunto segue com token em texto puro · é um Input, não rich text, e quem
   destaca ali é o preview (VariableText). */
export const DEFAULT_EMAIL_MESSAGES: EmailMessages = {
  birthday: {
    subject: 'Hoje é aniversário de {name}!',
    body:
      `<p>A equipe ${chip('team')} deseja um feliz aniversário para ${chip('name')}.</p>` +
      '<p>Passe lá para dar os parabéns.</p>',
  },
  company: {
    subject: '{name} completa {company_tenure} de casa hoje',
    body:
      `<p>Hoje ${chip('name')} completa ${chip('company_tenure')} de Smartleader.</p>` +
      `<p>A equipe ${chip('team')} agradece a caminhada até aqui.</p>`,
  },
  role: {
    subject: '{name} comemora {job_role_tenure} como {job_role}',
    body:
      `<p>Hoje ${chip('name')} completa ${chip('job_role_tenure')} no cargo de ${chip('job_role')}.</p>` +
      `<p>Parabéns da equipe ${chip('team')}.</p>`,
  },
};
