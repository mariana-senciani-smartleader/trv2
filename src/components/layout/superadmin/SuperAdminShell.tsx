import type { ReactNode } from 'react';
import { useNavigation } from '../../../hooks/useNavigation';
import { useNavigationItems } from '../../../hooks/useNavigationItems';
import SuperAdminTopBar from './SuperAdminTopBar';
import SuperAdminContent from './SuperAdminContent';
import styles from './SuperAdminShell.module.css';

interface SuperAdminShellProps {
  children: ReactNode;
}

/**
 * Shell exclusivo da operação interna Smartleader (perfil superadmin).
 * Linguagem visual Apple · header fino com blur, nav horizontal, conteúdo
 * cinematográfico. Não compartilha nada com o AppShell de admin/leader/
 * collaborator (que vive no @smartleader/ui). Quando este shell estabilizar,
 * promover pra @smartleader/ui/specials (Fase 2 da política sml-ui-sync).
 */
export default function SuperAdminShell({ children }: SuperAdminShellProps) {
  const { activeModuleId, navigateTo } = useNavigation();
  const { mainNavItems } = useNavigationItems();

  return (
    <div className={styles.shell}>
      <SuperAdminTopBar
        navItems={mainNavItems}
        activeId={activeModuleId}
        onNavigate={navigateTo}
        user={{
          name: 'Courtney Turner',
          avatarUrl: '/assets/avatars/courtney-turner.jpg',
        }}
      />
      <SuperAdminContent>{children}</SuperAdminContent>
    </div>
  );
}
