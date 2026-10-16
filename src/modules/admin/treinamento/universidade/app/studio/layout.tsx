/* Layout do Studio · preenche o slot do AppShell sem deixar o fundo claro
   do Nutshell vazar embaixo (overflow no `_content` pai). */

import { usePathname } from 'next/navigation'

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === '/studio' || pathname === '/studio/' || pathname.startsWith('/studio/conteudos') || /^\/studio\/academy\/[^/]+\/analytics\/?$/.test(pathname)) {
    return <div style={{ minWidth: 0, color: 'var(--sl-text-primary)' }}>{children}</div>
  }
  return (
    <div
      className="bg-[#0a0a0f] text-gray-100"
      style={{
        /* Cancela o padding de `_content` do AppShell (32px) pra o Studio
           preencher o slot edge-to-edge. */
        margin: "calc(-1 * var(--sl-spacing-4xl))",
        /* Altura fixa do slot visível abaixo do TopMenu · evita o pai
           (`_content` / `_main` claros) scrollar e revelar faixa branca. */
        height: "calc(100dvh - var(--sl-topmenu-height))",
        maxHeight: "calc(100dvh - var(--sl-topmenu-height))",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {children}
    </div>
  )
}
