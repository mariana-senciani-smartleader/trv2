import Page from './app/page';

/* Importa o globals.css UMA vez · contem @tailwind base/components/utilities
   e as variaveis :root de tema (--background, --foreground, etc) que o
   sml_uc espera. Como Tailwind aqui esta com preflight desligado e content
   escopado a este modulo, nao vaza utilitarios pro resto do app. */
import './app/globals.css';

/* Mapeia tokens --sl-brand-* do @smartleader/ui (azul default) pro --primary
   local (laranja). Garante que AcademyCard/Showcase/TrailCard/PromoSection/
   CountPill consumam a cor de destaque correta dentro da universidade. */
import './styles/sml-ui-overrides.css';

/**
 * Wrapper de entrada da Universidade Corporativa migrada do projeto sml_uc.
 *
 * A `Page` (default export de `./app/page.tsx`) e o app inteiro · contem
 * AdminProvider, FavoritesProvider e toda a logica de academies/temas/search.
 * Renderizamos inline dentro do AppShell do Nutshell · o TopMenu + SideMenu
 * do proprio Nutshell sao a unica chrome em volta deste conteudo (o TopNav/
 * SidebarNav originais foram removidos em `app/page.tsx` pra evitar duplicacao).
 */
export default function UniversidadeApp() {
  return <Page />;
}
