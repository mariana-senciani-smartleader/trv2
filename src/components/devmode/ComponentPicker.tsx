import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Icon } from '@smartleader/ui';

import { useComponentPicker } from '../../hooks/useComponentPicker';
import { useDevMode } from '../../hooks/useDevMode';
import { usePointerInMenuColumn } from './usePointerInMenuColumn';
import { useLingerAfterClose } from './useLingerAfterClose';
import {
  PICKER_TOGGLE_LABEL_OFF,
  PICKER_TOGGLE_LABEL_ON,
  PICKER_TOGGLE_SELECTOR,
  describeElement,
  formatDescription,
  primeSourceMap,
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
    const description = describeElement(el);
    setHovered({ rect: el.getBoundingClientRect(), description });

    /* A posição da pilha é a do módulo transformado · sem o sourcemap ela erra
       por dezenas de linhas no fim de um arquivo grande. Busca o mapa (uma vez
       por arquivo, depois é cache) e redesenha com a linha real. Até lá o
       rótulo mostra só o caminho, que é honesto. */
    const { source } = description;
    if (source && !source.mapped) {
      void primeSourceMap(source.url).then(() => {
        if (!el.isConnected) return;
        setHovered({ rect: el.getBoundingClientRect(), description: describeElement(el) });
      });
    }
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
          /* Fallback do clipboard · precisa de um campo real, focado e
             selecionado. Duas armadilhas, as duas já custaram uma tela torta:

             1. `position: fixed` SEM `top`/`left` mantém a posição estática do
                elemento · appendChild no fim do body coloca isso depois de todo
                o conteúdo, muitas vezes fora da viewport. Daí `top: 0; left: 0`.
             2. `select()` foca o campo, e focar rola o container mais próximo
                pra revelá-lo. Era o que empurrava o shell pra baixo e deixava a
                faixa vazia no topo. `focus({ preventScroll: true })` +
                `setSelectionRange` seleciona sem mover a página.

             O foco anterior volta no fim, senão o focus trap de uma modal
             aberta fica sem âncora. */
          const previous = document.activeElement;
          const area = document.createElement('textarea');
          area.value = payload;
          area.readOnly = true;
          area.style.cssText =
            'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;pointer-events:none;';
          document.body.appendChild(area);
          area.focus({ preventScroll: true });
          area.setSelectionRange(0, payload.length);
          document.execCommand('copy');
          area.remove();
          if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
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

    /* Interceptar só `click` não bastava.

       `mousedown`/`pointerdown` continuavam chegando na aplicação, e é neles
       que começa todo arrasto: dnd-kit, resize de painel, slider. Uma seleção
       em cima de uma alça de arrasto abria o gesto e o `click` engolido nunca
       o fechava · a tela ficava com um arrasto pela metade, que é a "tela
       redimensionada sozinha". Engolir a descida do ponteiro fecha a classe
       inteira: no modo de seleção, ponteiro só seleciona.

       O gatilho é a exceção · ele precisa receber o próprio clique pra
       desligar o modo. */
    const swallow = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest(PICKER_TOGGLE_SELECTOR)) return;
      event.preventDefault();
      event.stopPropagation();
    };

    const swallowed = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'dblclick'];

    document.addEventListener('mousemove', handleMove, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleKey, true);
    swallowed.forEach((type) => document.addEventListener(type, swallow, true));
    const previousCursor = document.body.style.cursor;
    document.body.style.cursor = 'crosshair';

    return () => {
      document.removeEventListener('mousemove', handleMove, true);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('keydown', handleKey, true);
      swallowed.forEach((type) => document.removeEventListener(type, swallow, true));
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
                  {source.mapped ? `${source.file}:${source.line}` : source.file}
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
  const { active, toggle } = useComponentPicker();
  const { barOpen } = useDevMode();

  const pointerInMenu = usePointerInMenuColumn();

  /* A aba fica recolhida fora da coluna do menu, com duas exceções.

     **Barra de dev aberta.** A barra aberta é a declaração de que há uma sessão
     de desenvolvimento em curso · nela as ferramentas ficam à vista, e recolher
     só uma das duas deixaria o par desemparelhado. Fechada a barra, tudo se
     recolhe junto, que é o estado de quem está olhando o produto e não a
     ferramenta.

     **Modo de seleção ligado.** Ali a aba é o X de saída e o indicador de que a
     seleção está ativa · esconder isso faria o modo parecer desligado. */
  /* Mesma carência da aba vizinha ao fechar a barra · as duas encolhem juntas,
     500ms depois, em vez de uma sumir enquanto a outra ainda se apresenta. */
  const lingering = useLingerAfterClose(barOpen);
  const tucked = !pointerInMenu && !active && !barOpen && !lingering;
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
      {/* Gatilho · aba colada na borda esquerda, logo acima da aba da barra de
          dev. Fica aqui, e não no TopMenu, porque o header fica atrás do
          backdrop de qualquer modal · e é com modal aberta que mais se quer
          apontar um componente. Empilhamento no topo de tudo, pelo CSS. */}
      <button
        type="button"
        data-picker-toggle=""
        className={[
          styles.toggleTab,
          active ? styles.toggleTabActive : '',
          tucked ? styles.toggleTabTucked : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={toggle}
        aria-pressed={active}
        aria-label={active ? PICKER_TOGGLE_LABEL_ON : PICKER_TOGGLE_LABEL_OFF}
      >
        <Icon name={active ? 'x-close' : 'cursor-click-01'} size={14} />
      </button>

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
