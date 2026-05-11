import { useState } from 'react';
import { Crown, Shield, Users, User, Sparkles } from 'lucide-react';
import { useProfile } from '../../hooks/useProfile';
import { useDevMode } from '../../hooks/useDevMode';
import ProfileSwitchModal from '../layout/ProfileSwitchModal';
import styles from './DevFloatingBar.module.css';

type ProfileRole = 'superadmin' | 'admin' | 'leader' | 'collaborator';

const PROFILE_ICONS: Record<ProfileRole, { icon: typeof Shield; className: string }> = {
  superadmin: { icon: Crown, className: styles.profileIconSuperadmin },
  admin: { icon: Shield, className: styles.profileIconAdmin },
  leader: { icon: Users, className: styles.profileIconLeader },
  collaborator: { icon: User, className: styles.profileIconCollab },
};

const PROFILE_LABELS: Record<ProfileRole, string> = {
  superadmin: 'Super Admin',
  admin: 'Admin',
  leader: 'Líder',
  collaborator: 'Colaborador',
};

export default function DevFloatingBar() {
  const { isDevMode, modalOpen } = useDevMode();
  const { currentProfile } = useProfile();
  const [switchOpen, setSwitchOpen] = useState(false);

  if (!isDevMode) return null;

  const { icon: Icon, className: iconClass } = PROFILE_ICONS[currentProfile];
  const barHidden = modalOpen || switchOpen;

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
          <a
            className={styles.iconButton}
            href="http://localhost:6006/"
            target="_blank"
            rel="noreferrer"
            aria-label="Abrir Component System"
            title="Component System · catálogo do @smartleader/ui (sml-ui · porta 6006)"
          >
            <Sparkles size={14} strokeWidth={2} />
          </a>
        </div>
      </div>

      <ProfileSwitchModal
        open={switchOpen}
        onClose={() => setSwitchOpen(false)}
      />
    </>
  );
}
