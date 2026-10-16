import { useEffect, useState } from 'react';

/** A coluna do menu · `<aside>` do AppShell, o único da página. */
const MENU_COLUMN = 'aside[class*="sidebar"]';

/** Releitura da geometria no máximo a cada 250ms · ver comentário abaixo. */
const REMEASURE_MS = 250;

/**
 * `true` enquanto o ponteiro está dentro da coluna do menu lateral.
 *
 * É o gatilho das abas de dev na borda esquerda: elas aparecem quando o mouse
 * entra na coluna e se recolhem quando ele sai. A versão anterior reagia a
 * QUALQUER movimento e recolhia por inatividade · isso fazia as abas piscarem na
 * tela inteira, inclusive pra quem estava só lendo o conteúdo do outro lado.
 * Ligar a aparição ao lugar onde elas moram é mais previsível: a ferramenta
 * responde quando você vai até ela.
 *
 * **Geometria, não `mouseenter` no elemento.** As abas são `position: fixed` e
 * vivem fora do `<aside>` no DOM, mas POR CIMA dele na tela (x 0 a 26, dentro
 * dos 0 a 68 da coluna). Com listener de entrada/saída no elemento, mover o
 * mouse do menu pra cima da aba dispararia `mouseleave` do `<aside>` justo no
 * gesto de clicar nela. Comparar a coordenada com o retângulo não tem esse
 * buraco.
 *
 * O retângulo é relido no máximo a cada 250ms em vez de a cada evento ·
 * `getBoundingClientRect` força cálculo de layout, e a 60 eventos por segundo
 * isso é trabalho à toa. O intervalo cobre a troca de variante do menu
 * (expandido/recolhido), que muda a largura da coluna.
 */
export function usePointerInMenuColumn(): boolean {
  const [inside, setInside] = useState(false);

  useEffect(() => {
    let rect: DOMRect | null = null;
    let measuredAt = 0;

    const column = (now: number) => {
      if (!rect || now - measuredAt > REMEASURE_MS) {
        rect = document.querySelector(MENU_COLUMN)?.getBoundingClientRect() ?? null;
        measuredAt = now;
      }
      return rect;
    };

    const handleMove = (event: MouseEvent) => {
      const r = column(event.timeStamp);
      setInside(
        r !== null
          && event.clientX >= r.left
          && event.clientX <= r.right
          && event.clientY >= r.top
          && event.clientY <= r.bottom,
      );
    };

    /* Ponteiro fora da janela não está na coluna · sem isso a aba ficaria
       pendurada quando o mouse sai pela lateral esquerda. */
    const handleLeave = () => setInside(false);

    document.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return inside;
}
