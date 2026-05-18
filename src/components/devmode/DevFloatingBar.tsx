import { useState } from 'react';
import { Crown, Shield, Users, User, Sparkles, Sun, Moon } from 'lucide-react';
import { useProfile } from '../../hooks/useProfile';
import { useDevMode } from '../../hooks/useDevMode';
import { useTheme } from '../../hooks/useTheme';
import ProfileSwitchModal from '../layout/ProfileSwitchModal';
import styles from './DevFloatingBar.module.css';

type ProfileRole = 'superadmin' | 'admin' | 'leader' | 'collaborator';

const PROFILE_ICONS: Record<ProfileRole, typeof Shield> = {
  superadmin: Crown,
  admin: Shield,
  leader: Users,
  collaborator: User,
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
  const { isDark, toggleTheme } = useTheme();
  const [switchOpen, setSwitchOpen] = useState(false);

  if (!isDevMode) return null;

  const ProfileIcon = PROFILE_ICONS[currentProfile];
  const barHidden = modalOpen || switchOpen;

  return (
    <>
      <div className={`${styles.bar} ${barHidden ? styles.barHidden : ''}`}>
        <button
          type="button"
          className={`${styles.toolBtn} ${styles.tooltipHost}`}
          onClick={() => setSwitchOpen(true)}
          data-tooltip={`Trocar perfil · ${PROFILE_LABELS[currentProfile]}`}
          aria-label="Trocar perfil"
        >
          <ProfileIcon size={18} strokeWidth={2} />
        </button>

        <div className={styles.separator} />

        <a
          className={`${styles.toolBtn} ${styles.tooltipHost}`}
          href="http://localhost:6006/"
          target="_blank"
          rel="noreferrer"
          data-tooltip="Component System · catálogo do @smartleader/ui"
          aria-label="Abrir Component System"
        >
          <Sparkles size={18} strokeWidth={2} />
        </a>

        <div className={styles.separator} />

        <button
          type="button"
          className={`${styles.toolBtn} ${styles.tooltipHost}`}
          onClick={toggleTheme}
          data-tooltip={isDark ? 'Tema · modo claro' : 'Tema · modo escuro'}
          aria-label={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
        >
          {isDark ? (
            <Sun size={18} strokeWidth={2} />
          ) : (
            <Moon size={18} strokeWidth={2} />
          )}
        </button>
      </div>

      <ProfileSwitchModal
        open={switchOpen}
        onClose={() => setSwitchOpen(false)}
      />
    </>
  );
}
