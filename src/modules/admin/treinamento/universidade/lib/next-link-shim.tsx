/**
 * Shim para `next/link` · renderiza <a> nativo. O Nutshell controla
 * navegacao via state local · Link aqui e usado raramente, principalmente
 * em deep-links pra share/external. Vite resolve `next/link` para este
 * arquivo via alias (vite.config.ts).
 */

import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';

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

const NextLink = forwardRef<HTMLAnchorElement, NextLinkProps>(function NextLink(
  { href, prefetch: _pf, replace: _rp, scroll: _sc, shallow: _sh, passHref: _pa, legacyBehavior: _lb, children, ...rest },
  ref,
) {
  void _pf; void _rp; void _sc; void _sh; void _pa; void _lb;

  const resolvedHref =
    typeof href === 'string' ? href : href.pathname ?? '#';

  return (
    <a ref={ref} href={resolvedHref} {...rest}>
      {children}
    </a>
  );
});

export default NextLink;
