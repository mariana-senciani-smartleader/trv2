import { useEffect, useState } from 'react';

/* Pequena espera pra deixar o reveal animar a partir do estado inicial ·
   sem isso, React pode pular o frame em que `.stepEnter` é false. */
export function useRevealOnMount(): boolean {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setRevealed(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  return revealed;
}
