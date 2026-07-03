/**
 * Shim para `next/navigation` · hooks de routing do Next.js mapeados pra
 * SPA reativa dentro do Nutshell. push/replace disparam `uc-navigate` e
 * popstate para re-render dos consumidores via useSyncExternalStore.
 */

import { useSyncExternalStore } from 'react';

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

export const UC_NAVIGATE_EVENT = 'uc-navigate';
export const NUTSHELL_NAVIGATE_HOME_EVENT = 'nutshell-navigate-home';

function readSearch(): string {
  if (typeof window === 'undefined') return '';
  return window.location.search;
}

function readPathname(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname;
}

function notifyNavigate(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(UC_NAVIGATE_EVENT));
}

function navigateToHref(href: string, replace = false): void {
  if (typeof window === 'undefined') return;
  if (replace) {
    window.history.replaceState({}, '', href);
  } else {
    window.history.pushState({}, '', href);
  }
  notifyNavigate();
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(UC_NAVIGATE_EVENT, callback);
  window.addEventListener('popstate', callback);
  return () => {
    window.removeEventListener(UC_NAVIGATE_EVENT, callback);
    window.removeEventListener('popstate', callback);
  };
}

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
  const search = useSyncExternalStore(subscribe, readSearch, () => '');
  return new URLSearchParams(search) as unknown as ReadonlyURLSearchParams;
}

export function usePathname(): string {
  return useSyncExternalStore(subscribe, readPathname, () => '/');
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
  return {
    push: (href: string) => navigateToHref(href, false),
    replace: (href: string) => navigateToHref(href, true),
    back: () => {
      if (typeof window !== 'undefined') window.history.back();
    },
    forward: () => {
      if (typeof window !== 'undefined') window.history.forward();
    },
    refresh: () => notifyNavigate(),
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
