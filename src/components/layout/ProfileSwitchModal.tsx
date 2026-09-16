import { useState, useCallback, useEffect } from 'react';
import { X, ChevronRight, Crown, Shield, Users, User, CheckCircle2 } from 'lucide-react';
import { useProfile } from '../../hooks/useProfile';
import styles from './ProfileSwitchModal.module.css';

import type { ProfileRole } from '../../contexts/ProfileContext';

const PROFILE_ICONS: Record<ProfileRole, { icon: typeof Shield; className: string }> = {
  superadmin: { icon: Crown, className: styles.profileCardIconSuperadmin },
  admin: { icon: Shield, className: styles.profileCardIconAdmin },
  'admin-unit': { icon: Shield, className: styles.profileCardIconAdmin },
  leader: { icon: Users, className: styles.profileCardIconLeader },
  collaborator: { icon: User, className: styles.profileCardIconCollab },
};

const PROFILE_LABELS: Record<ProfileRole, string> = {
  superadmin: 'Super Admin',
  admin: 'Administrador',
  'admin-unit': 'Administrador comum',
  leader: 'Líder',
  collaborator: 'Colaborador',
};

type SwitchState = 'idle' | 'switching' | 'done';

interface ProfileSwitchModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ProfileSwitchModal({ open, onClose }: ProfileSwitchModalProps) {
  const { currentProfile, setProfile, profileInfo, availableProfiles } = useProfile();
  const [closing, setClosing] = useState(false);
  const [switchState, setSwitchState] = useState<SwitchState>('idle');
  const [targetProfile, setTargetProfile] = useState<ProfileRole | null>(null);

  const handleClose = useCallback(() => {
    if (switchState === 'switching') return;
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      setSwitchState('idle');
      setTargetProfile(null);
      onClose();
    }, 250);
  }, [onClose, switchState]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, handleClose]);

  function handleSwitch(profileId: ProfileRole) {
    setTargetProfile(profileId);
    setSwitchState('switching');

    /* Simulate switching delay — replace with real API call later */
    setTimeout(() => {
      setProfile(profileId);
      setSwitchState('done');

      setTimeout(() => {
        handleClose();
      }, 800);
    }, 1200);
  }

  if (!open) return null;

  const HeroIcon = PROFILE_ICONS[currentProfile].icon;

  return (
    <div
      className={`${styles.overlay} ${closing ? styles.overlayClosing : ''}`}
      onClick={handleClose}
    >
      <div
        className={`${styles.modal} ${closing ? styles.modalClosing : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Trocar perfil"
      >
        {/* Switching animation overlay */}
        {switchState !== 'idle' && (
          <div className={styles.switchingOverlay}>
            {switchState === 'switching' && (
              <>
                <div className={styles.switchingSpinner} />
                <span className={styles.switchingText}>
                  Trocando para {targetProfile ? PROFILE_LABELS[targetProfile] : ''}...
                </span>
              </>
            )}
            {switchState === 'done' && (
              <>
                <CheckCircle2 size={48} strokeWidth={1.5} className={styles.switchingIcon} />
                <span className={styles.switchingDoneText}>
                  {targetProfile ? PROFILE_LABELS[targetProfile] : ''} ativo
                </span>
              </>
            )}
          </div>
        )}

        {/* Hero */}
        <div className={styles.hero}>
          <button
            className={styles.closeButton}
            onClick={handleClose}
            type="button"
            aria-label="Fechar"
          >
            <X size={18} strokeWidth={1.67} />
          </button>

          <div className={styles.heroAvatar}>
            <div className={styles.heroAvatarOrbit} />
            <div className={styles.heroAvatarCircle} />
            <HeroIcon size={36} strokeWidth={1.4} className={styles.heroAvatarIcon} />
            <div className={`${styles.spark} ${styles.spark1}`} />
            <div className={`${styles.spark} ${styles.spark2}`} />
            <div className={`${styles.spark} ${styles.spark3}`} />
          </div>
        </div>

        {/* Body */}
        <div className={styles.body}>
          <div className={styles.headerText}>
            <h2 className={styles.title}>Trocar perfil</h2>
            <p className={styles.subtitle}>
              Selecione o perfil que deseja utilizar na plataforma.
            </p>
            <div className={styles.currentBadge}>
              <div className={styles.currentBadgeDot} />
              Atual: {profileInfo.label}
            </div>
          </div>

          <div className={styles.profiles}>
            {availableProfiles.map((profile) => {
              const { icon: Icon, className: iconClass } = PROFILE_ICONS[profile.id];
              return (
                <button
                  key={profile.id}
                  className={styles.profileCard}
                  type="button"
                  onClick={() => handleSwitch(profile.id)}
                >
                  <div className={`${styles.profileCardIcon} ${iconClass}`}>
                    <Icon size={20} strokeWidth={1.67} />
                  </div>
                  <div className={styles.profileCardInfo}>
                    <span className={styles.profileCardName}>{profile.label}</span>
                    <span className={styles.profileCardDesc}>{profile.description}</span>
                  </div>
                  <ChevronRight size={16} strokeWidth={1.67} className={styles.profileCardArrow} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
