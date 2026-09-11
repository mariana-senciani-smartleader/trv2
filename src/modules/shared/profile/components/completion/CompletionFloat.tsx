import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '@smartleader/ui';
import type {
  CompletionItem,
  CompletionSnapshot,
  FloatLayoutId,
} from '../../data/profileCompletion';
import ProgressRing from './ProgressRing';
import GripDots from './GripDots';
import ShrinkDiagonal from './ShrinkDiagonal';
import ExpandDiagonal from './ExpandDiagonal';
import styles from './CompletionFloat.module.css';

export interface CompletionFloatProps {
  completion: CompletionSnapshot;
  layout: FloatLayoutId;
  /** Saindo de cena · o nó fica montado até a animação terminar. */
  leaving?: boolean;
  onGoToItem: (item: CompletionItem) => void;
}

/** Onde o float pode encostar · ele nunca fica solto no meio da tela. */
type DockId = 'bottom' | 'right' | 'left';

/** Margem até a borda nos docks laterais. */
const MARGIN = 24;
/** Margem no dock inferior · acima da DevFloatingBar. */
const BOTTOM_MARGIN = 72;
/** Limite ao arrastar, antes de soltar. */
const EDGE = 12;
/** Movimento acima disso conta como arrasto, não como clique. */
const DRAG_THRESHOLD = 4;
/**
 * Vantagem dos docks naturais da variante · desempata quem solta no meio.
 * O quadradinho é peça de lateral, o toast é peça de rodapé · quem solta no
 * miolo da tela cai no que combina com a forma, não no que estiver 10px mais
 * perto.
 */
const PREFERRED_BIAS = 0.66;

const STASH_MS = 280;
/** Folga sobre a animação mais longa da casca (raio: 0.16s + 0.16s de atraso). */
const SETTLE_MS = 380;

interface Point {
  x: number;
  y: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

/** Canto de tela onde o float encosta, dado o tamanho atual dele. */
function dockPoint(dock: DockId, w: number, h: number): Point {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (dock === 'bottom') return { x: (vw - w) / 2, y: vh - h - BOTTOM_MARGIN };
  if (dock === 'right') return { x: vw - w - MARGIN, y: (vh - h) / 2 };
  return { x: MARGIN, y: (vh - h) / 2 };
}

/**
 * Dock mais próximo de onde a pessoa soltou, com viés pros docks da variante.
 *
 * A distância é **normalizada pela dimensão da borda**, não em pixels: numa
 * tela larga o rodapé fica sempre mais perto do centro que as laterais, e o
 * cálculo em pixels mandava tudo pra baixo. Normalizado, soltar no centro dá
 * empate e quem decide é o viés da variante · que é a intenção.
 */
function nearestDock(cx: number, cy: number, preferred: readonly DockId[]): DockId {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const distance: Record<DockId, number> = {
    bottom: (vh - cy) / vh,
    right: (vw - cx) / vw,
    left: cx / vw,
  };

  let best: DockId = preferred[0];
  let bestScore = Infinity;

  (Object.keys(distance) as DockId[]).forEach((id) => {
    const score = distance[id] * (preferred.includes(id) ? PREFERRED_BIAS : 1);
    if (score < bestScore) {
      bestScore = score;
      best = id;
    }
  });

  return best;
}

/**
 * Float do informe de completude · a forma que o card assume ao rolar a
 * página. Duas variantes, escolhidas pelo controle do protótipo:
 *
 * - `side` · quadradinho, padrão no canto direito
 * - `toast` · pílula, padrão no inferior central, que cresce **pra cima**
 *
 * **Nunca fica solto no meio da tela.** Ao soltar o arrasto ele se encaixa no
 * dock mais próximo entre inferior-central, lateral-direita e lateral-esquerda,
 * com uma animação elástica. Quem solta bem no meio cai no dock padrão da
 * variante (viés de {@link PREFERRED_BIAS}): a pílula desce, o quadradinho vai
 * pra lateral.
 *
 * A posição é sempre `transform: translate()` · é o que permite animar entre
 * dois docks que, em CSS puro, seriam ancoragens diferentes (`left` vs
 * `right`) e não interpolariam.
 *
 * Nenhuma das variantes tem CTA: a lista inteira já é clicável. E todo item
 * leva à sua seção, **inclusive os concluídos** · quem já subiu a foto pode
 * querer trocar.
 */
export function CompletionFloat({
  completion,
  layout,
  leaving = false,
  onGoToItem,
}: CompletionFloatProps) {
  const isToast = layout === 'pill';
  /* Docks naturais da variante · o primeiro é o padrão de entrada. */
  const preferredDocks: readonly DockId[] = isToast ? ['bottom'] : ['right', 'left'];

  const [dock, setDock] = useState<DockId>(preferredDocks[0]);
  const [pos, setPos] = useState<Point | null>(null);
  const [dragging, setDragging] = useState(false);
  const [stashed, setStashed] = useState(false);
  const [stashing, setStashing] = useState(false);
  /* O toast desce **fechado**: em pílula ele não tapa nada e a lista abre no
     gesto de quem quer ver. Guardar nele significa voltar pra pílula, não
     virar bolinha. */
  const [expanded, setExpanded] = useState(false);
  /* Só anima a posição quando o dock muda · mudança de tamanho reposiciona na
     hora, senão a borda de baixo escorrega enquanto o corpo cresce. */
  const [animate, setAnimate] = useState(false);

  const nodeRef = useRef<HTMLDivElement>(null);
  const grabRef = useRef<Point | null>(null);
  /* Espelho de `pos` pra ler a posição atual dentro do handler de soltar sem
     depender de re-render · ver `handlePointerUp`. */
  const posRef = useRef<Point | null>(null);
  /* Marca se houve arrasto de verdade · a bolinha é botão e alça ao mesmo
     tempo, então sem isso soltar o arrasto disparava o clique e reabria. */
  const movedRef = useRef(false);
  const stashTimer = useRef<number | undefined>(undefined);

  /* Recalcula a posição a partir do tamanho atual da casca.
     O dock inferior tira o `y` da borda de baixo, então quem chama isto
     depois de a caixa crescer faz o toast crescer pra cima. */
  const reposition = useCallback(() => {
    const el = nodeRef.current;
    if (!el || grabRef.current) return;

    const { width, height } = el.getBoundingClientRect();
    const next = dockPoint(dock, width, height);

    /* Se já está no destino, não mexe · sobrescrever aqui apagaria a
       animação de encaixe que o `pointerup` acabou de disparar. */
    const current = posRef.current;
    if (current && Math.abs(current.x - next.x) < 0.5 && Math.abs(current.y - next.y) < 0.5) {
      return;
    }

    setAnimate(false);
    posRef.current = next;
    setPos(next);
  }, [dock]);

  /* Mantém o float encostado no dock atual enquanto o tamanho muda.
   *
   * É `useLayoutEffect` porque é medição: a posição já sai certa no primeiro
   * paint, sem piscar no canto superior esquerdo.
   */
  useLayoutEffect(() => {
    const el = nodeRef.current;
    if (!el) return;

    reposition();

    const observer = new ResizeObserver(reposition);
    observer.observe(el);
    window.addEventListener('resize', reposition);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', reposition);
    };
  }, [reposition, expanded, stashed]);

  /* Remedição depois que a gaveta termina de animar.
   *
   * A medição do layout effect roda no commit da troca de estado, e nesse
   * frame o `from { max-height: 0 }` do `drawerUp` (ou a transição de padding
   * ao fechar) ainda vale · a caixa medida não é a caixa final, e o toast
   * abria pra baixo, saindo da tela. O `ResizeObserver` cobre isso quadro a
   * quadro onde ele roda; este timer garante a posição final onde não roda. */
  useEffect(() => {
    const id = window.setTimeout(reposition, SETTLE_MS);
    return () => window.clearTimeout(id);
  }, [reposition, expanded, stashed]);

  useEffect(
    () => () => {
      window.clearTimeout(stashTimer.current);
    },
    [],
  );

  /* A captura vai no **próprio elemento que escuta**. Capturar no container e
     escutar no filho faz o `pointermove` ir pro container e nunca chegar aos
     handlers. */
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const el = nodeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    grabRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    movedRef.current = false;
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ponteiro sintético · segue sem captura */
    }
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const grab = grabRef.current;
    const el = nodeRef.current;
    if (!grab || !el) return;

    const next = {
      x: clamp(e.clientX - grab.x, EDGE, window.innerWidth - el.offsetWidth - EDGE),
      y: clamp(e.clientY - grab.y, EDGE, window.innerHeight - el.offsetHeight - EDGE),
    };
    const previous = posRef.current;
    if (previous && Math.hypot(next.x - previous.x, next.y - previous.y) > DRAG_THRESHOLD) {
      movedRef.current = true;
    }
    posRef.current = next;
    setPos(next);
  }, []);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!grabRef.current) return;
      grabRef.current = null;

      /* Usa `posRef`, não o retângulo do DOM: quando os eventos chegam no
         mesmo tick (toque rápido, teste sintético) o React ainda não pintou o
         move, e o rect devolveria a posição anterior · o encaixe não sairia
         do lugar. E o destino é aplicado aqui mesmo, sem depender do efeito:
         se o dock calculado for o mesmo de antes, a dependência não muda e o
         efeito não rodaria. */
      const el = nodeRef.current;
      const current = posRef.current;
      if (el && current) {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const next = nearestDock(current.x + w / 2, current.y + h / 2, preferredDocks);
        const target = dockPoint(next, w, h);
        posRef.current = target;
        setAnimate(true);
        setDock(next);
        setPos(target);
      }
      setDragging(false);

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        /* idem */
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `preferredDocks` é literal derivado de `isToast`
    [isToast],
  );

  const dragProps = {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerUp,
  };

  const handleStash = useCallback(() => {
    /* No toast, guardar é recolher pra pílula · a bolinha só existe no
       quadradinho, que não tem uma forma curta pra onde voltar. */
    if (isToast) {
      setExpanded(false);
      return;
    }

    setStashing(true);
    window.clearTimeout(stashTimer.current);
    stashTimer.current = window.setTimeout(() => {
      setStashed(true);
      setStashing(false);
    }, STASH_MS);
  }, [isToast]);

  const anchorClass = [styles.anchor, !dragging && animate ? styles.snapping : styles.instant]
    .filter(Boolean)
    .join(' ');
  /* Classe de saída na casca, não na âncora · a âncora carrega o translate do
     dock, e animar transform nela apagaria a posição. */
  const leavingClass = leaving ? styles.leaving : '';
  const anchorStyle: React.CSSProperties = pos
    ? { transform: `translate(${pos.x}px, ${pos.y}px)` }
    : { visibility: 'hidden' };

  if (stashed) {
    return (
      <div ref={nodeRef} className={anchorClass} style={anchorStyle}>
        <button
          type="button"
          className={`${styles.dot} ${leavingClass}`}
          onClick={() => {
            /* Só reabre se foi clique mesmo · arrastar não pode reabrir. */
            if (movedRef.current) {
              movedRef.current = false;
              return;
            }
            setStashed(false);
          }}
          aria-label={`Perfil ${completion.percent}% completo · abrir informe`}
          {...dragProps}
        >
          <ProgressRing percent={completion.percent} size={46} stroke={4} />
        </button>
      </div>
    );
  }

  const handle = (
    <span
      className={styles.handle}
      role="presentation"
      title="Arraste para mover"
      /* A alça vive dentro da pílula, e na forma recolhida a pílula inteira é
         o botão de reabrir. Sem parar o clique aqui, agarrar os pontinhos
         abre o informe. */
      onClick={(e) => {
        e.stopPropagation();
        /* Consome a marca aqui: o clique do arrasto morre nesta alça e nunca
           chega em `handleReopen`, que é quem normalmente limparia. Sem isso
           a marca fica presa em `true` e engole o próximo clique de verdade. */
        movedRef.current = false;
      }}
      {...dragProps}
    >
      <GripDots size={14} />
    </span>
  );

  const handleReopen = () => {
    /* Mesmo cuidado da bolinha: um arrasto termina com `click` em cima do
       próprio elemento, então sem o limiar de movimento o gesto de arrastar
       reabria a pílula sozinho. */
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
    setExpanded(true);
  };

  const expandButton = (
    <button
      type="button"
      className={styles.stash}
      /* Vive dentro da pílula, que fechada é o botão de reabrir · sem parar
         aqui o clique conta duas vezes. */
      onClick={(e) => {
        e.stopPropagation();
        movedRef.current = false;
        setExpanded(true);
      }}
      aria-label="Abrir informe"
      title="Abrir"
    >
      <ExpandDiagonal size={14} />
    </button>
  );

  const stashButton = (
    <button
      type="button"
      className={styles.stash}
      onClick={handleStash}
      aria-label="Guardar informe"
      title="Guardar"
    >
      <ShrinkDiagonal size={14} />
    </button>
  );

  const header = (
    <div className={styles.header}>
      <ProgressRing percent={completion.percent} size={isToast ? 40 : 44} />
      <div className={styles.headerText}>
        <span className={styles.title}>Complete seu perfil</span>
        <span className={styles.counter}>
          {completion.doneCount} de {completion.total} itens
        </span>
      </div>
    </div>
  );

  const list = (
    <ol className={`${styles.list} ${isToast ? styles.listStagger : ''}`}>
      {completion.items.map((item, index) => {
        const done = completion.doneIds.has(item.id);
        const isNext = !done && item.id === completion.pending[0]?.id;

        const marker = [styles.marker, done ? styles.markerDone : '', isNext ? styles.markerNext : '']
          .filter(Boolean)
          .join(' ');

        return (
          <li key={item.id} style={{ '--i': index } as React.CSSProperties}>
            <button
              type="button"
              className={`${styles.item} ${done ? styles.itemDone : ''}`}
              onClick={() => onGoToItem(item)}
            >
              <span className={marker} aria-hidden="true">
                {done ? <Icon name="check" variant="single" size={11} strokeWidth={3} /> : index + 1}
              </span>
              <span className={styles.itemLabel}>{item.label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );

  /* Pílula · anel encaixado na tampa esquerda, controles na direita. Desce
     fechada; abre pela seta ou clicando no corpo, e a mesma seta invertida
     recolhe de volta. Largura fixa nos dois estados, então abrir não muda a
     silhueta · só a altura. */
  if (isToast) {
    return (
      <div ref={nodeRef} className={anchorClass} style={anchorStyle}>
        <div
          className={`${styles.shell} ${styles.toast} ${expanded ? styles.toastOpen : ''} ${leavingClass}`}
          onClick={expanded ? undefined : handleReopen}
          role={expanded ? undefined : 'button'}
          tabIndex={expanded ? undefined : 0}
          onKeyDown={
            expanded
              ? undefined
              : (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpanded(true);
                  }
                }
          }
        >
          {expanded && <div className={styles.toastBody}>{list}</div>}

          <div className={styles.toastRow}>
            {header}
            <span className={styles.toastControls}>
              {expanded ? stashButton : expandButton}
              {handle}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={nodeRef} className={anchorClass} style={anchorStyle}>
      <div className={`${styles.shell} ${styles.side} ${stashing ? styles.stashing : ''} ${leavingClass}`}>
        {handle}
        {stashButton}
        {header}
        {list}
      </div>
    </div>
  );
}

export default CompletionFloat;
