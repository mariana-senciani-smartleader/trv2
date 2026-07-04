import Link from "next/link"
import { ArrowLeft, BookOpen } from "lucide-react"
import { StudioHeader } from "@/components/studio/studio-header"
import { ContentsManager } from "@/components/studio/content/ContentsManager"

export default function StudioContentsPage() {
  return (
    <>
      <StudioHeader />
      <main className="pt-12 md:pt-14">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="mb-6">
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors mb-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar ao Studio
            </Link>
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-violet-600/20">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Conteúdos</h1>
                <p className="text-sm text-gray-500 mt-1 max-w-2xl">
                  Catálogo global de conteúdos da universidade. Categorize e reutilize o mesmo
                  conteúdo em várias academias.
                </p>
              </div>
            </div>
          </div>

          {/* data-theme="dark" · casa os componentes DS (theme-aware por tokens) com
              o shell dark hardcoded do Studio, sem Tailwind/hex nas telas novas. */}
          <div data-theme="dark">
            <ContentsManager />
          </div>
        </div>
      </main>
    </>
  )
}
