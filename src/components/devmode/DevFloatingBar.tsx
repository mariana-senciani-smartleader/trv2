import { useState } from 'react';
import { Link } from 'react-router';
import { Crown, Shield, Users, User, Sparkles, Sun, Moon, X, LogIn } from 'lucide-react';
import { Icon } from '@smartleader/ui';
import { useProfile } from '../../hooks/useProfile';
import { useDevMode } from '../../hooks/useDevMode';
import { useNotificationCentral } from '../../hooks/useNotificationCentral';
import { useOnboarding } from '../../hooks/useOnboarding';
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
  const { isDevMode, modalOpen, siaEnabled, setSiaEnabled, barOpen, closeBar } = useDevMode();
  const { currentProfile } = useProfile();
  const { start: startOnboarding, active: onboardingActive } = useOnboarding();
  const { isDark, toggleTheme } = useTheme();
  const { open: openNotificationCentral } = useNotificationCentral();
  const [switchOpen, setSwitchOpen] = useState(false);

  /* Fechada pelo próprio bar · reabre pelo botão no TopMenu (leftAction). */
  if (!isDevMode || !barOpen) return null;

  const ProfileIcon = PROFILE_ICONS[currentProfile];
  const barHidden = modalOpen || switchOpen;

  return (
    <>
      <div className={`${styles.dock} ${barHidden ? styles.barHidden : ''}`}>
        <div className={styles.bar} aria-label="Controles de desenvolvedor">
        <div className={styles.content}>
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

        <button
          type="button"
          className={`${styles.toolBtn} ${styles.toolBtnPurple} ${styles.tooltipHost}`}
          onClick={startOnboarding}
          disabled={onboardingActive}
          data-tooltip="Onboarding · experiência fullscreen"
          aria-label="Abrir Onboarding"
        >
          <Icon name="heart-hand" variant="duo" size={18} />
        </button>

        <Link
          to="/login"
          className={`${styles.toolBtn} ${styles.tooltipHost}`}
          data-tooltip="Login · proposta visual"
          aria-label="Abrir proposta de Login"
        >
          <LogIn size={18} strokeWidth={2} />
        </Link>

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

        {/* Central de Notificação · ainda sem ponto de entrada definitivo, então
            o acesso fica só aqui (modo dev) e apenas no perfil admin. */}
        {currentProfile === 'admin' && (
          <button
            type="button"
            className={`${styles.toolBtn} ${styles.tooltipHost}`}
            onClick={openNotificationCentral}
            data-tooltip="Central de Notificação · enviar (teste)"
            aria-label="Abrir Central de Notificação"
          >
            <Icon name="announcement-01" variant="single" size={18} />
          </button>
        )}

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

        <div className={styles.separator} />

        <button
          type="button"
          className={`${styles.toolBtn} ${siaEnabled ? styles.toolBtnPurple : ''} ${styles.tooltipHost}`}
          onClick={() => setSiaEnabled(!siaEnabled)}
          data-tooltip={siaEnabled ? 'SIA · ligada (clique p/ desligar)' : 'SIA · desligada (clique p/ ligar)'}
          aria-label={siaEnabled ? 'Desligar SIA' : 'Ligar SIA'}
          aria-pressed={siaEnabled}
        >
          <Icon name="stars-02" variant={siaEnabled ? 'duo' : 'single'} size={18} />
        </button>

        <div className={styles.separator} />

        <button
          type="button"
          className={`${styles.toolBtn} ${styles.toolBtnClose} ${styles.tooltipHost}`}
          onClick={closeBar}
          data-tooltip="Fechar barra · reabre no menu superior"
          aria-label="Fechar barra de desenvolvedor"
        >
          <X size={18} strokeWidth={2} />
        </button>
        </div>
        </div>
      </div>

      <ProfileSwitchModal
        open={switchOpen}
        onClose={() => setSwitchOpen(false)}
      />
    </>
  );
}
