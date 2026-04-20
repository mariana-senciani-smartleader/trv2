import { useEffect, useState } from 'react';
import { Gift, Play, Sparkles, X } from 'lucide-react';
import type { NewsPopVariant } from '../../contexts/NewsPopContext';
import styles from './NewsPop.module.css';

interface NewsPopProps {
  variant: NewsPopVariant;
  onClose: () => void;
}

const COPY = {
  image: {
    title: 'Novas configurações já disponíveis para você usar!',
    body: 'Descubra as novas funcionalidades do Smartleader. Personalize sua experiência com uma interface otimizada que facilita o acesso às ferramentas. Acompanhe seu progresso de forma interativa e aproveite cada recurso.',
  },
  gif: {
    title: 'Novas configurações já disponíveis para você usar!',
    body: 'Descubra as novas funcionalidades do Smartleader. Personalize sua experiência com uma interface otimizada que facilita o acesso às ferramentas. Acompanhe seu progresso de forma interativa e aproveite cada recurso.',
  },
  video: {
    title: 'Desbloqueie todo o potencial',
    body: 'Automatize processos, obtenha insights poderosos e tome decisões estratégicas com confiança.',
  },
} as const;

export default function NewsPop({ variant, onClose }: NewsPopProps) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  function handleClose() {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onClose, 240);
  }

  const copy = COPY[variant];

  return (
    <div
      className={`${styles.pop} ${styles[`variant_${variant}`]} ${closing ? styles.closing : ''}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="newspop-title"
    >
      <span className={styles.caret} aria-hidden="true" />

      <button
        type="button"
        className={styles.closeButton}
        aria-label="Fechar"
        onClick={handleClose}
      >
        <X size={20} strokeWidth={2} />
      </button>

      <div className={styles.media}>
        {variant === 'image' && <ImageMockup />}
        {variant === 'gif' && <GifMockup />}
        {variant === 'video' && <VideoMockup />}
      </div>

      <div className={styles.content}>
        {variant !== 'video' && (
          <span className={styles.badge}>
            <Gift size={12} strokeWidth={2} />
            Novo
          </span>
        )}

        {variant === 'video' ? (
          <>
            <div className={styles.heroHeading} aria-hidden="true">
              <span className={styles.heroPrefix}>Apresentamos a</span>
              <span className={styles.heroAccent}>
                SIA
                <Sparkles size={16} strokeWidth={2} className={styles.heroSparkle} />
              </span>
            </div>
            <div className={styles.textBlock}>
              <div className={styles.titleBody}>
                <p id="newspop-title" className={styles.title}>
                  {copy.title}
                </p>
                <p className={styles.body}>{copy.body}</p>
              </div>
              <button type="button" className={styles.linkButton}>
                Clique para saber mais
              </button>
            </div>
          </>
        ) : (
          <div className={styles.textBlock}>
            <p id="newspop-title" className={styles.title}>
              {copy.title}
            </p>
            <p className={styles.body}>{copy.body}</p>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        {variant === 'video' ? (
          <>
            <button type="button" className={styles.primaryButton}>
              Conferir novidades
            </button>
            <label className={styles.checkboxRow}>
              <input type="checkbox" className={styles.checkbox} />
              <span>Não mostrar novamente</span>
            </label>
          </>
        ) : (
          <>
            <button type="button" className={styles.secondaryButton} onClick={handleClose}>
              Entendi
            </button>
            <button type="button" className={styles.primaryButton}>
              Conferir novidades
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ImageMockup() {
  return (
    <div className={styles.mockupImage} aria-hidden="true">
      <div className={styles.mockupGrid} />
      <div className={styles.mockupScreen}>
        <div className={styles.mockupNav}>
          <img
            src="/assets/news/browser-controls.svg"
            alt=""
            className={styles.mockupControls}
          />
        </div>
        <div className={styles.mockupBanner} />
        <div className={styles.mockupHeadline} />
        <div className={styles.mockupSupport} />
        <div className={styles.mockupActionsRow}>
          <span className={styles.mockupActionMuted} />
          <span className={styles.mockupActionSolid} />
        </div>
        <div className={styles.mockupCard} />
      </div>
      <div className={styles.mockupPhone}>
        <img
          src="/assets/news/iphone-mockup.svg"
          alt=""
          className={styles.mockupPhoneFrame}
        />
        <div className={styles.mockupPhoneLogo} />
        <div className={styles.mockupPhoneBanner}>
          <span className={styles.mockupPhoneText} />
          <span className={styles.mockupPhoneAction} />
        </div>
      </div>
      <div className={styles.mockupFade} />
    </div>
  );
}

function GifMockup() {
  return (
    <div className={styles.mockupGif} aria-hidden="true">
      <div className={styles.gifTopBar}>
        <span className={styles.gifTab} />
        <span className={styles.gifTabActive} />
        <span className={styles.gifTab} />
      </div>
      <div className={styles.gifBody}>
        <div className={styles.gifSidebar}>
          <span className={styles.gifSideRow} />
          <span className={styles.gifSideRow} />
          <span className={styles.gifSideRow} />
          <span className={styles.gifSideRowActive} />
          <span className={styles.gifSideRow} />
        </div>
        <div className={styles.gifMain}>
          <div className={styles.gifRow}>
            <span className={styles.gifRowLine} />
            <span className={styles.gifPillBrand} />
            <span className={styles.gifPillMuted} />
          </div>
          <div className={styles.gifRow}>
            <span className={styles.gifRowLine} />
            <span className={styles.gifPillMuted} />
            <span className={styles.gifPillBrand} />
          </div>
          <div className={styles.gifRow}>
            <span className={styles.gifRowLine} />
            <span className={styles.gifPillBrand} />
            <span className={styles.gifPillBrand} />
          </div>
          <div className={styles.gifRow}>
            <span className={styles.gifRowLine} />
            <span className={styles.gifPillMuted} />
            <span className={styles.gifPillMuted} />
          </div>
        </div>
      </div>
    </div>
  );
}

function VideoMockup() {
  return (
    <div className={styles.mockupVideo} aria-hidden="true">
      <div className={styles.videoThumb}>
        <button type="button" className={styles.playButton} aria-label="Reproduzir vídeo">
          <Play size={14} strokeWidth={2} fill="currentColor" />
        </button>
      </div>
    </div>
  );
}
