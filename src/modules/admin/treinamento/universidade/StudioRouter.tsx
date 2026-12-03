import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter, NUTSHELL_NAVIGATE_HOME_EVENT } from './lib/next-navigation-shim';
import StudioLayout from './app/studio/layout';
import StudioHubPage from './app/studio/page';
import StudioCreatePage from './app/studio/create/page';
import StudioCreateAcademyPage from './app/studio/create-academy/page';
import StudioAccessPage from './app/studio/access/page';
import StudioContentsPage from './app/studio/conteudos/page';
import StudioTrailsPage from './app/studio/trilhas/page';
import AcademyCanvasPage from './app/studio/academy/[id]/page';
import AcademyAnalyticsPage from './app/studio/academy/[id]/analytics/page';
import StudioPreviewPage from './app/studio/preview/[id]/page';
import CourseEditorPage from '../course/editor/CourseEditorPage';
import { isCourseEditorPath } from '../course/routes';
import { useNavigation } from '../../../../hooks/useNavigation';

function matchStudioRoute(pathname: string): string {
  if (pathname === '/studio' || pathname === '/studio/') return 'hub';
  if (pathname === '/studio/create' || pathname === '/studio/create/') return 'create';
  if (pathname === '/studio/create-academy' || pathname === '/studio/create-academy/') return 'create-academy';
  if (pathname === '/studio/access' || pathname === '/studio/access/') return 'access';
  if (pathname === '/studio/conteudos' || pathname === '/studio/conteudos/') return 'conteudos';
  if (pathname === '/studio/trilhas' || pathname === '/studio/trilhas/') return 'trilhas';
  if (/^\/studio\/academy\/[^/]+\/analytics\/?$/.test(pathname)) return 'analytics';
  if (/^\/studio\/academy\/[^/]+\/?$/.test(pathname)) return 'academy';
  if (/^\/studio\/preview\/[^/]+\/?$/.test(pathname)) return 'preview';
  /* Editor de curso · aberto pela lista de Conteúdos. */
  if (isCourseEditorPath(pathname)) return 'course';
  return 'unknown';
}

export default function StudioRouter() {
  const pathname = usePathname();
  const router = useRouter();
  const { navigateTo } = useNavigation();
  const route = matchStudioRoute(pathname);

  useEffect(() => {
    if (route === 'unknown') {
      router.replace('/studio');
    }
  }, [route, router]);

  useEffect(() => {
    function handleHome() {
      navigateTo('inicio');
    }
    window.addEventListener(NUTSHELL_NAVIGATE_HOME_EVENT, handleHome);
    return () => window.removeEventListener(NUTSHELL_NAVIGATE_HOME_EVENT, handleHome);
  }, [navigateTo]);

  let page: ReactNode;
  switch (route) {
    case 'hub':
      page = <StudioHubPage />;
      break;
    case 'create':
      page = <StudioCreatePage />;
      break;
    case 'create-academy':
      page = <StudioCreateAcademyPage />;
      break;
    case 'access':
      page = <StudioAccessPage />;
      break;
    case 'conteudos':
      page = <StudioContentsPage />;
      break;
    case 'trilhas':
      page = <StudioTrailsPage />;
      break;
    case 'academy':
      page = <AcademyCanvasPage />;
      break;
    case 'analytics':
      page = <AcademyAnalyticsPage />;
      break;
    case 'preview':
      page = <StudioPreviewPage />;
      break;
    case 'course':
      page = <CourseEditorPage />;
      break;
    default:
      page = null;
      break;
  }

  return <StudioLayout>{page}</StudioLayout>;
}
