import { useState } from 'react';
import {
  User,
  Settings,
  SlidersHorizontal,
  Key,
  LogOut,
} from 'lucide-react';
import styles from './AvatarDropdown.module.css';
import PreferencesModal from './PreferencesModal';

interface MenuItemData {
  label: string;
  icon: React.ReactNode;
}

const profileItems: MenuItemData[] = [
  { label: 'Meu Perfil', icon: <User /> },
  { label: 'Estratégia', icon: <Settings /> },
  { label: 'Alterar senha', icon: <Key /> },
];

function MenuItem({ item, onClick }: { item: MenuItemData; onClick?: () => void }) {
  return (
    <button className={styles.menuItem} onClick={onClick}>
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
  const [prefsOpen, setPrefsOpen] = useState(false);

  if (!open && !prefsOpen) return null;

  function handleOpenPrefs() {
    onClose();
    setPrefsOpen(true);
  }

  return (
    <>
      {open && (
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

              {/* Configuration */}
              <MenuItem
                item={{ label: 'Configuração', icon: <Settings /> }}
              />

              {/* Preferences */}
              <MenuItem
                item={{ label: 'Preferências', icon: <SlidersHorizontal /> }}
                onClick={handleOpenPrefs}
              />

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
      )}

      <PreferencesModal
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
      />
    </>
  );
}
