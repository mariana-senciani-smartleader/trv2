/* Layout do Studio · originalmente era um layout do Next.js que setava
   metadata (title) e dynamic="force-dynamic". Aqui no Vite/SPA esses
   conceitos nao existem · removidos. So sobra o wrapper visual. */

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen h-screen overflow-y-auto bg-[#0a0a0f] text-gray-100">
      {children}
    </div>
  )
}
