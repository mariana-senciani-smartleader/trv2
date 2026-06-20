import type { IconName } from '@smartleader/ui';

/* Data model do step 2 · Formulário de aplicação.
   Toda a tela é data-driven a partir de APLICACAO_SECTIONS · adicionar campo
   novo é só estender a interface, o INITIAL e a entrada do array.
   Phase A do plano · ver C:\Users\victo\.claude\plans\nesse-dropdown-de-idioma-parallel-minsky.md */

/* 3 estados que o admin escolhe por campo · controla o que o candidato vê. */
export type FieldRequirement = 'hidden' | 'optional' | 'required';

/* Chaves de cada campo configurável · usadas como keys do AplicacaoConfig
   e como `field` no setAplicacaoField. Camel case por consistência com o
   resto do NovaVagaState. */
export type AplicacaoFieldKey =
  | 'fotoPerfil'
  | 'dataNascimento'
  | 'cargoAtual'
  | 'ultimoSalario'
  | 'endereco'
  | 'estado'
  | 'contato'
  | 'expectativaSalarial'
  | 'sobreCandidato'
  | 'curriculo'
  | 'experiencia'
  | 'salarioExperiencia'
  | 'formacao'
  | 'certificacao'
  | 'dataExpiracaoCertificacao'
  | 'habilidades'
  | 'idiomas'
  | 'redesSociais'
  | 'comoEncontrou';

/* Persiste no NovaVagaState · cada chave aponta pra um dos 3 estados.
   `Record<AplicacaoFieldKey, FieldRequirement>` daria o mesmo resultado e
   menos linhas, mas a forma explícita ajuda a leitura e o autocomplete. */
export type AplicacaoConfig = Record<AplicacaoFieldKey, FieldRequirement>;

/* Default · todos `'optional'` · matches Figma 39:3796 (empty state com
   indicador azul "Opcional" em todos os campos). */
export const INITIAL_APLICACAO_CONFIG: AplicacaoConfig = {
  fotoPerfil: 'optional',
  dataNascimento: 'optional',
  cargoAtual: 'optional',
  ultimoSalario: 'optional',
  endereco: 'optional',
  estado: 'optional',
  contato: 'optional',
  expectativaSalarial: 'optional',
  sobreCandidato: 'optional',
  curriculo: 'optional',
  experiencia: 'optional',
  salarioExperiencia: 'optional',
  formacao: 'optional',
  certificacao: 'optional',
  dataExpiracaoCertificacao: 'optional',
  habilidades: 'optional',
  idiomas: 'optional',
  redesSociais: 'optional',
  comoEncontrou: 'optional',
};

/* Cada seção dirige tanto o accordion da config (esquerda) quanto a
   PreviewSection da direita. O `iconName` e o `tone` mantêm a mesma
   paleta do SectionCard usado no step 1 · familiar pro user. */
export interface AplicacaoSectionField {
  key: AplicacaoFieldKey;
  label: string;
}

export interface AplicacaoSection {
  id: string;
  title: string;
  subtitle: string;
  iconName: IconName;
  /* Tones aceitos pelo SectionCard local · 'brand' | 'success' | 'warning' | 'purple' | 'orange'. */
  tone: 'brand' | 'success' | 'warning' | 'purple' | 'orange';
  fields: AplicacaoSectionField[];
}

export const APLICACAO_SECTIONS: AplicacaoSection[] = [
  {
    id: 'informacoes-pessoais',
    title: 'Informações pessoais',
    subtitle: 'Dados básicos do candidato',
    iconName: 'user-01',
    tone: 'brand',
    fields: [
      { key: 'fotoPerfil', label: 'Foto de perfil' },
      { key: 'dataNascimento', label: 'Data de nascimento' },
      { key: 'cargoAtual', label: 'Cargo atual' },
      { key: 'ultimoSalario', label: 'Último salário' },
      { key: 'endereco', label: 'Endereço' },
      { key: 'estado', label: 'Estado' },
      { key: 'contato', label: 'Contato' },
      { key: 'expectativaSalarial', label: 'Expectativa salarial' },
      { key: 'sobreCandidato', label: 'Sobre o candidato' },
    ],
  },
  {
    id: 'anexos',
    title: 'Anexos',
    subtitle: 'Arquivos do candidato',
    iconName: 'paperclip',
    tone: 'success',
    fields: [
      { key: 'curriculo', label: 'Adicionar currículo' },
    ],
  },
  {
    id: 'experiencia',
    title: 'Experiência',
    subtitle: 'Histórico profissional',
    iconName: 'briefcase-01',
    tone: 'brand',
    fields: [
      { key: 'experiencia', label: 'Adicionar experiência' },
      { key: 'salarioExperiencia', label: 'Adicionar salário' },
    ],
  },
  {
    id: 'educacao',
    title: 'Educação',
    subtitle: 'Formação acadêmica',
    iconName: 'graduation-hat-02',
    tone: 'purple',
    fields: [
      { key: 'formacao', label: 'Adicionar formação' },
    ],
  },
  {
    id: 'certificacoes',
    title: 'Certificações',
    subtitle: 'Cursos e certificados',
    iconName: 'award-04',
    tone: 'orange',
    fields: [
      { key: 'certificacao', label: 'Adicionar certificação' },
      { key: 'dataExpiracaoCertificacao', label: 'Data de expiração' },
    ],
  },
  {
    id: 'habilidades',
    title: 'Habilidades',
    subtitle: 'Skills e competências',
    iconName: 'lightbulb-04',
    tone: 'warning',
    fields: [
      { key: 'habilidades', label: 'Adicionar habilidades' },
    ],
  },
  {
    id: 'idiomas',
    title: 'Idiomas',
    subtitle: 'Línguas que o candidato fala',
    iconName: 'globe-04',
    tone: 'success',
    fields: [
      { key: 'idiomas', label: 'Adicionar idiomas' },
    ],
  },
  {
    id: 'redes-sociais',
    title: 'Redes sociais',
    subtitle: 'Perfis online do candidato',
    iconName: 'share-04',
    tone: 'purple',
    fields: [
      { key: 'redesSociais', label: 'Adicionar redes sociais' },
    ],
  },
  {
    id: 'como-encontrou',
    title: 'Como você nos encontrou',
    subtitle: 'Canal de origem do candidato',
    iconName: 'compass-03',
    tone: 'brand',
    fields: [
      { key: 'comoEncontrou', label: 'Como encontrou a vaga' },
    ],
  },
];
