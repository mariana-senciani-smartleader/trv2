import { useState } from 'react';
import { Shield, Users, User, BookOpen } from 'lucide-react';
import { useProfile } from '../../hooks/useProfile';
import { useDevMode } from '../../hooks/useDevMode';
import ProfileSwitchModal from '../layout/ProfileSwitchModal';
import ComponentExplorer from './ComponentExplorer/ComponentExplorer';
import styles from './DevFloatingBar.module.css';

type ProfileRole = 'admin' | 'leader' | 'collaborator';

const PROFILE_ICONS: Record<ProfileRole, { icon: typeof Shield; className: string }> = {
  admin: { icon: Shield, className: styles.profileIconAdmin },
  leader: { icon: Users, className: styles.profileIconLeader },
  collaborator: { icon: User, className: styles.profileIconCollab },
};

const PROFILE_LABELS: Record<ProfileRole, string> = {
  admin: 'Admin',
  leader: 'Líder',
  collaborator: 'Colaborador',
};

export default function DevFloatingBar() {
  const { isDevMode, modalOpen } = useDevMode();
  const { currentProfile } = useProfile();
  const [switchOpen, setSwitchOpen] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(false);

  if (!isDevMode) return null;

  const { icon: Icon, className: iconClass } = PROFILE_ICONS[currentProfile];
  const barHidden = modalOpen || switchOpen || explorerOpen;

  return (
    <>
      <div className={`${styles.bar} ${barHidden ? styles.barHidden : ''}`}>
        <div className={styles.statusDot} />
        <div className={styles.barContent}>
          <span className={styles.modeLabel}>Whiteboard Creation</span>
          <div className={styles.separator} />
          <div className={styles.profileIndicator}>
            <div className={`${styles.profileIcon} ${iconClass}`}>
              <Icon size={10} strokeWidth={2} />
            </div>
            <span className={styles.profileName}>{PROFILE_LABELS[currentProfile]}</span>
          </div>
          <div className={styles.separator} />
          <button
            className={styles.switchButton}
            type="button"
            onClick={() => setSwitchOpen(true)}
          >
            Trocar
          </button>
          <div className={styles.separator} />
          <button
            className={styles.iconButton}
            type="button"
            onClick={() => setExplorerOpen(true)}
            aria-label="Abrir Component Explorer"
            title="Component Explorer · Storybook"
          >
            <BookOpen size={14} strokeWidth={2} />
          </button>
        </div>
      </div>

      <ProfileSwitchModal
        open={switchOpen}
        onClose={() => setSwitchOpen(false)}
      />

      <ComponentExplorer
        open={explorerOpen}
        onClose={() => setExplorerOpen(false)}
      />
    </>
  );
}
