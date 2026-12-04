import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Crown, Shield, Users, User, Sparkles, Sun, Moon, Wrench, X, LogIn } from 'lucide-react';
import { Icon } from '@smartleader/ui';
import { useProfile } from '../../hooks/useProfile';
import { useDevMode } from '../../hooks/useDevMode';
import { usePointerInMenuColumn } from './usePointerInMenuColumn';
import { useLingerAfterClose } from './useLingerAfterClose';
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
  const { isDevMode, modalOpen, siaEnabled, setSiaEnabled, barOpen, openBar, closeBar } = useDevMode();
  const { currentProfile } = useProfile();
  const { start: startOnboarding, active: onboardingActive } = useOnboarding();
  const { isDark, toggleTheme } = useTheme();
  const [switchOpen, setSwitchOpen] = useState(false);
  /* Mantém a barra montada durante a saída · sem isso o desmonte é imediato e
     não há o que animar. Dirigido pelo clique, não por effect (invariante 10). */
  const [closing, setClosing] = useState(false);
  /* Espelho do `closing` na volta · a aba sai deslizando antes de a barra
     entrar, e a barra entra com a classe que faz o trajeto ao contrário. */
  const [opening, setOpening] = useState(false);
  /* Fora da coluna do menu a aba fica recolhida · mesma regra da aba do
     seletor, pra as duas lerem como um par. Não vale durante a reabertura
     (`opening`), que já tem trajeto próprio e não pode ser interrompido. */
  const pointerInMenu = usePointerInMenuColumn();
  /* Fechou a barra: a aba aparece inteira e só depois encolhe · a sequência é
     desliza, vira aba, retrai. Sem isso ela nasceria já microaba, porque o
     ponteiro está no botão de fechar e não na coluna. */
  const lingering = useLingerAfterClose(barOpen);
  const tucked = !pointerInMenu && !opening && !lingering;
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
    },
    [],
  );

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  /* Casado com a duração de `devBarSlideOut` no CSS · a troca pela aba acontece
     quando a barra já encostou na borda esquerda. */
  const handleClose = () => {
    if (closing) return;
    /* Some junto com `closing` no mesmo render · as duas classes ativas ao
       mesmo tempo deixariam a de entrada (mais específica) vencer a de saída. */
    setOpening(false);
    setClosing(true);
    later(() => {
      closeBar();
      setClosing(false);
    }, 220);
  };

  /* Casado com `devTabOut` · a aba sai (120ms) e só então a barra entra, pra as
     duas não se sobreporem no mesmo canto.

     `opening` NÃO é limpo ao fim da animação: tirar a classe devolve o `.dock`
     pra sua animação de entrada original (`devBarIn`), que reinicia do zero e
     pisca. Ele cai só quando a barra fecha de novo. */
  const handleReopen = () => {
    if (opening) return;
    setOpening(true);
    later(openBar, 120);
  };

  if (!isDevMode) return null;

  /* No deploy do protótipo (trv2 na Vercel · `VITE_PROTOTYPE_DEPLOY=true`) a
     barra fica OFF: os controles que o espectador precisa · trocar perfil e
     estado do protótipo · vivem nos selos do TopMenu, sempre visíveis. Aqui ela
     existe só no dev local, onde traz as ferramentas de dev (tema, onboarding,
     Component System, SIA). `isDevMode` segue ligado no deploy, então as demais
     afordâncias de protótipo continuam valendo · só a barra some. */
  if (import.meta.env.VITE_PROTOTYPE_DEPLOY === 'true') return null;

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
        className={[
          styles.reopenHandle,
          opening ? styles.reopenHandleLeaving : '',
          /* Recolhe fora da coluna do menu, igual à aba do seletor · as duas se
             comportam como um par, mesmo vivendo em componentes diferentes. */
          tucked ? styles.reopenHandleTucked : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={handleReopen}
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
        className={`${styles.dock} ${barHidden ? styles.barHidden : ''} ${closing ? styles.dockClosing : ''} ${opening ? styles.dockOpening : ''}`.trim()}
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
