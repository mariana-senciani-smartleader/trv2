/** Mapeia submenu da Universidade Corporativa (admin) → rota do Admin Studio. */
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

/** True quando a URL atual pertence ao Admin Studio (`/studio…`). */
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
