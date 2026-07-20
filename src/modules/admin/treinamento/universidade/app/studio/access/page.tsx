
import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, Shield } from "lucide-react"
import { StudioHeader } from "@/components/studio/studio-header"
import { PeopleTab } from "@/components/studio/access/people-tab"

function AccessPageContent() {
  const searchParams = useSearchParams()
  const autoOpenInvite = searchParams.get("invite") === "1"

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
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Acesso & Permissões</h1>
                <p className="text-sm text-gray-500 mt-1 max-w-2xl">
                  Gerencie quem pode acessar sua universidade, seus papéis e acompanhe o histórico de ações.
                </p>
              </div>
            </div>
          </div>

          <PeopleTab autoOpenInvite={autoOpenInvite} showAuditLog showRoleFilter />
        </div>
      </main>
    </>
  )
}

export default function AccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-gray-500 text-sm">
          Carregando...
        </div>
      }
    >
      <AccessPageContent />
    </Suspense>
  )
}
