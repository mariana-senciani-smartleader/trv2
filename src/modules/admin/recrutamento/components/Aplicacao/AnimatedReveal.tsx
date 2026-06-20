import { useEffect, useRef, useState, type ReactNode, type TransitionEvent } from 'react';
import styles from './AnimatedReveal.module.css';

export interface AnimatedRevealProps {
  /** Controla visibilidade · true = expandido, false = colapsado. */
  show: boolean;
  /** Conteúdo renderizado dentro do clipping shell. */
  children: ReactNode;
  /** Permite override por consumer · principalmente pra debug/teste. */
  className?: string;
}

/* AnimatedReveal · wrapper que esconde/mostra conteúdo com transição suave.

   Usa o canonical "grid-template-rows 0fr↔1fr" trick · 3 níveis:
   · .wrap · grid container animado (0fr↔1fr) + opacity
   · .inner · clipping shell (overflow:hidden, min-height:0, SEM padding/border)
   · .content · slot livre pro children

   ── Por que mount/unmount? ─────────────────────────────────────────
   Sem desmontar, um item escondido (altura 0) ainda ocupa slot no flex
   parent · o `gap` do parent é aplicado nos dois lados (24px+24px=48px
   sobrando entre vizinhos visíveis). Pra evitar esse artefato:

   · `show=true` → mount imediato + rAF×2 antes de `visible=true`
     (mount pra o primeiro paint renderizar com 0fr, depois rAF dispara
     a transição pra 1fr · framerate-perfeito, sem flash)
   · `show=false` → `visible=false` dispara colapso · onTransitionEnd
     com propertyName 'grid-template-rows' aciona desmount

   Resultado · quando colapsado de verdade, o elemento sai do DOM e
   o gap do flex parent normaliza. Durante a transição o item está
   visível e sumindo suavemente.

   Suporte · Chrome 117+, Safari 17+, Firefox 121+. Respeita
   prefers-reduced-motion (transição instantânea). */
export function AnimatedReveal({ show, children, className }: AnimatedRevealProps) {
  const [mounted, setMounted] = useState(show);
  const [visible, setVisible] = useState(show);
  /* isFullyShown · true só quando a transição de expand TERMINOU. Usado
     pra liberar overflow:visible no .inner · permite que focus rings de
     Inputs (4px box-shadow) e popups absolutos escapem do clipping shell.
     Durante a transição (open OU close) fica false · overflow:hidden
     ativo · grid-trick clipa corretamente. */
  const [isFullyShown, setIsFullyShown] = useState(show);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (show) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- monta o nó e dispara a transição via double-rAF · estado de animação coordenado com CSS, não derivável em render
      setMounted(true);
      /* Double-rAF · garante que o browser pintou o estado inicial com
         grid-template-rows:0fr antes de transicionar pra 1fr. Sem o
         double-rAF, o React batches e a transição não dispara. */
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => {
        if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      };
    }
    /* Closing · PRIMEIRO desliga overflow:visible (overflow volta a ser
       hidden imediatamente · clipa o conteúdo durante a anim de collapse).
       DEPOIS triggera collapse via visible=false. React batches os 2
       setState num único render · sem flicker. */
    setIsFullyShown(false);
    setVisible(false);
    /* Não desmonta aqui · onTransitionEnd cuida do unmount depois da
       transição terminar. */
  }, [show]);

  function handleTransitionEnd(e: TransitionEvent<HTMLDivElement>) {
    /* Só reage quando a transição de grid-template-rows acaba · filter
       evita race com transição de opacity (mesmo elemento, props
       diferentes). */
    if (e.propertyName !== 'grid-template-rows') return;
    if (visible && show) {
      /* Expand terminou · libera overflow:visible. */
      setIsFullyShown(true);
    } else if (!visible && !show) {
      /* Collapse terminou · desmonta. */
      setMounted(false);
    }
  }

  if (!mounted) return null;

  const wrapClass = [styles.wrap, className].filter(Boolean).join(' ');
  return (
    <div
      className={wrapClass}
      data-show={visible}
      aria-hidden={!visible}
      onTransitionEnd={handleTransitionEnd}
    >
      <div className={styles.inner} data-fully-shown={isFullyShown}>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
