/**
 * Registry de rotas · fonte única menu ↔ URL.
 *
 * O menu (SideMenu do @smartleader/ui) é chaveado por id (ex. módulo
 * `universidade-corporativa`, folha `uc-academias`). Este arquivo mapeia cada
 * id navegável para um slug de URL em inglês (termos compostos hifenizados) e
 * oferece o reverse lookup (URL → id) que o NavigationProvider usa pra derivar
 * `activeModuleId`/`activeSubNavId` a partir do `location`.
 *
 * Absorve o antigo `uc-studio-routes.ts`: as folhas da Universidade (no admin,
 * dentro do Treinamento) apontam pras rotas reais do Admin Studio (`/studio…`),
 * que o React Router serve via splat.
 *
 * Guardrail: `scripts/check-routes.mjs` garante que todo id selecionável dos
 * nav configs tem slug aqui.
 */
import type { NavItemData, SubMenuItem } from './types';

/** id de módulo top-level → slug de URL. */
export const MODULE_SLUGS: Record<string, string> = {
  inicio: 'home',
  reunioes: 'meetings',
  metas: 'goals',
  equipe: 'team',
  hierarquia: 'org-chart',
  feedback: 'feedback',
  desempenho: 'performance',
  potencial: 'potential',
  treinamento: 'training',
  'universidade-corporativa': 'studio',
  pesquisas: 'surveys',
  gamificacao: 'gamification',
  ouvidoria: 'speakup',
  smartboarding: 'onboarding',
  smartapps: 'smartapps',
  /* Setup não tem item no rail · a entrada é o item "Setup" do menu do avatar
     (src/components/layout/AppShellConnector.tsx). */
  setup: 'setup',
};

/**
 * Folhas do menu do Setup → slug. O menu é desenhado pelo próprio módulo
 * (`src/modules/admin/setup/menu.ts`), não pelo SideMenu, mas a URL continua
 * sendo a fonte de verdade · `SetupLeafId` obriga cada item do menu a ter slug.
 */
export const SETUP_SUB_SLUGS = {
  'setup-admins': 'admins',
  'setup-user-permissions': 'user-permissions',
  'setup-inactive-users': 'inactive-users',
  'setup-time-zone': 'time-zone',
  'setup-birthday-alert': 'birthday-alert',
  'setup-user-activity': 'user-activity',
  'setup-appearance': 'appearance',
  'setup-organization-defaults': 'organization-defaults',
  'setup-customize': 'customize',
  'setup-hierarchy-visibility': 'hierarchy-visibility',
  'setup-areas': 'areas',
  'setup-job-titles': 'job-titles',
  'setup-job-levels': 'job-levels',
  'setup-education': 'education',
  'setup-units': 'units',
  'setup-boards': 'boards',
  'setup-regions': 'regions',
  'setup-cells': 'cells',
  'setup-work-shifts': 'work-shifts',
  'setup-suggestions': 'suggestions',
  'setup-mission': 'mission',
  'setup-strategic-objectives': 'strategic-objectives',
  'setup-employee-results': 'employee-results',
  'setup-team-management': 'team-management',
  'setup-custom-fields': 'custom-fields',
  'setup-color-range': 'color-range',
  'setup-fiscal-year': 'fiscal-year',
  'setup-terms-of-use': 'terms-of-use',
  'setup-account-security': 'account-security',
  'setup-welcome-email': 'welcome-email',
} as const;

export type SetupLeafId = keyof typeof SETUP_SUB_SLUGS;

/**
 * parent (id de módulo top-level) → folha de submenu → slug de URL.
 * A folha vira o segundo segmento: `/${moduleSlug}/${leafSlug}`.
 * Slugs só precisam ser únicos dentro do mesmo parent (o reverse é escopado).
 */
export const SUB_SLUGS: Record<string, Record<string, string>> = {
  setup: SETUP_SUB_SLUGS,
  metas: {
    'metas-lista': 'list',
    'metas-ciclos': 'cycles',
    'metas-pendencias': 'pending',
    okrs: 'okrs',
  },
  equipe: {
    colaboradores: 'employees',
    hierarquia: 'org-chart',
    turnover: 'turnover',
    recrutamento: 'recruitment',
  },
  feedback: {
    'fb-overview': 'overview',
    'fb-engajamento': 'engagement',
    'fb-relatorios': 'reports',
    'fb-oferecidos': 'given',
    'fb-solicitados': 'requested',
    'fb-empresa': 'company',
    'fb-recebidos': 'received',
    'fb-respondidos': 'answered',
    assinaturas: 'subscriptions',
  },
  desempenho: {
    formularios: 'forms',
    avaliacoes: 'evaluations',
    'avaliacao-massa': 'mass-evaluation',
    'avaliacoes-expressas': 'express-evaluations',
    'ae-dashboard': 'express-dashboard',
    'ae-avaliacoes': 'express-list',
    'ae-pendentes': 'express-pending',
    'ae-automatizadas': 'express-automated',
    'ae-configuracoes': 'express-settings',
    pdi: 'pdi',
  },
  potencial: {
    matrizes: 'matrices',
    sucessao: 'succession',
  },
  treinamento: {
    'tr-overview': 'overview',
    'tr-relatorios': 'reports',
    turmas: 'classes',
    'tr-conteudos': 'contents',
    'tr-validacoes': 'validations',
    trilhas: 'tracks',
    'tr-reacao': 'reaction',
    'tr-eficacia': 'effectiveness',
    facilitador: 'facilitator',
    'universidade-corporativa': 'university',
  },
  gamificacao: {
    jornada: 'journey',
    'jornada-ciclos': 'journey-cycles',
    'jornada-moeda': 'currency',
    marketplace: 'marketplace',
  },
  ouvidoria: {
    'ouvidoria-resultados': 'results',
    'ouvidoria-tickets': 'tickets',
    'ouvidoria-config': 'settings',
  },
};

/** Módulo legado da Universidade Corporativa (item top-level `/studio`). */
const LEGACY_UC_MODULE_ID = 'universidade-corporativa';
/** No admin, o Treinamento virou a Universidade: as folhas abrem no Admin Studio. */
const STUDIO_MODULE_ID = 'treinamento';

/* --- Universidade Corporativa · rotas reais do Admin Studio ------------------
 * As folhas UC não seguem o padrão `/studio/${leaf}`: apontam pras rotas que o
 * StudioRouter já entende. `tab`/`sub` são contrato interno do studio (a hub
 * page lê o query) · mantidos em PT de propósito, fora do escopo do slug. */
export const UC_SUBNAV_ROUTES: Record<string, string> = {
  'tr-overview': '/studio',
  'tr-relatorios': '/studio?tab=resultados&sub=relatorios',
  'turmas': '/studio?tab=turmas',
  'tr-turmas-validacoes': '/studio?tab=turmas&sub=validacoes',
  'tr-conteudos': '/studio?tab=conteudos',
  'tr-validacoes': '/studio?tab=conteudos&sub=validacoes',
  'tr-categorias': '/studio?tab=conteudos&sub=categorias',
  'uc-configuracoes': '/studio?tab=configuracoes',
  'uc-universidade': '/studio',
  'uc-academias': '/studio?tab=academias',
  'uc-conteudos': '/studio/conteudos',
  'uc-trilhas': '/studio/trilhas',
  'trilhas': '/studio?tab=trilhas',
  'tr-reacao': '/studio?tab=avaliacoes&sub=reacao',
  'tr-eficacia': '/studio?tab=avaliacoes&sub=eficacia',
  'facilitador': '/studio?tab=facilitador',
  'uc-pessoas': '/studio/access',
  'uc-acesso': '/studio/access',
};

export const UC_DEFAULT_ROUTE = '/studio';

export function resolveUcStudioRoute(subNavId?: string | null): string {
  if (!subNavId) return UC_DEFAULT_ROUTE;
  return UC_SUBNAV_ROUTES[subNavId] ?? UC_DEFAULT_ROUTE;
}

/**
 * True quando a folha abre no Admin Studio. As `uc-*` abrem pra todos; as do
 * Treinamento (`tr-*`, turmas, trilhas, facilitador) só no admin · líder e
 * colaborador continuam no módulo Treinamento (`/training/…`).
 */
export function isStudioLeaf(parentId: string, leafId: string, profile?: string): boolean {
  if (parentId === LEGACY_UC_MODULE_ID) return true;
  if (parentId !== STUDIO_MODULE_ID || !(leafId in UC_SUBNAV_ROUTES)) return false;
  return leafId.startsWith('uc-') || profile === 'admin';
}

/** True quando a URL pertence ao Admin Studio (`/studio…`). */
export function isStudioPath(pathname: string): boolean {
  return pathname === '/studio' || pathname.startsWith('/studio/');
}

/** Deriva o submenu UC ativo a partir da rota do studio (deep links). */
export function resolveUcSubNavFromPath(pathname: string, search = ''): string {
  const params = new URLSearchParams(search);
  if (pathname === '/studio/access' || pathname === '/studio/access/') {
    return 'uc-acesso';
  }
  if (pathname === '/studio/conteudos' || pathname === '/studio/conteudos/') {
    return params.get('sub') === 'validacoes' ? 'tr-validacoes' : params.get('sub') === 'categorias' ? 'tr-categorias' : 'tr-conteudos';
  }
  if (pathname === '/studio/trilhas' || pathname === '/studio/trilhas/') {
    return 'trilhas';
  }
  /* Editor de curso · abre a partir de Conteúdos, então o menu segue nele. */
  if (/^\/studio\/course\/[^/]+\/?$/.test(pathname)) {
    return 'tr-conteudos';
  }
  const tab = params.get('tab');
  if (tab === 'trilhas') return 'trilhas';
  if (tab === 'avaliacoes') return params.get('sub') === 'eficacia' ? 'tr-eficacia' : 'tr-reacao';
  if (tab === 'facilitador') return 'facilitador';
  if (/\/analytics\/?$/.test(pathname)) return params.get('sub') === 'overview' ? 'tr-overview' : 'tr-relatorios';
  if (tab === 'relatorios' || params.get('sub') === 'relatorios') return 'tr-relatorios';
  if (tab === 'turmas') return params.get('sub') === 'validacoes' ? 'tr-turmas-validacoes' : 'turmas';
  if (tab === 'conteudos') return params.get('sub') === 'validacoes' ? 'tr-validacoes' : params.get('sub') === 'categorias' ? 'tr-categorias' : 'tr-conteudos';
  if (tab === 'configuracoes') return 'uc-configuracoes';
  if (tab === 'academias') return 'uc-academias';
  if (/^\/studio\/academy\/(?!studio-university)/.test(pathname)) return 'uc-academias';
  return pathname === '/studio' || pathname === '/studio/' ? 'tr-overview' : 'uc-universidade';
}

/** id de módulo top-level → path absoluto (`/home`, `/studio`, …). */
export function pathForModule(moduleId: string): string {
  const slug = MODULE_SLUGS[moduleId];
  return slug ? `/${slug}` : '/home';
}

/** (parent, folha) → path absoluto. Folhas do studio são especiais (ver `isStudioLeaf`). */
export function pathForSub(parentId: string, leafId: string, profile?: string): string {
  if (isStudioLeaf(parentId, leafId, profile)) {
    return resolveUcStudioRoute(leafId);
  }
  const parentSlug = MODULE_SLUGS[parentId];
  const leafSlug = SUB_SLUGS[parentId]?.[leafId];
  if (parentSlug && leafSlug) return `/${parentSlug}/${leafSlug}`;
  /* Folha desconhecida · cai no módulo pai (nunca deve acontecer · guardrail). */
  return parentSlug ? `/${parentSlug}` : '/home';
}

/** Primeiro leaf navegável de um submenu (depth-first · pula containers de grupo). */
function firstLeafId(items: SubMenuItem[]): string | null {
  for (const item of items) {
    if (item.children && item.children.length > 0) {
      const nested = firstLeafId(item.children);
      if (nested) return nested;
    } else {
      return item.id;
    }
  }
  return null;
}

/**
 * Path pro clique num item top-level do menu. Se o item tem submenu, assume o
 * primeiro leaf da lista · o root de um item com filhos geralmente não tem tela
 * própria. Sem submenu, vai pro path do próprio módulo.
 */
export function pathForNavItem(item: NavItemData, profile?: string): string {
  if (item.subMenu && item.subMenu.length > 0) {
    const leaf = firstLeafId(item.subMenu);
    if (leaf) return pathForSub(item.id, leaf, profile);
  }
  return pathForModule(item.id);
}

function moduleIdForSlug(slug: string): string | null {
  for (const id in MODULE_SLUGS) {
    if (MODULE_SLUGS[id] === slug) return id;
  }
  return null;
}

function leafIdForSlug(parentId: string, slug: string): string | null {
  const leaves = SUB_SLUGS[parentId];
  if (!leaves) return null;
  for (const id in leaves) {
    if (leaves[id] === slug) return id;
  }
  return null;
}

export interface ResolvedNav {
  activeModuleId: string;
  activeSubNavId: string | null;
}

/** URL → { activeModuleId, activeSubNavId } · reverse do menu (deep link + refresh). */
export function resolveNavFromPath(pathname: string, search = ''): ResolvedNav {
  if (isStudioPath(pathname)) {
    return {
      activeModuleId: STUDIO_MODULE_ID,
      activeSubNavId: resolveUcSubNavFromPath(pathname, search),
    };
  }
  const segments = pathname.split('/').filter(Boolean);
  const moduleId = segments[0] ? moduleIdForSlug(segments[0]) : null;
  if (!moduleId) {
    return { activeModuleId: 'inicio', activeSubNavId: null };
  }
  const leafId = segments[1] ? leafIdForSlug(moduleId, segments[1]) : null;
  return { activeModuleId: moduleId, activeSubNavId: leafId };
}
