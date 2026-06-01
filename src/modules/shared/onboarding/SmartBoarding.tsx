import { useState, useEffect } from 'react';
import { Icon } from '@smartleader/ui';
import { useOnboarding } from '../../../hooks/useOnboarding';
import { useProfile } from '../../../hooks/useProfile';
import { OnboardingPlayer } from './player/OnboardingPlayer';
import styles from './SmartBoarding.module.css';

const SUPPORTED_ROLES = new Set(['collaborator', 'leader']);

export function SmartBoarding() {
  const { exit } = useOnboarding();
  const { currentProfile } = useProfile();
  const [confirmExit, setConfirmExit] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setConfirmExit(true);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function handleConfirmExit() {
    setConfirmExit(false);
    exit();
  }

  /* MVP cobre só Líder e Colaborador · Admin/Superadmin entram na fase 2
     com fluxo próprio (coleta de dados da empresa + tour da ferramenta). */
  if (!SUPPORTED_ROLES.has(currentProfile)) {
    return (
      <div className={styles.shell}>
        <div className={styles.glow} aria-hidden="true" />
        <div className={styles.bloomA} aria-hidden="true" />
        <div className={styles.bloomB} aria-hidden="true" />

        <div className={styles.placeholder}>
          <div className={styles.placeholderIcon} aria-hidden="true">
            <Icon name="rocket-02" variant="duo" size={36} />
          </div>
          <div className={styles.placeholderBadge}>Fase 2 · em breve</div>
          <h1 className={styles.placeholderTitle}>
            Smart Boarding pra <em className={styles.placeholderAccent}>quem lidera a empresa</em>
          </h1>
          <p className={styles.placeholderBody}>
            O fluxo de admin tem outra cara · coleta dados básicos da empresa, configura preferências
            iniciais e dá um tour rápido pela ferramenta. Ainda estamos desenhando essa parte com calma.
          </p>
          <p className={styles.placeholderBody}>
            Por enquanto, o Smart Boarding está disponível pros perfis Líder e Colaborador. Troque o
            profile pela DevFloatingBar pra ver o fluxo do colaborador novo.
          </p>
          <button type="button" className={styles.btnPrimary} onClick={exit}>
            Voltar pra ferramenta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.bloomA} aria-hidden="true" />
      <div className={styles.bloomB} aria-hidden="true" />
      <OnboardingPlayer onRequestExit={() => setConfirmExit(true)} />

      {confirmExit && (
        <div className={styles.exitModalBackdrop} role="dialog" aria-modal="true" aria-labelledby="exit-title">
          <div className={styles.exitModal}>
            <h2 id="exit-title" className={styles.exitTitle}>Sair do onboarding?</h2>
            <p className={styles.exitBody}>
              Seu progresso fica salvo · você pode retomar a qualquer momento de onde parou.
            </p>
            <div className={styles.exitActions}>
              <button type="button" className={styles.btnGhost} onClick={() => setConfirmExit(false)}>
                Continuar
              </button>
              <button type="button" className={styles.btnPrimary} onClick={handleConfirmExit}>
                Sair e retomar depois
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SmartBoarding;
