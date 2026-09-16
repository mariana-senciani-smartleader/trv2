import { useState } from 'react';
import { Crown, Shield, Users, User, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import { useProfile } from '../../hooks/useProfile';
import { useDevMode } from '../../hooks/useDevMode';
import styles from './WhiteboardWelcomeModal.module.css';

import type { ProfileRole } from '../../contexts/ProfileContext';
type Step = 'welcome' | 'select';

interface ProfileOption {
  id: ProfileRole;
  label: string;
  description: string;
  icon: typeof Shield;
  iconClass: string;
}

const PROFILES: ProfileOption[] = [
  { id: 'superadmin', label: 'Super Admin', description: 'Operação interna Smartleader', icon: Crown, iconClass: styles.profileCardIconSuperadmin },
  { id: 'admin', label: 'Administrador', description: 'Acesso completo ao sistema', icon: Shield, iconClass: styles.profileCardIconAdmin },
  { id: 'admin-unit', label: 'Administrador comum', description: 'Administra apenas a própria unidade', icon: Shield, iconClass: styles.profileCardIconAdmin },
  { id: 'leader', label: 'Líder', description: 'Gestão de equipe e metas', icon: Users, iconClass: styles.profileCardIconLeader },
  { id: 'collaborator', label: 'Colaborador', description: 'Visão individual e tarefas', icon: User, iconClass: styles.profileCardIconCollab },
];

interface WhiteboardWelcomeModalProps {
  open: boolean;
  onSelect: (profile: ProfileRole) => void;
}

export default function WhiteboardWelcomeModal({ open, onSelect }: WhiteboardWelcomeModalProps) {
  const { setProfile } = useProfile();
  const { dismissWelcome } = useDevMode();
  const [step, setStep] = useState<Step>('welcome');

  if (!open) return null;

  function handleSelect(profileId: ProfileRole) {
    setProfile(profileId);
    dismissWelcome();
    onSelect(profileId);
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Nutshell Whiteboard Creation">

        {step === 'welcome' && (
          <div className={styles.welcomeStep}>
            <div className={styles.welcomeIcon}>
              <div className={styles.welcomeIconRing2} />
              <div className={styles.welcomeIconRing1} />
              <div className={styles.welcomeIconOrbit} />
              <div className={styles.welcomeIconCircle} />
              <Sparkles size={40} strokeWidth={1.5} className={styles.welcomeIconInner} />
            </div>

            <div className={styles.welcomeTextBlock}>
              <h2 className={styles.welcomeTitle}>
                Bem-vindo ao <span className={styles.welcomeTitleAccent}>Whiteboard</span>
              </h2>
              <p className={styles.welcomeSubtitle}>
                O canvas de criação do Nutshell. Construa, visualize e entregue experiências production-ready alinhadas ao Design System.
              </p>
            </div>

            <button
              className={styles.welcomeButton}
              type="button"
              onClick={() => setStep('select')}
            >
              Iniciar sessão
              <ArrowRight size={16} strokeWidth={2} />
            </button>

            <span className={styles.footerText}>Build. Preview. Ship.</span>
          </div>
        )}

        {step === 'select' && (
          <div className={styles.stepContent}>
            {/* Hero */}
            <div className={styles.hero}>
              <div className={styles.heroHeading}>
                <span className={styles.heroLine1}>Choose your</span>
                <span className={styles.heroLine2}>Perspective</span>
              </div>
              <div className={styles.heroBadge}>
                <span className={styles.heroBadgeName}>Nutshell</span>
                <span className={styles.heroBadgeSub}>Whiteboard Creation</span>
              </div>
            </div>

            {/* Body */}
            <div className={styles.body}>
              <p className={styles.tagline}>
                Selecione o perfil que deseja utilizar para iniciar sua sessão de criação.
              </p>

              <div className={styles.profiles}>
                {PROFILES.map((profile) => {
                  const Icon = profile.icon;
                  return (
                    <button
                      key={profile.id}
                      className={styles.profileCard}
                      type="button"
                      onClick={() => handleSelect(profile.id)}
                    >
                      <div className={`${styles.profileCardIcon} ${profile.iconClass}`}>
                        <Icon size={18} strokeWidth={1.8} />
                      </div>
                      <div className={styles.profileCardInfo}>
                        <span className={styles.profileCardName}>{profile.label}</span>
                        <span className={styles.profileCardDesc}>{profile.description}</span>
                      </div>
                      <ChevronRight size={14} strokeWidth={1.8} className={styles.profileCardArrow} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className={styles.footer}>
              <span className={styles.footerText}>Build. Preview. Ship.</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
