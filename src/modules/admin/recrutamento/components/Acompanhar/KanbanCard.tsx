import { useState } from 'react';
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import { Checkbox, Icon, Tag } from '@smartleader/ui';
import { type Candidate, compatibilityColor } from '../../data/candidates';
import { FavoriteStar } from '../common/FavoriteStar';
import styles from './KanbanCard.module.css';

export interface KanbanCardProps {
  candidate: Candidate;
  selected?: boolean;
  /** Candidato aberto no drawer · borda brand de destaque. */
  active?: boolean;
  menuActive?: boolean;
  /** Visual elevado quando renderizado no DragOverlay. */
  dragging?: boolean;
  onToggleSelect?: (id: string) => void;
  onOpenMenu?: (id: string, e: ReactMouseEvent<HTMLButtonElement>) => void;
  /** Estrela do card · favorita/desfavorita (todos os cards mostram a estrela). */
  onToggleFavorite?: (id: string) => void;
  /** Click no corpo do card (fora do checkbox/kebab) abre o drawer. */
  onOpenCandidate?: (id: string) => void;
}

/* Impede que o pointerdown em controles (checkbox/kebab) inicie o drag do card
   (os listeners do @dnd-kit ficam no wrapper · stopPropagation isola). */
const stopDrag = (e: ReactPointerEvent) => e.stopPropagation();

/* Avatar do card · foto do candidato com fallback na inicial (cor de fundo)
   quando não há url ou a imagem falha ao carregar. */
function CardAvatar({ name, url, color }: { name: string; url?: string; color?: string }) {
  const [failed, setFailed] = useState(false);
  if (url && !failed) {
    return (
      <img className={styles.avatar} src={url} alt="" aria-hidden="true" onError={() => setFailed(true)} />
    );
  }
  return (
    <span className={styles.avatar} style={{ backgroundColor: color }} aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/* Card de candidato do Kanban (Figma 177:27124). Presentacional · o wrapper
   draggable (KanbanBoard) cuida do dnd. Estrela de favoritar clicável no topo
   (todos os cards) · compatibilidade + indicação no rodapé. */
export function KanbanCard({
  candidate: c,
  selected,
  active,
  menuActive,
  dragging,
  onToggleSelect,
  onOpenMenu,
  onToggleFavorite,
  onOpenCandidate,
}: KanbanCardProps) {
  return (
    <div
      className={styles.card}
      data-selected={selected || undefined}
      data-active={active || undefined}
      data-dragging={dragging || undefined}
      onClick={() => onOpenCandidate?.(c.id)}
    >
      <div className={styles.top}>
        <div className={styles.row}>
          <span className={styles.namePill}>
            <span className={styles.cbWrap} onPointerDown={stopDrag} onClick={(e) => e.stopPropagation()}>
              <Checkbox
                size="sm"
                checked={!!selected}
                onChange={() => onToggleSelect?.(c.id)}
                aria-label={`Selecionar ${c.name}`}
              />
            </span>
            <CardAvatar name={c.name} url={c.avatarUrl} color={c.avatarColor} />
            <span className={styles.name}>{c.name}</span>
          </span>
          <button
            type="button"
            className={styles.favBtn}
            data-fav={c.favorite || undefined}
            onPointerDown={stopDrag}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(c.id);
            }}
            aria-pressed={!!c.favorite}
            aria-label={c.favorite ? `Desfavoritar ${c.name}` : `Favoritar ${c.name}`}
          >
            {c.favorite ? <FavoriteStar size={18} /> : <Icon name="star-01" size={18} />}
          </button>
        </div>
        <div className={styles.emailRow}>
          <Icon name="mail-01" size={16} />
          <span className={styles.email}>{c.email}</span>
        </div>
        <div className={styles.typeRow}>
          <Tag color={c.type === 'externo' ? 'orange' : 'purple'}>
            {c.type === 'externo' ? 'Externo' : 'Interno'}
          </Tag>
        </div>
      </div>
      <div className={styles.tools}>
        <div className={styles.toolsLeft}>
          <Tag color={compatibilityColor(c.compatibility)}>
            {`Compatibilidade: ${c.compatibility}%`}
          </Tag>
          {c.referral && <Tag color="brand">Indicação</Tag>}
        </div>
        <button
          type="button"
          className={styles.kebab}
          data-active={menuActive || undefined}
          onPointerDown={stopDrag}
          onClick={(e) => onOpenMenu?.(c.id, e)}
          aria-haspopup="menu"
          aria-expanded={menuActive}
          aria-label={`Ações para ${c.name}`}
        >
          <Icon name="dots-horizontal" size={16} />
        </button>
      </div>
    </div>
  );
}
