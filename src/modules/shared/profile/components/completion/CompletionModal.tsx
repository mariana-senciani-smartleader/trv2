import { Button, Modal } from '@smartleader/ui';
import ProfileCompleteBadge from './ProfileCompleteBadge';
import styles from './CompletionModal.module.css';

export interface CompletionModalProps {
  open: boolean;
  onClose: () => void;
  /** Primeiro nome, pra tratar a pessoa pelo nome no texto. */
  firstName: string;
  avatarUrl: string;
}

/**
 * Modal comemorativo de 100% · substitui o alerta de topo da rodada 1.
 *
 * Banner de comemoração, foto quadrada da pessoa com o selo no canto inferior
 * direito, e dois cards de desbloqueio em neomorphism: o selo e uma miniatura
 * do perfil completo. O confete vive fora daqui (`CompletionConfetti`), porque
 * cruza a tela inteira e não só o modal.
 *
 * O selo aqui vai **sem tooltip**: a informação que ele carrega já está escrita
 * ao lado, em texto.
 *
 * Banner: foto do Unsplash (Jason Leung · festa sem pessoas), em
 * `public/images/celebration-banner.jpg`.
 */
export function CompletionModal({ open, onClose, firstName, avatarUrl }: CompletionModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      headerType="centerAligned"
      closeButton={false}
      className={styles.modal}
      heroFullBleed
      hero={
        <div className={styles.hero}>
          <img className={styles.heroImage} src="/images/celebration-banner.jpg" alt="" />

          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Fechar"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M12 4 4 12M4 4l8 8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <div className={styles.avatarWrap}>
            <img className={styles.avatar} src={avatarUrl} alt="" />
            <span className={styles.avatarSeal}>
              <ProfileCompleteBadge withTooltip={false} size={30} />
            </span>
          </div>
        </div>
      }
      title={<span className={styles.title}>Perfil 100% completo!</span>}
      subtitle={
        <>
          Agora você pode ostentar o seu selo, {firstName}!
          <br />
          Seu perfil está completo e visível para todo o seu time.
        </>
      }
      actions={
        <Button variant="primary" size="md" onClick={onClose}>
          Ver meu perfil
        </Button>
      }
    >
      <div className={styles.unlocks}>
        <span className={styles.unlocksTitle}>o que você desbloqueia</span>

        <div className={styles.unlockGrid}>
          <div className={styles.unlockCard}>
            <span className={styles.unlockArt}>
              <ProfileCompleteBadge withTooltip={false} size={44} />
            </span>
            <span className={styles.unlockLabel}>Selo de perfil completo</span>
          </div>

          <div className={styles.unlockCard}>
            {/* Miniatura do perfil · wireframe simples, só pra simbolizar. */}
            <span className={styles.unlockArt}>
              <span className={styles.screen} aria-hidden="true">
                <span className={styles.screenCover} />
                <span className={styles.screenRow}>
                  <span className={styles.screenAvatar} />
                  <span className={styles.screenLines}>
                    <span className={styles.screenLine} style={{ '--i': 0 } as React.CSSProperties} />
                    <span
                      className={`${styles.screenLine} ${styles.screenLineShort}`}
                      style={{ '--i': 1 } as React.CSSProperties}
                    />
                  </span>
                </span>
                <span className={styles.screenTabs}>
                  <span className={styles.screenTab} />
                  <span className={`${styles.screenTab} ${styles.screenTabOn}`} />
                  <span className={styles.screenTab} />
                </span>
                {/* Dois blocos, uma linha só · com quatro em 2x2 o wireframe
                    ficava quase quadrado e mais alto que o slot da arte,
                    encostando no rótulo de baixo. */}
                <span className={styles.screenBlocks}>
                  <span className={styles.screenBlock} style={{ '--i': 2 } as React.CSSProperties} />
                  <span className={styles.screenBlock} style={{ '--i': 3 } as React.CSSProperties} />
                </span>
              </span>
            </span>
            <span className={styles.unlockLabel}>Perfil completo para o time</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default CompletionModal;
