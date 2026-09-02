import { useEffect, useRef, useState } from 'react';
import { Crown, Shield, Users, User, Sparkles, Sun, Moon, Wrench, X } from 'lucide-react';
import { Icon } from '@smartleader/ui';
import { useProfile } from '../../hooks/useProfile';
import { useDevMode } from '../../hooks/useDevMode';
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
  const { isDevMode, modalOpen, barOpen, openBar, closeBar } = useDevMode();
  const { currentProfile } = useProfile();
  const { start: startOnboarding, active: onboardingActive } = useOnboarding();
  const { isDark, toggleTheme } = useTheme();
  const [switchOpen, setSwitchOpen] = useState(false);
  /* Mantém a barra montada durante a saída · sem isso o desmonte é imediato e
     não há o que animar. Dirigido pelo clique, não por effect (invariante 10). */
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  /* Casado com a duração de `devBarSlideOut` no CSS · a troca pela aba acontece
     quando a barra já encostou na borda direita. */
  const handleClose = () => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      closeBar();
      setClosing(false);
    }, 340);
  };

  if (!isDevMode) return null;

  /* Fechada · vira uma aba discreta colada na borda, em vez de sumir.

     A reabertura morava no `leftAction` do TopMenu, que cabe UM botão só. Isso
     transformava o slot em recurso disputado: qualquer outra afordância de
     sessão (o seletor de componente, por exemplo) teria que desalojar a barra
     ou depender de mudança no DS. Trazendo a alça pra cá, o botão de reabrir
     fica junto do que ele reabre e o slot do TopMenu fica livre. */
  if (!barOpen) {
    return (
      <button
        type="button"
        className={styles.reopenHandle}
        onClick={openBar}
        aria-label="Reabrir barra de desenvolvedor"
      >
        <Wrench size={14} strokeWidth={2} />
      </button>
    );
  }

  const ProfileIcon = PROFILE_ICONS[currentProfile];
  const barHidden = modalOpen || switchOpen;

  return (
    <>
      <div
        className={`${styles.dock} ${barHidden ? styles.barHidden : ''} ${closing ? styles.dockClosing : ''}`.trim()}
      >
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

        <div className={styles.separator} />

        <button
          type="button"
          className={`${styles.toolBtn} ${styles.toolBtnClose} ${styles.tooltipHost}`}
          onClick={handleClose}
          data-tooltip="Fechar barra · reabre pela aba na borda"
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
