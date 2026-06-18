import type { IconName } from '@smartleader/ui';

/* Opções de "Como você nos encontrou" (preview do form do candidato · step 2).
   Empresas usam favicon (via `domain`); origens que não são empresa usam um
   ícone (`icon`). A opção "Outro" é tratada à parte (revela um input). */
export interface ComoEncontrouOption {
  value: string;
  label: string;
  /** Empresa · domínio pra favicon (DuckDuckGo ip3). */
  domain?: string;
  /** Não-empresa · ícone do sml-ui. */
  icon?: IconName;
}

export const COMO_ENCONTROU_OPTIONS: ComoEncontrouOption[] = [
  { value: 'linkedin', label: 'LinkedIn', domain: 'linkedin.com' },
  { value: 'vagas', label: 'Vagas.com', domain: 'vagas.com.br' },
  { value: 'indeed', label: 'Indeed', domain: 'indeed.com' },
  { value: 'site-empresa', label: 'Site da empresa', icon: 'globe-01' },
  { value: 'indicacao', label: 'Indicação', icon: 'users-01' },
  { value: 'catho', label: 'Catho', domain: 'catho.com.br' },
  { value: 'gupy', label: 'Gupy', domain: 'gupy.io' },
  { value: 'infojobs', label: 'InfoJobs', domain: 'infojobs.com.br' },
  { value: 'universidade', label: 'Universidade/Faculdade', icon: 'graduation-hat-01' },
];

/* "Outro" · quando selecionado, revela um input pra digitar a origem. */
export const COMO_ENCONTROU_OUTRO: ComoEncontrouOption = {
  value: 'outro',
  label: 'Outro',
  icon: 'dots-horizontal',
};
