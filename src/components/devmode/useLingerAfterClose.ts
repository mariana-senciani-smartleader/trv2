import { useEffect, useRef, useState } from 'react';

/** 500ms · tempo de a aba se apresentar inteira antes de encolher. */
export const LINGER_MS = 500;

/**
 * `true` durante `ms` logo depois de `open` virar `false`.
 *
 * Serve à sequência de fechar a barra de dev: ela desliza pra esquerda, vira a
 * aba **inteira**, e só então encolhe pra microaba. Sem essa carência a aba
 * nasceria já encolhida · no instante do fechamento o ponteiro está no botão de
 * fechar, no rodapé da barra, e não na coluna do menu, então a regra de posição
 * a recolheria na hora. O usuário veria a barra sumir e nada aparecer.
 *
 * É a exceção do invariante 10 (`setState` em effect): não há como derivar isto
 * do render · o gatilho é uma TRANSIÇÃO de estado, e a saída depende de tempo.
 */
export function useLingerAfterClose(open: boolean, ms = LINGER_MS): boolean {
  const [lingering, setLingering] = useState(false);
  const wasOpen = useRef(open);

  useEffect(() => {
    const fechou = wasOpen.current && !open;
    wasOpen.current = open;
    if (!fechou) return;

    setLingering(true);
    const id = window.setTimeout(() => setLingering(false), ms);
    return () => window.clearTimeout(id);
  }, [open, ms]);

  return lingering;
}
