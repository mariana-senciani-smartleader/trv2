import { useEffect, useState, type RefObject } from 'react';

/* Detecta se um elemento `position: sticky` está "grudado" (pinned) no topo do
   seu ancestor scrollável. Usado pelo WizardStepper pra só colapsar quando o
   stepper realmente atinge o topo (o header acima já saiu de vista) · em vez de
   um threshold fixo de scroll.

   Stuck quando `el.rect.top <= linhaDePin`, onde
   `linhaDePin = ancestorRect.top + cssTop` (cssTop = valor resolvido do `top`,
   ex `-32px`, lido via getComputedStyle). Quando grudado, o rect.top fica
   clampado na linha de pin (o sticky não passa dela), então não há flicker
   durante o scroll contínuo. */
export function useIsStuck(ref: RefObject<HTMLElement | null>): boolean {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    /* Acha o ancestor scrollável (AppShell usa overflow-y:auto no .content,
       não no window) · fallback window. */
    let scroller: HTMLElement | Window = window;
    let parent: HTMLElement | null = el.parentElement;
    while (parent) {
      const overflowY = window.getComputedStyle(parent).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') {
        scroller = parent;
        break;
      }
      parent = parent.parentElement;
    }

    /* Linha de pin (viewport) · o `top` do sticky é medido a partir do
       CONTENT-box do scroller (depois do border + padding-top). Aqui o
       `.content` tem padding-top 4xl e o stepper usa top:-4xl, então a linha
       de pin cai rente ao topo visível do scroller (abaixo do topbar).
       Recalculada no resize · durante o scroll o topo do scroller não muda. */
    let pinLine = 0;
    function measure() {
      const cssTop = parseFloat(window.getComputedStyle(el!).top) || 0;
      if (scroller === window) {
        pinLine = cssTop;
      } else {
        const s = scroller as HTMLElement;
        const cs = window.getComputedStyle(s);
        const borderTop = parseFloat(cs.borderTopWidth) || 0;
        const paddingTop = parseFloat(cs.paddingTop) || 0;
        pinLine = s.getBoundingClientRect().top + borderTop + paddingTop + cssTop;
      }
      update();
    }

    function update() {
      setStuck(el!.getBoundingClientRect().top <= pinLine + 1);
    }

    measure();
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      scroller.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
    };
  }, [ref]);

  return stuck;
}
