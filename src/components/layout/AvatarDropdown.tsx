import {
  User,
  Settings,
  Key,
  BellRing,
  LogOut,
  MoonStar,
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import styles from './AvatarDropdown.module.css';

interface MenuItemData {
  label: string;
  icon: React.ReactNode;
}

const profileItems: MenuItemData[] = [
  { label: 'Meu Perfil', icon: <User /> },
  { label: 'Estratégia', icon: <Settings /> },
  { label: 'Alterar senha', icon: <Key /> },
];

function MenuItem({ item }: { item: MenuItemData }) {
  return (
    <button className={styles.menuItem}>
      <span className={styles.menuItemIcon}>{item.icon}</span>
      <span className={styles.menuItemLabel}>{item.label}</span>
    </button>
  );
}

interface AvatarDropdownProps {
  open: boolean;
  onClose: () => void;
}

export default function AvatarDropdown({ open, onClose }: AvatarDropdownProps) {
  const { isDark, toggleTheme } = useTheme();

  if (!open) return null;

  return (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.dropdown}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.avatarLarge}>
            <img
              src="/assets/avatar-default.jpg"
              alt="Allan Mineiro"
              className={styles.avatarImage}
            />
            <span className={styles.onlineIndicator} />
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>Allan Mineiro</span>
            <span className={styles.userRole}>CTO & CIO</span>
          </div>
        </div>

        {/* Menu items */}
        <div className={styles.menuItems}>
          {profileItems.map((item) => (
            <MenuItem key={item.label} item={item} />
          ))}

          <div className={styles.divider} />

          {/* Language row */}
          <button className={styles.menuItem}>
            <img
              src="/assets/icons/flag-br.svg"
              alt="BR"
              className={styles.flagIcon}
            />
            <span className={styles.menuItemLabel}>Português</span>
            <span className={styles.changeLanguageTag}>MUDAR IDIOMA</span>
          </button>

          <MenuItem item={{ label: 'Preferências de notificações', icon: <BellRing /> }} />

          {/* Dark mode toggle */}
          <button
            className={styles.menuItem}
            onClick={toggleTheme}
          >
            <span className={styles.menuItemIcon}><MoonStar /></span>
            <span className={styles.menuItemLabel}>Modo Escuro</span>
            <span className={styles.betaBadge}>Beta</span>
            <span className={`${styles.toggle} ${isDark ? styles.toggleOn : ''}`}>
              <span className={styles.toggleKnob} />
            </span>
          </button>


          {/* Logout */}
          <button className={styles.menuItem}>
            <span className={styles.menuItemIcon}><LogOut /></span>
            <span className={styles.menuItemLabel}>Sair</span>
          </button>

          <div className={styles.divider} />

          {/* Admin profile section */}
          <div className={styles.adminSection}>
            <span className={styles.adminLabel}>Perfil Administrativo</span>
            <button className={styles.adminButton}>Acessar</button>
          </div>
        </div>
      </div>
    </>
  );
}
