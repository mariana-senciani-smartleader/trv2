/* Layout do Studio · originalmente era um layout do Next.js que setava
   metadata (title) e dynamic="force-dynamic". Aqui no Vite/SPA esses
   conceitos nao existem · removidos. So sobra o wrapper visual. */

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-full overflow-y-auto bg-[#0a0a0f] text-gray-100"
      style={{
        /* Cancela o padding de `_content` do AppShell (32px) pra o Studio
           preencher o slot edge-to-edge — mesma tecnica do page.tsx da UC. */
        margin: 'calc(-1 * var(--sl-spacing-4xl))',
      }}
    >
      {children}
    </div>
  )
}
