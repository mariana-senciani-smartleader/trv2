/** Mapeia submenu da Universidade Corporativa (admin) → rota do Admin Studio. */
export const UC_SUBNAV_ROUTES: Record<string, string> = {
  'uc-universidade': '/studio',
  'uc-academias': '/studio?tab=academias',
  'uc-conteudos': '/studio/conteudos',
  'uc-trilhas': '/studio/trilhas',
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
  if (pathname === '/studio/access' || pathname === '/studio/access/') {
    return 'uc-acesso';
  }
  if (pathname === '/studio/conteudos' || pathname === '/studio/conteudos/') {
    return 'uc-conteudos';
  }
  if (pathname === '/studio/trilhas' || pathname === '/studio/trilhas/') {
    return 'uc-trilhas';
  }
  const tab = new URLSearchParams(search).get('tab');
  if (tab === 'academias') return 'uc-academias';
  if (/^\/studio\/academy\/(?!studio-university)/.test(pathname)) return 'uc-academias';
  return 'uc-universidade';
}
