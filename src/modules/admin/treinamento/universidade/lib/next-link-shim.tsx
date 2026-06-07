/**
 * Shim para `next/link` · intercepta links internos do studio para SPA
 * navigation sem reload. href="/" dispara volta ao Inicio do Nutshell.
 */

import { forwardRef, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { NUTSHELL_NAVIGATE_HOME_EVENT } from './next-navigation-shim';

export interface NextLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string | { pathname?: string; query?: Record<string, string> };
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  passHref?: boolean;
  legacyBehavior?: boolean;
  children?: ReactNode;
}

function resolveHref(href: NextLinkProps['href']): string {
  if (typeof href === 'string') return href;
  const pathname = href.pathname ?? '/';
  if (!href.query || Object.keys(href.query).length === 0) return pathname;
  const sp = new URLSearchParams(href.query);
  const qs = sp.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

function isInternalHref(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//');
}

function spaNavigate(href: string, replace = false): void {
  if (typeof window === 'undefined') return;
  if (href === '/' || href === '') {
    window.dispatchEvent(new Event(NUTSHELL_NAVIGATE_HOME_EVENT));
    return;
  }
  if (replace) {
    window.history.replaceState({}, '', href);
  } else {
    window.history.pushState({}, '', href);
  }
  window.dispatchEvent(new Event('uc-navigate'));
}

const NextLink = forwardRef<HTMLAnchorElement, NextLinkProps>(function NextLink(
  { href, prefetch: _pf, replace, scroll: _sc, shallow: _sh, passHref: _pa, legacyBehavior: _lb, onClick, children, ...rest },
  ref,
) {
  void _pf; void _sc; void _sh; void _pa; void _lb;

  const resolvedHref = resolveHref(href);
  const internal = isInternalHref(resolvedHref);

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (!internal) return;
    e.preventDefault();
    spaNavigate(resolvedHref, !!replace);
  }

  return (
    <a ref={ref} href={resolvedHref} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
});

export default NextLink;
