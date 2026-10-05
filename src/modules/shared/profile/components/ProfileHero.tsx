import type { ReactNode } from 'react';
import { Button, Icon, Tabs } from '@smartleader/ui';
import type { EmployeeProfile } from '../data/mockProfile';
import { PROFILE_TABS } from '../data/mockProfile';

/** Aba que recebe a contagem de pendências. */
const PENDING_TAB = 'Perfil';
import CompletionConfetti from './completion/CompletionConfetti';
import ProfileCompleteBadge from './completion/ProfileCompleteBadge';
import styles from './ProfileHero.module.css';

export interface ProfileHeroProps {
  profile: EmployeeProfile;
  activeTab: string;
  onTabChange: (label: string) => void;
  /** Aos 100% o selo entra ao lado do nome. */
  isComplete: boolean;
  /** Quantos itens faltam · vira a contagem na aba Perfil. Zero esconde. */
  pendingCount: number;
  celebrating: boolean;
  /** Pulso temporário na foto · destino do item "Foto de perfil". */
  photoPulsing?: boolean;
  onClose: () => void;
  /** Controles do protótipo · ancorados no canto superior esquerdo da capa. */
  controls: ReactNode;
}

/**
 * Topo da tela de perfil · capa, identidade e abas, nessa ordem.
 *
 * A tela é full screen (sem menu lateral e sem header do sistema), então o ×
 * no canto superior direito é a única saída. O informe de completude **não**
 * vive aqui: ele fica abaixo das abas, com o recuo do conteúdo · no header
 * competia com a identidade da pessoa (análise rev 2).
 */
export function ProfileHero({
  profile,
  activeTab,
  onTabChange,
  isComplete,
  pendingCount,
  celebrating,
  photoPulsing = false,
  onClose,
  controls,
}: ProfileHeroProps) {
  return (
    <section className={styles.hero}>
      <div className={styles.cover} style={{ backgroundImage: `url(${profile.coverUrl})` }}>
        {celebrating && <CompletionConfetti />}

        <div className={styles.coverAction}>
          <Button
            variant="secondary"
            size="sm"
            iconLeading={<Icon name="camera-01" variant="single" size={16} strokeWidth={1.75} />}
          >
            Trocar foto de capa
          </Button>
        </div>

        {controls}

        <button type="button" className={styles.close} onClick={onClose} aria-label="Fechar perfil">
          <Icon name="x-close" variant="single" size={18} strokeWidth={2} />
        </button>
      </div>

      {/* Identidade e média com espaçamento uniforme entre os conjuntos. */}
      <div className={styles.identity}>
        <div className={styles.identityGroup}>
          <img
            id="profile-photo"
            className={`${styles.avatar} ${photoPulsing ? styles.avatarPulsing : ''}`}
            src={profile.avatarUrl}
            alt={profile.name}
          />

          <div className={styles.identityText}>
            <div className={styles.nameRow}>
              <h1 className={styles.name}>{profile.name}</h1>
              {isComplete && <ProfileCompleteBadge />}
            </div>

            {/* Cargo e liderança em linhas próprias · lado a lado com um
                divisor no meio, a identidade virava uma faixa larga e rala
                embaixo do nome. Empilhadas, nome, cargo e líder leem como um
                bloco de texto só. */}
            <p className={styles.meta}>{profile.role}, {profile.area}</p>
            <p className={styles.meta}>
              <strong className={styles.metaStrong}>Líder Direto:</strong> {profile.managerName}
            </p>
          </div>
        </div>

        <div className={styles.score}>
          <span className={styles.scoreLabel}>
            Média
            {/* Só a marcação: `Icon` cru em vez de `HelpIcon`, que arrasta um
                tooltip no hover. O ícone fica decorativo, fora da árvore de
                acessibilidade e sem foco. */}
            <Icon
              name="help-circle"
              variant="single"
              size={14}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
          <span className={styles.scoreValue}>{profile.averageScore}</span>
        </div>
      </div>

      {/* `Tabs` do DS em `variant="underline"` (sml-ui 0.26+) no lugar do
          `ProfileTabs` local · traz o indicador que desliza entre as abas e a
          navegação por setas, que a versão local não tinha.

          A `.bar` continua local porque ela é a hairline **full bleed**: a
          linha do DS acompanha a largura da própria lista, e o header precisa
          dela atravessando a tela inteira. As duas caem no mesmo y. */}
      <div className={styles.tabsBar}>
        <div className={styles.tabsInner}>
          <Tabs
            variant="underline"
            items={PROFILE_TABS.map((tab) =>
              tab.label === PENDING_TAB && pendingCount > 0
                ? { label: tab.label, badge: pendingCount }
                : { label: tab.label },
            )}
            value={activeTab}
            onChange={onTabChange}
            aria-label="Seções do colaborador"
          />
        </div>
      </div>
    </section>
  );
}

export default ProfileHero;
