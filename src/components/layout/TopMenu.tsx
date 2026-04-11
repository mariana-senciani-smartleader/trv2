import { useState } from 'react';
import { Search, Bell, Megaphone, HelpCircle } from 'lucide-react';
import { useSidebarVariant } from '../../hooks/useSidebarVariant';
import styles from './TopMenu.module.css';
import AvatarDropdown from './AvatarDropdown';

function SmartleaderLogo() {
  return (
    <div className={styles.left}>
      <img
        src="/assets/logos/smartleader-logo.svg"
        alt="Smartleader"
        className={styles.logo}
      />
    </div>
  );
}

export default function TopMenu() {
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const { isModern } = useSidebarVariant();

  return (
    <header className={styles.topMenu}>
      <SmartleaderLogo />

      <div className={styles.center}>
        <div className={styles.searchContainer}>
          <Search className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Pergunte a SIA"
          />
        </div>
        <button className={styles.siaButton} aria-label="SIA">
          <svg width="24" height="19.25" viewBox="0 0 24 19.25" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
            {/* Duo fill — static */}
            <path opacity="0.12" d="M8.164 5.582L10.384 6.596C10.564 6.674 10.719 6.829 10.797 7.009L11.164 7.582L11.531 7.009C11.609 6.829 11.764 6.674 11.944 6.596L14.164 5.582L11.944 4.568C11.764 4.49 11.609 4.335 11.531 4.155L11.164 3.582L10.797 4.155C10.719 4.335 10.564 4.49 10.384 4.568L8.164 5.582Z" fill="currentColor" />
            {/* Main star — static */}
            <path d="M5.28516 12.4609L0.386719 10.2266C0.128906 10.0977 0 9.83984 0 9.58203C0 9.32422 0.128906 9.06641 0.386719 8.9375L5.28516 6.70312L7.5625 1.80469C7.64844 1.54688 7.90625 1.375 8.16406 1.375C8.42188 1.375 8.67969 1.54688 8.80859 1.80469L11.043 6.70312L15.9414 8.9375C16.1992 9.06641 16.3711 9.32422 16.3711 9.58203C16.3711 9.83984 16.1992 10.0977 15.9414 10.2266L11.043 12.4609L8.80859 17.3594C8.67969 17.6172 8.42188 17.7891 8.16406 17.7891C7.90625 17.7891 7.64844 17.6172 7.5625 17.3594L5.28516 12.4609ZM2.32031 9.58203L5.84375 11.2148C6.14453 11.3438 6.40234 11.6016 6.53125 11.9023L8.16406 15.4258L9.79688 11.9023C9.92578 11.6016 10.1836 11.3438 10.4844 11.2148L14.0078 9.58203L10.4844 7.94922C10.1836 7.82031 9.92578 7.5625 9.79688 7.26172L8.16406 3.73828L6.53125 7.26172C6.40234 7.5625 6.14453 7.82031 5.84375 7.94922L2.32031 9.58203Z" fill="currentColor" />
            {/* Sparkle top-right — animated */}
            <path className={styles.sparkle1} d="M18.5625 0C18.9062 0 19.25 0.34375 19.25 0.6875V2.75H21.3125C21.6562 2.75 22 3.09375 22 3.4375C22 3.82422 21.6562 4.125 21.3125 4.125H19.25V6.1875C19.25 6.57422 18.9062 6.875 18.5625 6.875C18.1758 6.875 17.875 6.57422 17.875 6.1875V4.125H15.8125C15.4258 4.125 15.125 3.82422 15.125 3.4375C15.125 3.09375 15.4258 2.75 15.8125 2.75H17.875V0.6875C17.875 0.34375 18.1758 0 18.5625 0Z" fill="currentColor" />
            {/* Sparkle bottom-right — animated */}
            <path className={styles.sparkle2} d="M18.5625 12.375C18.9062 12.375 19.25 12.7188 19.25 13.0625V15.125H21.3125C21.6562 15.125 22 15.4688 22 15.8125C22 16.1992 21.6562 16.5 21.3125 16.5H19.25V18.5625C19.25 18.9492 18.9062 19.25 18.5625 19.25C18.1758 19.25 17.875 18.9492 17.875 18.5625V16.5H15.8125C15.4258 16.5 15.125 16.1992 15.125 15.8125C15.125 15.4688 15.4258 15.125 15.8125 15.125H17.875V13.0625C17.875 12.7188 18.1758 12.375 18.5625 12.375Z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <div className={styles.right}>
        <div className={styles.actionIcons}>
          <div className={styles.separator} />
          <button className={styles.iconButton} aria-label="Notificações">
            <Bell />
          </button>
          <button className={styles.iconButton} aria-label="Avisos">
            <Megaphone />
          </button>
          {!isModern && (
            <button className={styles.iconButton} aria-label="Ajuda">
              <HelpCircle />
            </button>
          )}
          <div className={styles.separator} />
        </div>
        <div className={styles.avatarWrapper}>
          <button
            className={styles.avatar}
            onClick={() => setAvatarMenuOpen((prev) => !prev)}
            aria-label="Menu do usuário"
          >
            <img
              src="/assets/avatar-default.jpg"
              alt="Bruno Delorence"
              className={styles.avatarImage}
            />
          </button>
          <AvatarDropdown
            open={avatarMenuOpen}
            onClose={() => setAvatarMenuOpen(false)}
          />
        </div>
      </div>
    </header>
  );
}
