
import Link from "next/link"
import { useParams } from "next/navigation"
import { ChevronLeft, Map } from "lucide-react"
import { TRILHAS_LIST } from "@/lib/search-api"

export default function TrilhaDetailPage() {
  const params = useParams()
  const id = params.id as string
  const trilha = TRILHAS_LIST.find((t) => t.id === id)

  if (!trilha) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6">
        <p className="text-muted-foreground mb-4">Trilha não encontrada.</p>
        <Link href="/" className="text-primary hover:underline flex items-center gap-1">
          <ChevronLeft className="h-4 w-4" />
          Voltar
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-4 py-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Voltar para Universidade Corporativa
        </Link>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-primary/10 p-3">
            <Map className="h-8 w-8 text-primary" />
          </div>
          <div>
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Trilha
            </span>
            <h1 className="text-2xl font-bold mt-1">{trilha.title}</h1>
            <p className="text-muted-foreground mt-2">{trilha.snippet}</p>
            <p className="text-sm text-muted-foreground mt-4">{trilha.meta}</p>
          </div>
        </div>
      </main>
    </div>
  )
}
