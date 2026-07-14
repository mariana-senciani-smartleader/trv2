import { useEffect, useRef, useState } from 'react';
import { LogOut, User, Wrench } from 'lucide-react';
import { Avatar } from '@smartleader/ui';
import type { NavItemData } from '../../../config/navigation/types';
import { useDevMode } from '../../../hooks/useDevMode';
import SuperAdminNavCenter from './SuperAdminNavCenter';
import styles from './SuperAdminTopBar.module.css';

interface SuperAdminTopBarUser {
  name: string;
  avatarUrl?: string;
}

interface SuperAdminTopBarProps {
  navItems: NavItemData[];
  activeId: string;
  onNavigate: (id: string) => void;
  user: SuperAdminTopBarUser;
  onLogout?: () => void;
  onProfile?: () => void;
}

export default function SuperAdminTopBar({
  navItems,
  activeId,
  onNavigate,
  user,
  onLogout,
  onProfile,
}: SuperAdminTopBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const { isDevMode, barOpen, openBar } = useDevMode();

  /* Fecha dropdown ao clicar fora · pattern simples sem dependência externa.
     Cleanup remove o listener no unmount/dropdown-close pra evitar leak. */
  useEffect(() => {
    if (!dropdownOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (anchorRef.current && !anchorRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setDropdownOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [dropdownOpen]);

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className={styles.bar}>
      <div className={styles.left}>
        <button type="button" className={styles.logo} aria-label="Smartleader · Operações">
          <img
            src="/assets/logos/smartleader-squirrel.svg"
            alt=""
            aria-hidden="true"
            className={styles.logoMark}
          />
          <span className={styles.logoText}>Smartleader</span>
          <span className={styles.scope}>Operações</span>
        </button>
      </div>

      <div className={styles.center}>
        <SuperAdminNavCenter items={navItems} activeId={activeId} onNavigate={onNavigate} />
      </div>

      <div className={styles.right}>
        {isDevMode && !barOpen && (
          <button
            type="button"
            className={styles.devReopen}
            onClick={openBar}
            aria-label="Reabrir barra de desenvolvedor"
            title="Reabrir barra de desenvolvedor"
          >
            <Wrench size={18} strokeWidth={2} />
          </button>
        )}

        <div className={styles.dropdownAnchor} ref={anchorRef}>
          <button
            type="button"
            className={styles.avatarTrigger}
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-label="Menu da conta"
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
          >
            <Avatar
              size="sm"
              src={user.avatarUrl}
              initials={initials}
              color="var(--sl-dev-grad-superadmin-to)"
              alt={user.name}
            />
          </button>

          {dropdownOpen && (
            <div className={styles.dropdown} role="menu">
              <div className={styles.userBlock}>
                <span className={styles.userName}>{user.name}</span>
                <span className={styles.userRole}>Super Admin · Smartleader</span>
              </div>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => {
                  setDropdownOpen(false);
                  onProfile?.();
                }}
              >
                <User size={16} strokeWidth={1.75} />
                <span>Meu perfil</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout?.();
                }}
              >
                <LogOut size={16} strokeWidth={1.75} />
                <span>Sair</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
