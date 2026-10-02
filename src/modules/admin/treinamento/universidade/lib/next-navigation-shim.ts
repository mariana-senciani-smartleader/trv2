/**
 * Shim para `next/navigation` · hooks de routing do Next.js mapeados pro
 * React Router. Depois da migração de roteamento (ADR 006), o React Router é a
 * única fonte de histórico · este shim é um adaptador fino sobre
 * `useNavigate`/`useLocation`/`useSearchParams`, sem `window.history` nem
 * eventos custom.
 */

import { useLocation, useNavigate, useSearchParams as useRouterSearchParams } from 'react-router';

export interface ReadonlyURLSearchParams {
  get(name: string): string | null;
  getAll(name: string): string[];
  has(name: string): boolean;
  forEach(callback: (value: string, key: string) => void): void;
  entries(): IterableIterator<[string, string]>;
  keys(): IterableIterator<string>;
  values(): IterableIterator<string>;
  toString(): string;
  [Symbol.iterator](): IterableIterator<[string, string]>;
}

/** Evento legado · mantido pra compat com quem ainda escuta a navegação do UC. */
export const UC_NAVIGATE_EVENT = 'uc-navigate';
/** Disparado pelos links do studio que apontam pra "/" · StudioRouter escuta e
 *  volta pro Início do Nutshell (`navigateTo('inicio')` → `/home`). */
export const NUTSHELL_NAVIGATE_HOME_EVENT = 'nutshell-navigate-home';

export function parseRouteParams(pathname: string): Record<string, string> {
  const academyAnalytics = pathname.match(/^\/studio\/academy\/([^/]+)\/analytics\/?$/);
  if (academyAnalytics) return { id: academyAnalytics[1] };

  const academy = pathname.match(/^\/studio\/academy\/([^/]+)\/?$/);
  if (academy) return { id: academy[1] };

  const preview = pathname.match(/^\/studio\/preview\/([^/]+)\/?$/);
  if (preview) return { id: preview[1] };

  const trilha = pathname.match(/^\/trilhas\/([^/]+)\/?$/);
  if (trilha) return { id: trilha[1] };

  return {};
}

export function useSearchParams(): ReadonlyURLSearchParams {
  const [searchParams] = useRouterSearchParams();
  return searchParams as unknown as ReadonlyURLSearchParams;
}

export function usePathname(): string {
  return useLocation().pathname;
}

export interface NavigateOptions {
  scroll?: boolean;
}

export interface PrefetchOptions {
  kind?: 'auto' | 'full' | 'temporary';
}

export interface AppRouterInstance {
  push(href: string, options?: NavigateOptions): void;
  replace(href: string, options?: NavigateOptions): void;
  back(): void;
  forward(): void;
  refresh(): void;
  prefetch(href: string, options?: PrefetchOptions): void;
}

export function useRouter(): AppRouterInstance {
  const navigate = useNavigate();
  return {
    push: (href: string) => navigate(href),
    replace: (href: string) => navigate(href, { replace: true }),
    back: () => navigate(-1),
    forward: () => navigate(1),
    refresh: () => {},
    prefetch: () => {},
  };
}

export function useParams<T = Record<string, string | string[]>>(): T {
  const pathname = usePathname();
  return parseRouteParams(pathname) as T;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- href faz parte da assinatura do shim de next/navigation.redirect(href); nao usado porque o shim so lanca
export const redirect = (_href: string): never => {
  throw new Error('[next-navigation-shim] redirect() nao implementado no Nutshell · use state local');
};

export const notFound = (): never => {
  throw new Error('[next-navigation-shim] notFound() nao implementado no Nutshell');
};
