/**
 * Shim para `next/navigation` · hooks de routing do Next.js mapeados pra
 * stubs SPA compativeis. O Nutshell nao tem URL routing por hora (usa
 * NavigationContext interno) · entao searchParams/router viram no-ops
 * sensatos pra nao quebrar codigo migrado do sml_uc.
 */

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

/* Le da URL real do window · permite deep-link `?academy=foo` continuar
   funcionando, mas mudancas via router.push nao re-disparam o hook (SPA
   nao reage a History API sem listener · ok pra MVP). */
function readParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

export function useSearchParams(): ReadonlyURLSearchParams {
  return readParams() as unknown as ReadonlyURLSearchParams;
}

export function usePathname(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname;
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
  /* No-op router · push/replace atualizam a URL via history mas nao re-renderizam
     nada (o modulo Universidade controla view via state local). Suficiente
     pra evitar crash em codigo migrado. options (scroll, etc) sao ignorados. */
  return {
    push: (href: string) => {
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', href);
      }
    },
    replace: (href: string) => {
      if (typeof window !== 'undefined') {
        window.history.replaceState({}, '', href);
      }
    },
    back: () => {
      if (typeof window !== 'undefined') window.history.back();
    },
    forward: () => {
      if (typeof window !== 'undefined') window.history.forward();
    },
    refresh: () => {},
    prefetch: () => {},
  };
}

export function useParams<T = Record<string, string | string[]>>(): T {
  return {} as T;
}

export const redirect = (_href: string): never => {
  throw new Error('[next-navigation-shim] redirect() nao implementado no Nutshell · use state local');
};

export const notFound = (): never => {
  throw new Error('[next-navigation-shim] notFound() nao implementado no Nutshell');
};
