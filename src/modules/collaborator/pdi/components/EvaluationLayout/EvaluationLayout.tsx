import { useEffect, useRef, type ReactNode } from 'react';
import { ProfilePanel, type ProfilePanelStep } from '../ProfilePanel/ProfilePanel';
import type { Person } from '../../data/types';
import styles from './EvaluationLayout.module.css';

export interface EvaluationLayoutProps {
  person: Person;
  steps: ProfilePanelStep[];
  onClose: () => void;
  children: ReactNode;
  /** Barra inferior fixa (botões de etapa). Ausente = sem footer (read-only). */
  footer?: ReactNode;
  /** Painel docado à direita (mesma dinâmica do painel esquerdo) · ex.: drawer de PDI. */
  rightPanel?: ReactNode;
}

/**
 * O AppShell centraliza o conteúdo do módulo num wrapper com `max-width` +
 * padding. Pra esta experiência de "takeover" (painel colado ao menu, altura
 * cheia) neutralizamos esse padding/centro no elemento real (parent do
 * `#sl-module-content`) enquanto o layout está montado · revertendo no unmount
 * pra não afetar os outros módulos. Robusto a variantes de sidebar (não depende
 * de largura fixa) e a classes hasheadas do pacote.
 */
function useFullBleedContentWrapper(layoutRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const content = document.getElementById('sl-module-content');
    const wrapper = content?.parentElement;
    const layout = layoutRef.current;
    if (!content || !wrapper || !layout) return;

    /* Guarda os valores inline originais pra restaurar no unmount. */
    const prevWrapper = {
      padding: wrapper.style.padding,
      maxWidth: wrapper.style.maxWidth,
      margin: wrapper.style.margin,
      overflow: wrapper.style.overflow,
    };

    /* Full-bleed: mata padding/centro do wrapper do AppShell pra o painel colar
       na coluna do menu e ocupar toda a largura. */
    wrapper.style.padding = '0';
    wrapper.style.maxWidth = 'none';
    wrapper.style.margin = '0';
    wrapper.style.overflow = 'hidden';

    /* Em vez de "chutar" 100vh - topmenu, mede o offset real do topo do layout e
       fixa a altura exata até a base do viewport. Assim o footer (flex-shrink:0)
       fica sempre no rodapé e o conteúdo rola só internamente. Robusto a
       topmenu/subheader de qualquer altura. */
    const applyHeight = () => {
      const top = layout.getBoundingClientRect().top;
      layout.style.height = `${Math.max(0, window.innerHeight - top)}px`;
    };
    applyHeight();

    window.addEventListener('resize', applyHeight);
    return () => {
      window.removeEventListener('resize', applyHeight);
      wrapper.style.padding = prevWrapper.padding;
      wrapper.style.maxWidth = prevWrapper.maxWidth;
      wrapper.style.margin = prevWrapper.margin;
      wrapper.style.overflow = prevWrapper.overflow;
    };
  }, [layoutRef]);
}

export function EvaluationLayout({ person, steps, onClose, children, footer, rightPanel }: EvaluationLayoutProps) {
  const layoutRef = useRef<HTMLDivElement>(null);
  useFullBleedContentWrapper(layoutRef);

  return (
    <div className={styles.layout} ref={layoutRef}>
      <ProfilePanel person={person} steps={steps} onClose={onClose} />
      <div className={styles.main}>
        <div className={styles.content} data-eval-scroll>
          {children}
        </div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
      {rightPanel}
    </div>
  );
}
