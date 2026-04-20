import { useState } from 'react';
import { Search } from 'lucide-react';
import { useSidebarVariant } from '../../hooks/useSidebarVariant';
import { useNewsPop } from '../../hooks/useNewsPop';
import type { LinkedAccount } from '../../contexts/LinkedAccountsContext';
import styles from './TopMenu.module.css';
import AvatarDropdown from './AvatarDropdown';
import NewsPop from '../news/NewsPop';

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

interface TopMenuProps {
  onSwitchStart?: (account: LinkedAccount) => void;
}

export default function TopMenu({ onSwitchStart }: TopMenuProps) {
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const { isModern } = useSidebarVariant();
  const { isOpen: newsOpen, variant: newsVariant, dismiss: dismissNews } = useNewsPop();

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
            <svg width="19.25" height="22" viewBox="0 0 19.25 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8.89453 0.6875C8.89453 0.34375 9.23828 0 9.58203 0C9.96875 0 10.3125 0.34375 10.3125 0.6875V1.41797C13.75 1.76172 16.5 4.68359 16.5 8.25V9.53906C16.5 11.3867 17.2305 13.1914 18.5625 14.5234L18.6914 14.6523C19.0352 14.9961 19.25 15.4688 19.25 15.9844C19.25 17.0586 18.3906 17.875 17.3164 17.875H1.89062C0.816406 17.875 0 17.0586 0 15.9844C0 15.4688 0.171875 14.9961 0.515625 14.6523L0.644531 14.5234C1.97656 13.1914 2.75 11.3867 2.75 9.53906V8.25C2.75 4.68359 5.45703 1.76172 8.9375 1.41797L8.89453 0.6875ZM9.58203 2.75C6.57422 2.75 4.08203 5.24219 4.08203 8.25V9.53906C4.08203 11.7734 3.22266 13.9219 1.63281 15.5117L1.50391 15.5977C1.41797 15.7266 1.33203 15.8555 1.33203 15.9844C1.33203 16.2852 1.58984 16.5 1.89062 16.5H17.3164C17.6172 16.5 17.875 16.2852 17.875 15.9844C17.875 15.8555 17.7891 15.7266 17.7031 15.5977L17.5742 15.5117C15.9844 13.9219 15.125 11.7734 15.125 9.53906V8.25C15.125 5.24219 12.6328 2.75 9.58203 2.75ZM9.58203 20.625C10.1836 20.625 10.6992 20.2812 10.9141 19.7227C11.043 19.3789 11.4297 19.1641 11.7734 19.293C12.1172 19.4219 12.332 19.8086 12.2031 20.1953C11.8164 21.2695 10.7852 22 9.58203 22C8.42188 22 7.39062 21.2695 7.00391 20.1953C6.875 19.8086 7.08984 19.4219 7.43359 19.293C7.77734 19.1641 8.16406 19.3789 8.29297 19.7227C8.50781 20.2812 9.02344 20.625 9.58203 20.625Z" fill="#F9FAFB" />
            </svg>
          </button>
          <div className={styles.newsAnchor}>
            <button
              className={styles.iconButton}
              aria-label="Avisos"
              aria-expanded={newsOpen}
              aria-haspopup="dialog"
            >
              {newsOpen && <span className={styles.pingRing} aria-hidden="true" />}
              <svg
                className={newsOpen ? styles.iconMegaphoneAct : undefined}
                width="22"
                height="21.8"
                viewBox="0 0 22 21.7981"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M16.2422 0.528536C17.3164 -0.588651 19.25 0.184786 19.25 1.73166V18.5324C19.25 20.0793 17.3164 20.8528 16.2422 19.7356L15.2539 18.6613C13.3633 16.6848 10.9141 15.4387 8.25 15.0949V19.3918C8.25 20.7238 7.13281 21.7981 5.84375 21.7981H5.15625C3.82422 21.7981 2.75 20.7238 2.75 19.3918V14.9231C1.20312 14.9231 0 13.7199 0 12.1731V8.04807C0 6.54416 1.20312 5.29807 2.75 5.29807H6.14453L7.39062 5.2551C10.3984 5.08322 13.1914 3.79416 15.2539 1.60276L16.2422 0.528536ZM17.875 1.73166C17.875 1.38791 17.4883 1.25901 17.2734 1.47385L16.2422 2.54807C14.4375 4.43869 12.1172 5.77072 9.625 6.32932V13.9348C12.1172 14.4934 14.4375 15.7824 16.2422 17.716L17.2734 18.7903C17.4883 19.0051 17.875 18.8332 17.875 18.5324V1.73166ZM8.25 13.7199V6.54416C7.99219 6.58713 7.73438 6.58713 7.47656 6.6301L6.1875 6.67307H2.75C1.97656 6.67307 1.375 7.3176 1.375 8.04807V12.1731C1.375 12.9465 1.97656 13.5481 2.75 13.5481H6.1875L7.47656 13.634C7.73438 13.634 7.99219 13.677 8.25 13.7199ZM4.125 14.9231V19.3918C4.125 19.9934 4.55469 20.4231 5.15625 20.4231H5.84375C6.40234 20.4231 6.875 19.9934 6.875 19.3918V14.966L6.14453 14.9231H4.125ZM21.3125 8.04807C21.6562 8.04807 22 8.39182 22 8.73557V11.4856C22 11.8723 21.6562 12.1731 21.3125 12.1731C20.9258 12.1731 20.625 11.8723 20.625 11.4856V8.73557C20.625 8.39182 20.9258 8.04807 21.3125 8.04807Z" fill="#F9FAFB" />
              </svg>
            </button>
            {newsOpen && (
              <div className={styles.voiceWaves} aria-hidden="true">
                <span className={styles.voiceWave1} />
                <span className={styles.voiceWave2} />
                <span className={styles.voiceWave3} />
              </div>
            )}
            {newsOpen && <NewsPop variant={newsVariant} onClose={dismissNews} />}
          </div>
          {!isModern && (
            <button className={styles.iconButton} aria-label="Ajuda">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.2617 19.25C16.3281 20.9688 13.75 22 11 22C8.20703 22 5.62891 20.9688 3.69531 19.25C3.5 19.0764 2.91977 18.4957 2.75 18.3047C1.03125 16.3711 0 13.793 0 11C0 8.25 1.03125 5.67188 2.75 3.73828C2.9157 3.55187 3.53456 2.93586 3.69531 2.79297C5.62891 1.07422 8.20703 0 11 0C13.75 0 16.3281 1.07422 18.2617 2.79297C18.5569 3.05539 18.7134 3.1829 19.207 3.73828C20.9258 5.67188 22 8.25 22 11C22 13.793 20.9258 16.3711 19.207 18.3047C19.0696 18.4593 18.5 19.0382 18.2617 19.25ZM13.3633 14.3945C12.6758 14.8672 11.8594 15.125 11 15.125C10.0977 15.125 9.28125 14.8672 8.59375 14.3945L4.68359 18.3047C6.35938 19.7656 8.55078 20.625 11 20.625C13.4062 20.625 15.5977 19.7656 17.2734 18.3047L13.3633 14.3945ZM20.625 11C20.625 8.59375 19.7227 6.40234 18.2617 4.72656L14.3516 8.63672C14.8242 9.32422 15.125 10.1406 15.125 11C15.125 11.9023 14.8242 12.7188 14.3516 13.4062L18.2617 17.3164C19.7227 15.6406 20.625 13.4492 20.625 11ZM11 1.375C8.55078 1.375 6.35938 2.27734 4.68359 3.73828L8.59375 7.64844C9.28125 7.17578 10.0977 6.875 11 6.875C11.8594 6.875 12.6758 7.17578 13.3633 7.64844L17.2734 3.73828C15.5977 2.27734 13.4062 1.375 11 1.375ZM7.60547 13.4062C7.13281 12.7188 6.875 11.9023 6.875 11C6.875 10.1406 7.13281 9.32422 7.60547 8.63672L3.69531 4.72656C2.23438 6.40234 1.375 8.59375 1.375 11C1.375 13.4492 2.23438 15.6406 3.69531 17.3164L7.60547 13.4062ZM11 8.25C9.45312 8.25 8.25 9.49609 8.25 11C8.25 12.5469 9.45312 13.75 11 13.75C12.5039 13.75 13.75 12.5469 13.75 11C13.75 9.49609 12.5039 8.25 11 8.25Z" fill="#F9FAFB" />
              </svg>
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
            onSwitchStart={onSwitchStart}
          />
        </div>
      </div>
    </header>
  );
}
