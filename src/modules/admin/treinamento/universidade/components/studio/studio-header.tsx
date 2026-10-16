
import { useRouter } from "next/navigation"
import {
  BookOpen,
  Mail,
  Settings,
  Shield,
} from "lucide-react"
import {
  StudioHeader as DSStudioHeader,
  type StudioHeaderProps as DSStudioHeaderProps,
  type StudioNavLink,
} from "@smartleader/ui"
import { dispatchOpenSearchModal } from "@/lib/search-modal-events"

type StudioHeaderProps = Omit<
  DSStudioHeaderProps,
  "onSearch" | "onNavigate" | "onLogout" | "onLogoClick" | "onBack" | "navLinks"
>

const ACCOUNT_NAV_LINKS: StudioNavLink[] = [
  {
    href: "/studio/access",
    label: "Acesso & Permissões",
    icon: <Shield className="h-3.5 w-3.5 text-muted-foreground" />,
  },
  {
    href: "/studio/access?invite=1",
    label: "Convidar pessoas",
    icon: <Mail className="h-3.5 w-3.5 text-muted-foreground" />,
  },
  {
    href: "/studio/academy/studio-university",
    label: "Configurações",
    icon: <Settings className="h-3.5 w-3.5 text-muted-foreground" />,
  },
  {
    href: "/",
    label: "Voltar para a Plataforma",
    icon: <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />,
  },
]

export function StudioHeader(props: StudioHeaderProps) {
  const router = useRouter()

  return (
    <DSStudioHeader
      {...props}
      logoUrl="/images/logomarca-sml.png"
      subtitle="Universidade Corporativa"
      navLinks={ACCOUNT_NAV_LINKS}
      onSearch={() => dispatchOpenSearchModal()}
      onNavigate={(link) => router.push(link.href)}
      onLogoClick={() => router.push("/studio")}
      onBack={() => router.push("/studio")}
      onLogout={() => {
        window.alert(
          "Logout não implementado neste mock. No produto final iria invalidar a sessão.",
        )
      }}
    />
  )
}
