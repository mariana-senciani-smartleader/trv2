import type { Job, JobType, JobContract } from './types';
import type { NovaVagaState } from '../hooks/useNovaVagaForm';
import { MOCK_WORKFLOWS, DEFAULT_WORKFLOW_NOTIFICATIONS } from './workflows';
import type { TipoPublicacao } from './publicacao';
import { AREA_OPTIONS } from './nova-vaga-options';

/* Hidratação da edição de vaga (Figma 139-18728). O `Job` da listagem só carrega
   ~5 campos reais · o form da vaga tem 50+. Como tudo no módulo é mock, usamos
   uma vaga completa fixa (todas as 5 abas preenchidas e editáveis) e sobrepomos
   os campos reais do job clicado pra a edição parecer conectada à linha. Mock de
   sessão · a edição NÃO persiste de volta na listagem (mesmo padrão do publicar). */

/* Departamento (label do Job) → value de AREA_OPTIONS. Departamentos sem área
   equivalente (Gestão, Segurança) caem no fallback (área da fixture). */
const DEPARTMENT_TO_AREA: Record<string, string> = {
  Tecnologia: 'tecnologia',
  Design: 'design',
  Marketing: 'marketing',
  'Recursos Humanos': 'rh',
  Vendas: 'vendas',
  Operações: 'operacoes',
  Financeiro: 'financeiro',
  'Customer Success': 'customer-success',
};

/* JobType (listagem) → TipoPublicacao (Step 5). */
const JOB_TYPE_TO_PUBLICACAO: Record<JobType, TipoPublicacao> = {
  interno: 'interna',
  externo: 'externa',
  'interno-externo': 'externa-interna',
  'nao-publicada': 'externa',
};

/* Vaga completa mocada · base de hidratação da edição. */
export const MOCK_VAGA_COMPLETA: NovaVagaState = {
  // Step 1 · Informações básicas
  title: 'Product Designer Sênior',
  area: 'design',
  level: 'senior',
  schooling: 'superior',
  openedAt: '2026-05-02',
  closedAt: '2026-06-30',
  language: 'pt',

  // Step 1 · Localização
  address: 'Al. Rio Negro, 503 · Alphaville, Barueri · SP',
  modalidade: 'hibrido',
  daysInOffice: '3',
  negotiableDays: true,

  // Step 1 · Contrato
  contractType: 'clt-efetivo',
  period: 'integral',
  workingHours: 'comercial',
  currency: 'BRL',
  salary: '12.000,00',
  salaryToBeDiscussed: false,

  // Step 1 · Descrição
  description:
    'Buscamos um(a) Product Designer Sênior para liderar a experiência de ponta a ponta dos nossos produtos, da pesquisa à entrega. Você vai trabalhar próximo de Produto e Engenharia, evoluir o Design System e elevar a régua de qualidade das interfaces.',

  // Step 1 · Confidencialidade
  confidencialidade: {
    ocultarLogo: false,
    ocultarNome: false,
    ocultarSalario: false,
    ocultarEndereco: false,
    adicionarDicaLocalizacao: false,
    dicaLocalizacao: '',
  },

  // Step 2 · Formulário de aplicação · mix de hidden/optional/required
  aplicacao: {
    fotoPerfil: 'optional',
    dataNascimento: 'optional',
    cargoAtual: 'required',
    ultimoSalario: 'hidden',
    endereco: 'optional',
    estado: 'optional',
    contato: 'required',
    expectativaSalarial: 'optional',
    sobreCandidato: 'optional',
    curriculo: 'required',
    experiencia: 'required',
    salarioExperiencia: 'hidden',
    formacao: 'optional',
    certificacao: 'optional',
    dataExpiracaoCertificacao: 'hidden',
    habilidades: 'required',
    idiomas: 'optional',
    redesSociais: 'optional',
    comoEncontrou: 'optional',
  },

  // Step 3 · Workflow · clona o "Product Designer Sr" (sem mutar o mock global)
  workflow: {
    ...MOCK_WORKFLOWS[0],
    stages: MOCK_WORKFLOWS[0].stages.map((s) => ({ ...s })),
    notifications: { ...DEFAULT_WORKFLOW_NOTIFICATIONS },
  },

  // Step 4 · Facilitadores · colaboradores mock (colab-001..150) com etapas
  facilitadores: [
    { colaboradorId: 'colab-001', etapas: ['triagem', 'entrevista-gestor'] },
    { colaboradorId: 'colab-002', etapas: ['bate-papo-rh', 'teste-tecnico'] },
    { colaboradorId: 'colab-003', etapas: ['oferta-final'] },
  ],

  // Step 5 · Publicação · externa + algumas plataformas habilitadas
  publicacao: {
    tipo: 'externa',
    plataformas: ['google', 'linkedin', 'glassdoor'],
  },
};

/* Monta o estado inicial da edição a partir do job clicado · sobrepõe os campos
   reais do job sobre a fixture completa. */
export function buildEditState(job: Job): NovaVagaState {
  return {
    ...MOCK_VAGA_COMPLETA,
    title: job.title,
    area: DEPARTMENT_TO_AREA[job.department] ?? MOCK_VAGA_COMPLETA.area,
    contractType: job.contract,
    openedAt: job.openedAt,
    closedAt: job.closedAt ?? '',
    publicacao: {
      ...MOCK_VAGA_COMPLETA.publicacao,
      tipo: JOB_TYPE_TO_PUBLICACAO[job.type],
    },
  };
}

/* TipoPublicacao (Step 5) → JobType (listagem) · inverso do JOB_TYPE_TO_PUBLICACAO. */
const PUBLICACAO_TO_JOB_TYPE: Record<TipoPublicacao, JobType> = {
  externa: 'externo',
  interna: 'interno',
  'externa-interna': 'interno-externo',
};

const externalLink = (id: string) =>
  `https://carreira.smartleader.com.br/vaga/${id}`;
const internalLink = (id: string) => `https://app.smartleader.com.br/vagas/${id}`;

/* Monta o Job da listagem ao publicar uma vaga · inverso do buildEditState.
   Área (value) → label de departamento, publicacao.tipo → JobType, contrato cai
   em CLT efetivo se vazio, abertura usa hoje se não preenchida. Status 'ativa'
   (recém-publicada) · 0 candidatos · links derivados do id. */
export function buildJobFromState(state: NovaVagaState): Job {
  const id = `vaga-${Date.now()}`;
  const department =
    AREA_OPTIONS.find((a) => a.value === state.area)?.label ?? 'Geral';
  const openedAt = state.openedAt || new Date().toISOString().slice(0, 10);
  return {
    id,
    title: state.title.trim(),
    department,
    type: PUBLICACAO_TO_JOB_TYPE[state.publicacao.tipo],
    contract: (state.contractType || 'clt-efetivo') as JobContract,
    status: 'ativa',
    openedAt,
    closedAt: state.closedAt || null,
    applicants: 0,
    externalLink: externalLink(id),
    internalLink: internalLink(id),
  };
}
