import { useEffect, useState, useCallback } from 'react';
import { useReducedMotion } from './useReducedMotion';

interface UseTypewriterOptions {
  speed?: number;
  startWhen?: boolean;
}

interface UseTypewriterResult {
  displayed: string;
  done: boolean;
  skip: () => void;
}

interface TypewriterState {
  text: string;
  displayed: string;
  done: boolean;
}

/* setTimeout recursivo · rate humano (~28ms/char) já fica abaixo do framerate.
   Quando reduced-motion ou typing desligado · output derivado direto do render
   sem tocar em state, evitando setState-in-effect. */
export function useTypewriter(
  text: string,
  options: UseTypewriterOptions = {},
): UseTypewriterResult {
  const { speed = 28, startWhen = true } = options;
  const reduced = useReducedMotion();
  const [state, setState] = useState<TypewriterState>({
    text,
    displayed: '',
    done: false,
  });

  /* Reset durante render quando o texto-alvo muda · padrão "derived state from
     props" oficial do React. */
  if (state.text !== text) {
    setState({ text, displayed: '', done: false });
  }

  useEffect(() => {
    if (!startWhen || reduced) return;
    if (state.text !== text) return;
    if (state.displayed.length >= text.length) return;

    let cancelled = false;
    let index = state.displayed.length;

    function tick() {
      if (cancelled) return;
      index += 1;
      const next = text.slice(0, index);
      setState((prev) =>
        prev.text === text
          ? { text, displayed: next, done: index >= text.length }
          : prev,
      );
      if (index < text.length) {
        window.setTimeout(tick, speed);
      }
    }

    const handle = window.setTimeout(tick, speed);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [text, startWhen, reduced, speed, state.text, state.displayed.length]);

  const skip = useCallback(() => {
    setState({ text, displayed: text, done: true });
  }, [text]);

  /* Derived output · reduced motion ou typing desligado mostram texto cheio
     sem precisar de setState. */
  if (reduced) {
    return { displayed: text, done: true, skip };
  }
  if (!startWhen && state.displayed.length === 0) {
    return { displayed: '', done: false, skip };
  }
  return { displayed: state.displayed, done: state.done, skip };
}
