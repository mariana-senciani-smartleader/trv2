/**
 * Registry de rotas · fonte única menu ↔ URL.
 *
 * O menu (SideMenu do @smartleader/ui) é chaveado por id (ex. módulo
 * `universidade-corporativa`, folha `uc-academias`). Este arquivo mapeia cada
 * id navegável para um slug de URL em inglês (termos compostos hifenizados) e
 * oferece o reverse lookup (URL → id) que o NavigationProvider usa pra derivar
 * `activeModuleId`/`activeSubNavId` a partir do `location`.
 *
 * Absorve o antigo `uc-studio-routes.ts`: as folhas da Universidade Corporativa
 * apontam pras rotas reais do Admin Studio (`/studio…`), que o React Router
 * serve via splat.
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
  /* Setup não tem item no rail · a entrada é o item "Configurações" do menu do
     avatar (src/components/layout/AppShellConnector.tsx). */
  setup: 'setup',
};

/**
 * parent (id de módulo top-level) → folha de submenu → slug de URL.
 * A folha vira o segundo segmento: `/${moduleSlug}/${leafSlug}`.
 * Slugs só precisam ser únicos dentro do mesmo parent (o reverse é escopado).
 */
export const SUB_SLUGS: Record<string, Record<string, string>> = {
  /* Setup não tem item no rail · o menu "Configurações Gerais" é renderizado pelo
     próprio módulo (src/modules/admin/setup/nav.ts), mas a URL continua sendo a
     fonte de verdade e cada folha tem slug aqui. */
  setup: {
    'setup-admins': 'admins',
    'setup-user-permissions': 'user-permissions',
    'setup-inactive-users': 'inactive-users',
    'setup-timezone': 'timezone',
    'setup-birthday-alert': 'birthday-alert',
    'setup-user-activity': 'user-activity',
    'setup-appearance': 'appearance',
    'setup-org-defaults': 'org-defaults',
    'setup-customize': 'customize',
    'setup-hierarchy-view': 'hierarchy-view',
    'setup-areas': 'areas',
    'setup-positions': 'positions',
    'setup-position-levels': 'position-levels',
    'setup-units': 'units',
    'setup-boards': 'boards',
    'setup-regions': 'regions',
  },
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

const UC_MODULE_ID = 'universidade-corporativa';

/* --- Universidade Corporativa · rotas reais do Admin Studio ------------------
 * As folhas UC não seguem o padrão `/studio/${leaf}`: apontam pras rotas que o
 * StudioRouter já entende. `tab=conteudos|pessoas` é contrato interno do studio
 * (a hub page lê o query) · mantido em PT de propósito, fora do escopo do slug. */
export const UC_SUBNAV_ROUTES: Record<string, string> = {
  'uc-academias': '/studio',
  'uc-conteudos': '/studio?tab=conteudos',
  'uc-pessoas': '/studio?tab=pessoas',
  'uc-acesso': '/studio/access',
};

export const UC_DEFAULT_ROUTE = '/studio';

/** True quando a URL pertence ao Admin Studio (`/studio…`). */
export function isStudioPath(pathname: string): boolean {
  return pathname === '/studio' || pathname.startsWith('/studio/');
}

/** Deriva o submenu UC ativo a partir da rota do studio (deep links). */
export function resolveUcSubNavFromPath(pathname: string, search = ''): string {
  if (pathname === '/studio/access' || pathname === '/studio/access/') {
    return 'uc-acesso';
  }
  const tab = new URLSearchParams(search).get('tab');
  if (tab === 'conteudos') return 'uc-conteudos';
  if (tab === 'pessoas') return 'uc-pessoas';
  return 'uc-academias';
}

/** id de módulo top-level → path absoluto (`/home`, `/studio`, …). */
export function pathForModule(moduleId: string): string {
  const slug = MODULE_SLUGS[moduleId];
  return slug ? `/${slug}` : '/home';
}

/** (parent, folha) → path absoluto. UC é especial (rotas do studio). */
export function pathForSub(parentId: string, leafId: string): string {
  if (parentId === UC_MODULE_ID) {
    return UC_SUBNAV_ROUTES[leafId] ?? UC_DEFAULT_ROUTE;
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
export function pathForNavItem(item: NavItemData): string {
  if (item.subMenu && item.subMenu.length > 0) {
    const leaf = firstLeafId(item.subMenu);
    if (leaf) return pathForSub(item.id, leaf);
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
      activeModuleId: UC_MODULE_ID,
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
