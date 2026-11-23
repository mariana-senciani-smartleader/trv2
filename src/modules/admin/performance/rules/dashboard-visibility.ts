/**
 * Controle de visualização da dashboard de avaliações (task 86ac49jh7) ·
 * TypeScript puro, zero React (invariante 17).
 *
 * O admin decide, por perfil, quais blocos da dashboard (a tela que abre ao
 * clicar numa avaliação) cada perfil vê. Mesma lógica da configuração por perfil
 * dos relatórios de avaliações do Smartleader atual: bloco com sub-itens, e
 * sub-item só aparece se o bloco estiver visível.
 */
import type { ProfileRole } from '../../../../contexts/ProfileContext';

/** Perfis configuráveis · os três do card (administrador, gestor, colaborador). */
export type DashboardProfile = 'admin' | 'leader' | 'collaborator';

export const DASHBOARD_PROFILES: readonly DashboardProfile[] = ['admin', 'leader', 'collaborator'];

export const DASHBOARD_PROFILE_LABELS: Record<DashboardProfile, string> = {
  admin: 'Administrador',
  leader: 'Gestor',
  collaborator: 'Colaborador',
};

export function parseDashboardProfile(value: string): DashboardProfile | undefined {
  return DASHBOARD_PROFILES.find((profile) => profile === value);
}

/** Como o bloco aparece na dashboard de um perfil. */
export interface BlockView {
  label: string;
  description: string;
}

/** Visões do bloco por perfil · perfil ausente = o bloco não existe na dashboard dele. */
export type BlockViews = Partial<Record<DashboardProfile, BlockView>>;

export interface DashboardBlockItem {
  id: string;
  views: BlockViews;
}

export interface DashboardBlock extends DashboardBlockItem {
  items?: readonly DashboardBlockItem[];
  /**
   * Sem chave própria: o bloco é só o agrupador e cada item se liga sozinho. O
   * bloco aparece enquanto algum item estiver visível · com todos desligados, sai
   * da dashboard. Para blocos de peças independentes (cartões de indicadores, a
   * linha do Andamento), onde "ocultar tudo de uma vez" não é a escolha que o
   * admin quer fazer.
   */
  itemsOnly?: boolean;
  /**
   * Fora da dashboard · o bloco controla a aba Avaliado do acompanhamento, então
   * existe para o perfil mesmo quando ele não vê a dashboard (o colaborador na Massa).
   */
  outsideDashboard?: boolean;
}

/** Bloco igual nas três visões. */
function sameForAll(label: string, description: string): BlockViews {
  return {
    admin: { label, description },
    leader: { label, description },
    collaborator: { label, description },
  };
}

const GROUP_HINT = 'Escolha quais aparecem; com todos desligados, o bloco some.';

/**
 * Blocos da dashboard, na ordem da tela, com o recorte de cada perfil (ref.:
 * `DashboardTab.vue` do ng-app). O admin vê o ciclo inteiro, o gestor vê a
 * equipe dele e o colaborador vê só o que é dele. Ritmo do ciclo, Calibração e
 * Desligados no ciclo são só do admin; Pendências no ciclo é de quem não é admin;
 * o Progresso detalhado vira "Meu progresso" na visão do colaborador.
 */
export const DASHBOARD_BLOCKS: readonly DashboardBlock[] = [
  {
    id: 'indicators',
    itemsOnly: true,
    views: {
      admin: { label: 'Indicadores', description: `Cartões do topo da dashboard, com os números do ciclo inteiro. ${GROUP_HINT}` },
      leader: { label: 'Indicadores', description: `Cartões do topo da dashboard, com os números da equipe do gestor. ${GROUP_HINT}` },
      collaborator: { label: 'Indicadores', description: `Cartões do topo da dashboard, com os números das avaliações do colaborador. ${GROUP_HINT}` },
    },
    items: [
      {
        id: 'indicators.evaluated',
        views: {
          admin: { label: 'Total de avaliados', description: 'Exibe quantas pessoas são avaliadas no ciclo' },
          leader: { label: 'Total de avaliados', description: 'Exibe quantas pessoas da equipe são avaliadas no ciclo' },
          collaborator: { label: 'Total de avaliados', description: 'Exibe quantas pessoas o colaborador avalia no ciclo' },
        },
      },
      {
        id: 'indicators.finished',
        views: {
          admin: { label: 'Avaliações finalizadas', description: 'Exibe quanto do ciclo já foi concluído' },
          leader: { label: 'Avaliações finalizadas', description: 'Exibe quanto das avaliações da equipe já foi concluído' },
          collaborator: { label: 'Avaliações finalizadas', description: 'Exibe quanto das avaliações dele o colaborador já concluiu' },
        },
      },
      {
        id: 'indicators.pending',
        views: {
          admin: { label: 'Pendentes', description: 'Exibe as avaliações que ainda não chegaram à etapa final do ciclo' },
          leader: { label: 'Pendentes', description: 'Exibe as avaliações da equipe que ainda precisam ser concluídas' },
          collaborator: { label: 'Pendentes', description: 'Exibe as avaliações que ainda dependem do colaborador' },
        },
      },
      {
        id: 'indicators.days-remaining',
        views: sameForAll('Dias restantes', 'Exibe quanto tempo falta para o encerramento do ciclo'),
      },
      {
        id: 'indicators.average',
        views: {
          admin: { label: 'Percentual médio', description: 'Exibe a média dos resultados finais consolidados do ciclo' },
          leader: { label: 'Percentual médio', description: 'Exibe a média dos resultados finais consolidados da equipe' },
          collaborator: { label: 'Percentual médio', description: 'Exibe a média dos resultados finais já consolidados que o colaborador pode ver' },
        },
      },
      {
        id: 'indicators.competences',
        views: {
          admin: { label: 'Resultado de competências', description: 'Exibe a média dos resultados por competência do ciclo e a variação em relação ao ciclo anterior' },
          leader: { label: 'Resultado de competências', description: 'Exibe a média dos resultados por competência da equipe e a variação em relação ao ciclo anterior' },
          collaborator: { label: 'Resultado de competências', description: 'Exibe a média dos resultados por competência que o colaborador pode ver' },
        },
      },
      {
        id: 'indicators.behaviors',
        views: {
          admin: { label: 'Resultado comportamental', description: 'Exibe a média dos resultados por comportamento do ciclo e a variação em relação ao ciclo anterior' },
          leader: { label: 'Resultado comportamental', description: 'Exibe a média dos resultados por comportamento da equipe e a variação em relação ao ciclo anterior' },
          collaborator: { label: 'Resultado comportamental', description: 'Exibe a média dos resultados por comportamento que o colaborador pode ver' },
        },
      },
    ],
  },
  {
    id: 'cycle-progress',
    itemsOnly: true,
    views: {
      admin: { label: 'Andamento do ciclo', description: `Linha com o gráfico das avaliações e o ritmo do prazo. ${GROUP_HINT}` },
      leader: { label: 'Andamento do ciclo', description: `Linha com o gráfico das avaliações e as pendências no ciclo. ${GROUP_HINT}` },
      collaborator: { label: 'Andamento do ciclo', description: `Linha com o gráfico das avaliações e as pendências no ciclo. ${GROUP_HINT}` },
    },
    items: [
      {
        id: 'cycle-progress.status',
        views: {
          admin: { label: 'Avaliações do ciclo', description: 'Exibe o gráfico de avaliações finalizadas, em progresso e não iniciadas do ciclo' },
          leader: { label: 'Avaliações do ciclo', description: 'Exibe o gráfico de avaliações finalizadas, em progresso e não iniciadas da equipe' },
          collaborator: { label: 'Avaliações do ciclo', description: 'Exibe o gráfico de avaliações finalizadas, em progresso e não iniciadas do colaborador' },
        },
      },
      {
        id: 'cycle-progress.pace',
        views: { admin: { label: 'Ritmo do ciclo', description: 'Compara o prazo decorrido com as avaliações finalizadas' } },
      },
      {
        id: 'cycle-progress.pending-actions',
        views: {
          leader: { label: 'Pendências no ciclo', description: 'Lista as avaliações que o gestor e a equipe ainda precisam concluir' },
          collaborator: { label: 'Pendências no ciclo', description: 'Lista as avaliações que o colaborador ainda precisa concluir' },
        },
      },
    ],
  },
  {
    id: 'step-progress',
    views: sameForAll('Progresso por etapa', 'Exibe o progresso das avaliações em cada etapa do ciclo'),
  },
  {
    id: 'detailed-progress',
    views: {
      admin: { label: 'Progresso detalhado', description: 'Exibe a tabela de progresso por avaliador, cargo, área e demais recortes' },
      leader: { label: 'Progresso detalhado', description: 'Exibe a tabela de progresso do gestor e da equipe dele' },
      collaborator: { label: 'Meu progresso', description: 'Exibe a tabela de progresso das avaliações do colaborador' },
    },
  },
  {
    id: 'cycle-history',
    views: {
      admin: { label: 'Histórico entre ciclos', description: 'Compara o ciclo atual com ciclos finalizados escolhidos, com os filtros aplicados' },
      leader: { label: 'Histórico entre ciclos', description: 'Compara o ciclo atual da equipe com ciclos finalizados escolhidos' },
    },
  },
  {
    id: 'segment-comparison',
    views: {
      admin: {
        label: 'Comparativo entre segmentos',
        description: 'Ranking dos grupos de uma dimensão (área, cargo, líder...) e o segmento filtrado contra a média da empresa',
      },
    },
  },
  {
    id: 'calibration',
    views: { admin: { label: 'Mapa de notas por avaliador', description: 'Exibe a distribuição das notas dadas por cada avaliador, comparada à média do ciclo' } },
  },
  {
    id: 'terminated',
    views: { admin: { label: 'Desligados no ciclo', description: 'Exibe as pessoas desligadas que ainda constam no ciclo' } },
  },
  /* Notas da aba Avaliado · o admin sempre vê, então o bloco é só do gestor e do colaborador. */
  {
    id: 'evaluated-tab',
    itemsOnly: true,
    outsideDashboard: true,
    views: {
      leader: { label: 'Aba Avaliado', description: 'Notas que o gestor vê na aba Avaliado do acompanhamento, fora da dashboard. Escolha quais aparecem.' },
      collaborator: { label: 'Aba Avaliado', description: 'Notas que o colaborador vê na aba Avaliado do acompanhamento. Escolha quais aparecem.' },
    },
    items: [
      {
        id: 'evaluated-tab.final',
        views: {
          leader: { label: 'Nota final', description: 'Exibe a Nota Final, a Escala e a Porcentagem de cada pessoa avaliada, e os filtros por nota e escala' },
          collaborator: { label: 'Nota final', description: 'Exibe a própria Nota Final, a Escala e a Porcentagem, e os filtros por nota e escala' },
        },
      },
      {
        id: 'evaluated-tab.by-evaluator',
        views: {
          leader: { label: 'Nota de cada avaliador', description: 'Exibe, no detalhe do avaliado, a nota que cada avaliador deu' },
          collaborator: { label: 'Nota de cada avaliador', description: 'Exibe, no detalhe, a nota que cada avaliador deu ao colaborador' },
        },
      },
    ],
  },
];

/** Visibilidade por id (bloco ou sub-item) · ausente = visível. */
export type BlockVisibility = Readonly<Record<string, boolean>>;

export type DashboardVisibilityConfig = Readonly<Record<DashboardProfile, BlockVisibility>>;

/** Sem configuração salva, todo perfil vê tudo · é o comportamento de hoje. */
export const DEFAULT_DASHBOARD_VISIBILITY: DashboardVisibilityConfig = {
  admin: {},
  leader: {},
  collaborator: {},
};

function availableTo(item: DashboardBlockItem, profile: DashboardProfile): boolean {
  return item.views[profile] !== undefined;
}

/**
 * O que o módulo tem de dado (dashboard único de Formal e Massa). Bloco cujo dado
 * o módulo não tem não aparece, nem vazio, nem no controle de visualização.
 */
export interface DashboardCapabilities {
  /** Workflow com mais de uma etapa · Progresso por etapa. */
  steps: boolean;
  /** Desligamento de avaliador e avaliado · Desligados no ciclo. */
  terminated: boolean;
  /** Filtro que recorta a dashboard · Comparativo entre segmentos (US-06). */
  segments: boolean;
  /** Aba Avaliado com notas configuráveis por perfil · Aba Avaliado. */
  evaluatedTab: boolean;
  /** Perfis que abrem a dashboard do módulo · os demais só veem os blocos de fora dela. */
  dashboardProfiles: readonly DashboardProfile[];
}

/** Módulo com todos os dados · padrão do controle de visualização. */
export const ALL_CAPABILITIES: DashboardCapabilities = {
  steps: true,
  terminated: true,
  segments: true,
  evaluatedTab: true,
  dashboardProfiles: DASHBOARD_PROFILES,
};

type BlockCapability = 'steps' | 'terminated' | 'segments' | 'evaluatedTab';

/** Blocos que dependem de um dado do módulo · os demais existem em qualquer módulo. */
const BLOCK_CAPABILITY: Readonly<Record<string, BlockCapability>> = {
  'step-progress': 'steps',
  terminated: 'terminated',
  'segment-comparison': 'segments',
  'evaluated-tab': 'evaluatedTab',
};

/** O módulo tem o dado de que o bloco (ou o bloco pai do sub-item) precisa? */
export function moduleHasBlock(capabilities: DashboardCapabilities, id: string): boolean {
  const [blockId] = id.split('.');
  const needed = BLOCK_CAPABILITY[blockId];
  return needed === undefined || capabilities[needed];
}

/** Item resolvido na visão de um perfil · o que a configuração desse perfil lista. */
export interface ProfileBlockItem extends BlockView {
  id: string;
}

export interface ProfileBlock extends ProfileBlockItem {
  items: ProfileBlockItem[];
  itemsOnly: boolean;
}

function resolve(item: DashboardBlockItem, profile: DashboardProfile): ProfileBlockItem[] {
  const view = item.views[profile];
  return view ? [{ id: item.id, ...view }] : [];
}

/** Blocos (e sub-itens) que existem na dashboard do perfil, com o rótulo da visão dele. */
export function blocksForProfile(
  profile: DashboardProfile,
  capabilities: DashboardCapabilities = ALL_CAPABILITIES,
): ProfileBlock[] {
  const seesDashboard = capabilities.dashboardProfiles.includes(profile);
  return DASHBOARD_BLOCKS.filter(
    (block) => moduleHasBlock(capabilities, block.id) && (seesDashboard || block.outsideDashboard === true),
  ).flatMap((block) =>
    resolve(block, profile).map((resolved) => ({
      ...resolved,
      items: (block.items ?? []).flatMap((item) => resolve(item, profile)),
      itemsOnly: block.itemsOnly ?? false,
    })),
  );
}

/** Chave ligada na configuração · sem olhar o bloco pai. */
export function isToggledOn(visibility: BlockVisibility, id: string): boolean {
  return visibility[id] ?? true;
}

/**
 * O bloco (ou sub-item) aparece na dashboard do perfil? Sub-item depende do bloco
 * pai: com o bloco oculto, nenhum item dele aparece, seja qual for a chave dele.
 * Bloco `itemsOnly` não tem chave: aparece enquanto algum item estiver visível.
 */
export function isBlockVisible(config: DashboardVisibilityConfig, profile: DashboardProfile, id: string): boolean {
  const [blockId] = id.split('.');
  const block = DASHBOARD_BLOCKS.find((candidate) => candidate.id === blockId);
  if (!block || !availableTo(block, profile)) return false;
  const visibility = config[profile];
  if (block.itemsOnly) {
    if (id === block.id) {
      return (block.items ?? []).some((item) => availableTo(item, profile) && isToggledOn(visibility, item.id));
    }
  } else if (!isToggledOn(visibility, block.id)) {
    return false;
  }
  if (id === block.id) return true;
  const item = block.items?.find((candidate) => candidate.id === id);
  return !!item && availableTo(item, profile) && isToggledOn(visibility, id);
}

export function setBlockVisibility(
  config: DashboardVisibilityConfig,
  profile: DashboardProfile,
  id: string,
  visible: boolean,
): DashboardVisibilityConfig {
  return { ...config, [profile]: { ...config[profile], [id]: visible } };
}

/** Ids que o perfil NÃO vê, na ordem da dashboard · payload da telemetria. */
export function hiddenBlockIds(config: DashboardVisibilityConfig, profile: DashboardProfile): string[] {
  return blocksForProfile(profile)
    .flatMap((block) => [block.id, ...(block.items ?? []).map((item) => item.id)])
    .filter((id) => !isBlockVisible(config, profile, id));
}

/** Perfis cuja dashboard muda entre as duas configurações. */
export function changedProfiles(saved: DashboardVisibilityConfig, draft: DashboardVisibilityConfig): DashboardProfile[] {
  return DASHBOARD_PROFILES.filter(
    (profile) => hiddenBlockIds(saved, profile).join() !== hiddenBlockIds(draft, profile).join(),
  );
}

export function sameVisibility(a: DashboardVisibilityConfig, b: DashboardVisibilityConfig): boolean {
  return changedProfiles(a, b).length === 0;
}

/** Perfis com algo a configurar no módulo · na Massa, o colaborador só pela Aba Avaliado. */
export function configurableProfiles(capabilities: DashboardCapabilities = ALL_CAPABILITIES): DashboardProfile[] {
  return DASHBOARD_PROFILES.filter((profile) => blocksForProfile(profile, capabilities).length > 0);
}

/** O que o perfil vê na aba Avaliado · admin e superadmin veem tudo, os demais seguem a configuração. */
export function evaluatedTabAccess(config: DashboardVisibilityConfig, profile: ProfileRole): { final: boolean; byEvaluator: boolean } {
  if (profile === 'admin' || profile === 'superadmin') return { final: true, byEvaluator: true };
  return {
    final: isBlockVisible(config, profile, 'evaluated-tab.final'),
    byEvaluator: isBlockVisible(config, profile, 'evaluated-tab.by-evaluator'),
  };
}

/** Módulo dono da configuração · Formal e Massa têm padrões globais separados. */
export type DashboardModule = 'formal' | 'mass';

/** Cenário 3 do card: só o administrador (e o superadmin) configura a visibilidade da dashboard. */
export function canConfigureDashboard(profile: ProfileRole): boolean {
  return profile === 'admin' || profile === 'superadmin';
}

/** Evento de produto ao salvar (DoD do card) · leva ids de bloco, nunca dado pessoal. */
export interface DashboardVisibilitySavedEvent {
  name: 'performance.dashboard_visibility.saved';
  module: DashboardModule;
  /** `null` no padrão global do módulo; o id quando é a exceção de uma avaliação. */
  evaluationId: string | null;
  changedProfiles: DashboardProfile[];
  hiddenBlockIds: Record<DashboardProfile, string[]>;
}

export function buildSavedEvent(
  module: DashboardModule,
  evaluationId: string | null,
  saved: DashboardVisibilityConfig,
  draft: DashboardVisibilityConfig,
): DashboardVisibilitySavedEvent {
  return {
    name: 'performance.dashboard_visibility.saved',
    module,
    evaluationId,
    changedProfiles: changedProfiles(saved, draft),
    hiddenBlockIds: {
      admin: hiddenBlockIds(draft, 'admin'),
      leader: hiddenBlockIds(draft, 'leader'),
      collaborator: hiddenBlockIds(draft, 'collaborator'),
    },
  };
}
