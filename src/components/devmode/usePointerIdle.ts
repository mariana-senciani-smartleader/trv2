import { useEffect, useRef, useState } from 'react';

/**
 * `true` quando o ponteiro fica `delay` ms sem se mover.
 *
 * Serve às abas de dev na borda esquerda: paradas, elas se recolhem pra dentro
 * da lateral; ao primeiro movimento, voltam. A ideia é que a ferramenta não
 * dispute atenção com a tela quando ninguém está mirando nela.
 *
 * **Começa armado.** Se a página carrega e o mouse nunca se move, as abas se
 * recolhem sozinhas · o contrário deixaria a afordância pendurada pra sempre em
 * quem abriu a aba e foi fazer outra coisa.
 *
 * O `mousemove` reposiciona o timer a cada evento (uns 60/s). É barato:
 * `clearTimeout` + `setTimeout` não alocam nada relevante, e `setIdle(false)`
 * com o mesmo valor não redesenha · o React descarta o update.
 *
 * Só `mousemove` de propósito: rolagem e toque não são "mirar", e reagir a eles
 * faria a aba piscar em quem só está lendo a tela.
 */
export function usePointerIdle(delay: number): boolean {
  const [idle, setIdle] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const arm = () => {
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setIdle(true), delay);
    };

    const wake = () => {
      setIdle(false);
      arm();
    };

    document.addEventListener('mousemove', wake, { passive: true });
    arm();

    return () => {
      document.removeEventListener('mousemove', wake);
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [delay]);

  return idle;
}

/** 500ms · tempo de "parei de mexer", não de "saí da tela". */
export const IDLE_DELAY_MS = 500;
