import { useCallback, useEffect, useRef, type RefObject } from 'react';

/* Acha o ancestral scrollável (overflow-y auto/scroll) · fallback window.
   Mesma lógica do useIsStuck (AppShell usa overflow-y:auto no .content). */
function findScroller(el: HTMLElement | null): HTMLElement | Window {
  let parent = el?.parentElement ?? null;
  while (parent) {
    const oy = window.getComputedStyle(parent).overflowY;
    if (oy === 'auto' || oy === 'scroll') return parent;
    parent = parent.parentElement;
  }
  return window;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export interface UseScrollSyncOptions {
  /** Coluna de config (esquerda · sticky + overflow próprio). */
  configColRef: RefObject<HTMLElement | null>;
  /** Coluna de preview (direita · rola com a página). */
  previewColRef: RefObject<HTMLElement | null>;
  /** Assinatura das seções visíveis · re-observa quando seções montam/desmontam. */
  revision: string;
}

/* Scroll-sync da etapa 2 · âncoras `[data-section=ID]` nas 2 colunas.
   (a) scroll-spy · rolar o preview → alinha a config na seção ativa.
   (b) scrollPreviewTo(id) · rola a página até a seção no preview + alinha a config.
   Anti-loop · flag programático suprime (a) enquanto (b) roda. */
export function useScrollSync({
  configColRef,
  previewColRef,
  revision,
}: UseScrollSyncOptions): { scrollPreviewTo: (sectionId: string) => void } {
  const programmaticRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  /* Alinha a config (scroll INTERNO via scrollTop · NÃO scrollIntoView, que
     rolaria a página porque .configCol é sticky+overflow). No-op se a config
     não tem scroll próprio (< 1024px vira static/empilhado). */
  const alignConfig = useCallback(
    (sectionId: string) => {
      const configCol = configColRef.current;
      if (!configCol) return;
      if (configCol.scrollHeight <= configCol.clientHeight + 1) return;
      const target = configCol.querySelector<HTMLElement>(
        `[data-section="${sectionId}"]`,
      );
      if (!target) return;
      const delta =
        target.getBoundingClientRect().top -
        configCol.getBoundingClientRect().top -
        8;
      configCol.scrollTo({
        top: configCol.scrollTop + delta,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    },
    [configColRef],
  );

  /* (b) Click na config → rola a página até a seção no preview + alinha a config. */
  const scrollPreviewTo = useCallback(
    (sectionId: string) => {
      const previewCol = previewColRef.current;
      if (!previewCol) return;
      const target = previewCol.querySelector<HTMLElement>(
        `[data-section="${sectionId}"]`,
      );
      if (!target) return; /* seção hidden · no-op gracioso */

      /* Marca scroll programático · suprime o observer (a) durante a animação
         (teto de 700ms · não confia em scrollend · Safari < 17 não tem). */
      programmaticRef.current = true;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        programmaticRef.current = false;
      }, 700);

      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      alignConfig(sectionId);
    },
    [previewColRef, alignConfig],
  );

  /* (a) Scroll-spy · observa as seções do preview · ao mudar a ativa, alinha a
     config. Re-observa quando `revision` muda (seções montam/desmontam). */
  useEffect(() => {
    const previewCol = previewColRef.current;
    if (!previewCol) return;
    const scroller = findScroller(previewCol);
    const root = scroller === window ? null : (scroller as HTMLElement);

    const anchors = previewCol.querySelectorAll<HTMLElement>('[data-section]');
    if (anchors.length === 0) return;

    const tops = new Map<string, number>();
    let lastActive = '';

    const observer = new IntersectionObserver(
      (entries) => {
        if (programmaticRef.current) return; /* anti-loop · (b) já alinhou */
        for (const e of entries) {
          const id = e.target.getAttribute('data-section');
          if (!id) continue;
          if (e.isIntersecting) tops.set(id, e.boundingClientRect.top);
          else tops.delete(id);
        }
        /* Seção ativa = a mais ao topo entre as que cruzam a linha ativa. */
        let bestId = '';
        let bestTop = Infinity;
        for (const [id, top] of tops) {
          if (top < bestTop) {
            bestTop = top;
            bestId = id;
          }
        }
        if (bestId && bestId !== lastActive) {
          lastActive = bestId;
          alignConfig(bestId);
        }
      },
      {
        root,
        /* Linha ativa ~ logo abaixo do stepper sticky colapsado (~68px). */
        rootMargin: '-80px 0px -80% 0px',
        threshold: 0,
      },
    );

    anchors.forEach((a) => observer.observe(a));
    return () => observer.disconnect();
  }, [previewColRef, alignConfig, revision]);

  /* Cleanup do timer no unmount. */
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  return { scrollPreviewTo };
}
