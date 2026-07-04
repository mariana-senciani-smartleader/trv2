/* Layout do Studio · originalmente era um layout do Next.js que setava
   metadata (title) e dynamic="force-dynamic". Aqui no Vite/SPA esses
   conceitos nao existem · removidos. So sobra o wrapper visual. */

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="overflow-y-auto bg-[#0a0a0f] text-gray-100"
      style={{
        /* Cancela o padding de `_content` do AppShell (32px) pra o Studio
           preencher o slot edge-to-edge — mesma tecnica do page.tsx da UC. */
        margin: 'calc(-1 * var(--sl-spacing-4xl))',
        /* Preenche a altura vertical da tela. `min-h-full` (min-height:100%)
           não funciona aqui porque `#sl-module-content` (App.tsx) tem altura
           auto, então 100% colapsa pra altura do conteúdo — com pouco conteúdo
           o fundo dark cobria só metade da tela. Com o margin negativo o topo
           deste div fica em `--sl-topmenu-height` (logo abaixo do TopMenu fixo),
           então descontar essa altura da viewport preenche a área visível. */
        minHeight: 'calc(100dvh - var(--sl-topmenu-height))',
      }}
    >
      {children}
    </div>
  )
}
