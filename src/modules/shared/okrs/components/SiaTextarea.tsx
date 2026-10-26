import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon, Sparkle } from '@smartleader/ui';
import { AlignJustify, AlignLeft, AudioLines } from 'lucide-react';
import formStyles from '../styles/forms.module.css';
import styles from '../styles/sia-textarea.module.css';

type SiaAction = 'improve' | 'grammar' | 'translate' | 'longer' | 'shorter' | 'tone' | 'prompt';

interface SiaTextareaProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  /** Contexto pra a SIA gerar uma sugestão plausível (ex.: nome do OKR/KR). */
  context?: string;
}

/**
 * Sugestão simulada da SIA (protótipo · sem backend). Gera um texto plausível
 * conforme a ação escolhida, usando o contexto (nome do OKR/KR) quando houver.
 */
function buildSuggestion(action: SiaAction, context: string, current: string, prompt: string): string {
  const subject = context.trim() || 'este objetivo';
  const text = current.trim();
  switch (action) {
    case 'improve':
      return `Impulsionar ${subject} com foco em resultados mensuráveis, priorizando as ações de maior impacto e o acompanhamento contínuo da evolução ao longo do ciclo.`;
    case 'grammar': {
      if (!text) return `Garantir a clareza e a consistência de ${subject}, alinhando as iniciativas às metas do ciclo.`;
      // Limpeza leve · capitaliza a inicial e garante pontuação final.
      const cleaned = `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
      return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
    }
    case 'translate':
      return `Drive ${subject} forward with measurable results, prioritizing high-impact actions and continuous follow-up throughout the cycle.`;
    case 'longer':
      return `Impulsionar ${subject} ao longo do ciclo, detalhando as principais iniciativas, responsáveis e marcos de acompanhamento. O foco é assegurar progresso constante, remover bloqueios cedo e manter o time alinhado aos resultados-chave priorizados.`;
    case 'shorter':
      return `Impulsionar ${subject} com foco em resultados mensuráveis.`;
    case 'tone':
      return `Vamos juntos impulsionar ${subject}! A ideia é manter o time engajado, celebrando cada avanço e ajustando o rumo sempre que necessário.`;
    case 'prompt':
    default:
      return prompt.trim()
        ? `${prompt.trim().charAt(0).toUpperCase()}${prompt.trim().slice(1)}: foco em resultados mensuráveis e acompanhamento contínuo ao longo do ciclo.`
        : `Impulsionar ${subject} com foco em resultados mensuráveis.`;
  }
}

/**
 * Campo de Descrição com assistente SIA embutido (preenchimento + previsão de
 * texto). Vazio: mostra o sparkle + instrução. Pressionar espaço no campo vazio
 * abre o popover da SIA (input livre + ações Sugerido/Editar). As ações simulam
 * a geração streamando o texto no campo · ver .sml-ui-pending/ pra promover ao DS.
 */
export default function SiaTextarea({ id, value, onChange, maxLength, context = '' }: SiaTextareaProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [anchor, setAnchor] = useState<{ top: number; left: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  /* Popover portalado pra document.body · ancorado ao campo (recalcula em
     scroll/resize). Escapa o `overflow: hidden` do Modal sem ser cortado. */
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const r = rootRef.current?.getBoundingClientRect();
      if (r) setAnchor({ top: r.top, left: r.left, width: r.width });
    };
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      const t = event.target as Node;
      if (rootRef.current?.contains(t)) return;
      if (popoverRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  useEffect(
    () => () => {
      if (streamRef.current) window.clearInterval(streamRef.current);
    },
    [],
  );

  const stream = (target: string) => {
    if (streamRef.current) window.clearInterval(streamRef.current);
    let i = 0;
    setStreaming(true);
    streamRef.current = window.setInterval(() => {
      i = Math.min(i + 2, target.length);
      onChange(target.slice(0, i));
      if (i >= target.length) {
        if (streamRef.current) window.clearInterval(streamRef.current);
        streamRef.current = null;
        setStreaming(false);
      }
    }, 18);
  };

  const runAction = (action: SiaAction) => {
    const next = buildSuggestion(action, context, value, prompt);
    setOpen(false);
    setPrompt('');
    stream(next);
  };

  const showHint = value === '' && !open && !streaming;

  return (
    <div className={styles.root} ref={rootRef}>
      <textarea
        id={id}
        className={formStyles.textarea}
        value={value}
        maxLength={maxLength}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === ' ' && value === '' && !open && !streaming) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      />

      {showHint && (
        <span className={styles.hint} aria-hidden="true">
          <span className={styles.hintSparkle}>
            <Sparkle size={16} animate />
          </span>
          Escreva ou pressione a barra de espaço para a SIA
        </span>
      )}

      {value !== '' && !open && !streaming && (
        <button
          type="button"
          className={styles.cornerButton}
          aria-label="Abrir a SIA"
          onClick={() => setOpen(true)}
        >
          <Sparkle size={16} animate ariaLabel="SIA" />
        </button>
      )}

      {open && anchor && createPortal(
        <div
          ref={popoverRef}
          className={styles.popover}
          style={{
            position: 'fixed',
            top: anchor.top,
            left: anchor.left,
            width: anchor.width,
            right: 'auto',
            zIndex: 200,
          }}
        >
          <div className={styles.inputRow}>
            <span className={styles.inputSparkle}>
              <Sparkle size={18} animate ariaLabel="SIA" />
            </span>
            <input
              ref={inputRef}
              className={styles.input}
              placeholder="Peça algo para a SIA"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  runAction('prompt');
                } else if (e.key === 'Escape') {
                  setOpen(false);
                }
              }}
            />
            <button
              type="button"
              className={styles.send}
              aria-label="Enviar para a SIA"
              disabled={prompt.trim() === ''}
              onClick={() => runAction('prompt')}
            >
              <Icon name="arrow-up" size={16} strokeWidth={2.5} />
            </button>
          </div>

          <ul className={styles.menu}>
            <li className={styles.section}>Sugerido</li>
            <li>
              <button type="button" className={styles.item} onClick={() => runAction('improve')}>
                <Icon name="stars-01" size={16} className={`${styles.itemIcon} ${styles.iconViolet}`} />
                Melhorar texto
              </button>
            </li>
            <li>
              <button type="button" className={styles.item} onClick={() => runAction('grammar')}>
                <Icon name="check" size={16} className={`${styles.itemIcon} ${styles.iconViolet}`} />
                Corrigir gramática
              </button>
            </li>
            <li>
              <button type="button" className={styles.item} onClick={() => runAction('translate')}>
                <Icon name="translate-01" size={16} className={`${styles.itemIcon} ${styles.iconGreen}`} />
                Traduzir para
                <Icon name="chevron-right" size={16} className={styles.itemChevron} />
              </button>
            </li>
            <li className={styles.separator} aria-hidden="true" />
            <li className={styles.section}>Editar</li>
            <li>
              <button type="button" className={styles.item} onClick={() => runAction('longer')}>
                <AlignJustify size={16} className={`${styles.itemIcon} ${styles.iconViolet}`} />
                Mais longo
              </button>
            </li>
            <li>
              <button type="button" className={styles.item} onClick={() => runAction('shorter')}>
                <AlignLeft size={16} className={`${styles.itemIcon} ${styles.iconViolet}`} />
                Mais curto
              </button>
            </li>
            <li>
              <button type="button" className={styles.item} onClick={() => runAction('tone')}>
                <AudioLines size={16} className={`${styles.itemIcon} ${styles.iconViolet}`} />
                Mudar tom
              </button>
            </li>
          </ul>
        </div>,
        document.body,
      )}
    </div>
  );
}
