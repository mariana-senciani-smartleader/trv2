import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';

import { useComponentPicker } from '../../hooks/useComponentPicker';
import {
  PICKER_TOGGLE_SELECTOR,
  describeElement,
  formatDescription,
  type ElementDescription,
} from './componentSource';
import styles from './ComponentPicker.module.css';

interface Hovered {
  rect: DOMRect;
  description: ElementDescription;
}



/* Camada de captura · só existe enquanto o modo está ligado.

   Ser montada/desmontada pelo pai é o que dispensa qualquer reset de estado em
   effect (invariante 10): o `hovered` nasce e morre com o modo.

   Os listeners ficam em `capture: true` no document, então o clique é
   interceptado antes de qualquer handler da aplicação · selecionar um botão não
   dispara a ação dele.

   O destaque e o rótulo têm `pointer-events: none`, senão o próprio overlay
   viraria o alvo do `elementFromPoint` e o seletor só enxergaria a si mesmo. */
function PickerOverlay({ onCopy }: { onCopy: (payload: string) => void }) {
  const { stop } = useComponentPicker();
  const { pathname } = useLocation();
  const [hovered, setHovered] = useState<Hovered | null>(null);

  const handleMove = useCallback((event: MouseEvent) => {
    const el = document.elementFromPoint(event.clientX, event.clientY);
    if (!el || el === document.documentElement || el === document.body) return;
    /* Não destaca o próprio gatilho · ele não é alvo de seleção. */
    if (el.closest(PICKER_TOGGLE_SELECTOR)) {
      setHovered(null);
      return;
    }
    setHovered({ rect: el.getBoundingClientRect(), description: describeElement(el) });
  }, []);

  const handleClick = useCallback(
    (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();

      /* `event.target` em vez de `elementFromPoint`: o clique já carrega o
         elemento mais profundo atingido, e ativação por TECLADO (Enter/Espaço
         no botão focado) chega com clientX/clientY = 0 · ali o
         `elementFromPoint` devolveria o canto superior esquerdo da tela. O
         ponto fica só como reserva pra eventos sintéticos sem target. */
      const el =
        event.target instanceof Element
          ? event.target
          : document.elementFromPoint(event.clientX, event.clientY);
      if (!el) return;

      /* Clique no próprio gatilho = desistir. Só desliga, não copia nada. */
      if (el.closest(PICKER_TOGGLE_SELECTOR)) {
        stop();
        return;
      }

      const payload = formatDescription(describeElement(el), pathname);

      /* `writeText` pode ser negado (permissão ou documento sem foco) · o
         textarea + execCommand ainda funciona e é o que salva o fluxo. */
      void (async () => {
        try {
          await navigator.clipboard.writeText(payload);
        } catch {
          const area = document.createElement('textarea');
          area.value = payload;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          area.remove();
        }
      })();

      onCopy(payload);
      /* Uma seleção por ativação · manter ligado depois de copiar faz o próximo
         clique de trabalho virar outra cópia sem querer. */
      stop();
    },
    [pathname, stop, onCopy],
  );

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        stop();
      }
    };

    document.addEventListener('mousemove', handleMove, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleKey, true);
    const previousCursor = document.body.style.cursor;
    document.body.style.cursor = 'crosshair';

    return () => {
      document.removeEventListener('mousemove', handleMove, true);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('keydown', handleKey, true);
      document.body.style.cursor = previousCursor;
    };
  }, [handleMove, handleClick, stop]);

  const source = hovered?.description.source;

  return (
    <>
      {hovered && (
        <>
          <div
            className={styles.highlight}
            style={{
              top: hovered.rect.top,
              left: hovered.rect.left,
              width: hovered.rect.width,
              height: hovered.rect.height,
            }}
          />
          <div
            className={styles.label}
            style={{
              /* Abaixo do elemento, a menos que não caiba · aí sobe. */
              top:
                hovered.rect.bottom + 68 > window.innerHeight
                  ? Math.max(8, hovered.rect.top - 60)
                  : hovered.rect.bottom + 8,
              left: Math.min(Math.max(8, hovered.rect.left), window.innerWidth - 470),
            }}
          >
            <span className={styles.labelName}>
              {hovered.description.chain.slice(0, 2).join(' ← ') || hovered.description.tag}
            </span>
            {source && (
              <>
                <br />
                <span className={styles.labelSource}>
                  {source.file}:{source.line}
                </span>
              </>
            )}
          </div>
        </>
      )}

      <div className={styles.hint}>
        Clique num elemento para copiar componente e localização
        <span className={styles.hintKey}>Esc</span>
      </div>
    </>
  );
}

/* Seletor de componente · dev-only.

   A localização vem do `_debugStack` do fiber, que o React só popula em
   desenvolvimento · em produção o componente não renderiza nada. */
export function ComponentPicker() {
  const { active } = useComponentPicker();
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const handleCopy = useCallback((payload: string) => {
    setCopied(payload);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 4000);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  if (!import.meta.env.DEV) return null;

  return (
    <>
      {active && <PickerOverlay onCopy={handleCopy} />}
      {copied && (
        <div className={styles.toast} role="status">
          Copiado para a área de transferência
          <span className={styles.toastSource}>{copied.split('\n')[0]}</span>
        </div>
      )}
    </>
  );
}
