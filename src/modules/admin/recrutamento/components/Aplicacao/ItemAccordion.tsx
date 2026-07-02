import { useEffect, useState, type ReactNode, type TransitionEvent } from 'react';
import { Icon } from '@smartleader/ui';
import styles from './ItemAccordion.module.css';

export interface ItemAccordionProps {
  /** Ícone à esquerda do label · normalmente o iconName da seção (briefcase, graduation, etc). */
  icon?: ReactNode;
  /** Label do item (ex · "Experiência 1"). */
  label: ReactNode;
  /** Slot opcional · vai à direita do label, antes da trash + chevron (ex · ToggleField "Emprego atual"). */
  headerActions?: ReactNode;
  /** Callback do botão de remover (lixeira vermelha). Quando ausente, não renderiza o botão. */
  onRemove?: () => void;
  /** Label acessível pro botão de remover. Default: "Remover item". */
  removeLabel?: string;

  /* Modo controlado · quando `open` é passado, o consumidor gerencia o
     estado e responde via `onToggle`. Útil pra "só um aberto por vez"
     onde o pai precisa coordenar fechamento. */
  open?: boolean;
  onToggle?: (next: boolean) => void;

  /** Estado inicial · usado APENAS em modo uncontrolled (sem `open`). Default: `true`. */
  defaultOpen?: boolean;
  children: ReactNode;
}

/* Accordion pros items dinâmicos · header com slots (icon + label +
   headerActions + trash + chevron) e body com conteúdo (form fields).
   Suporta modo controlado (open/onToggle) e uncontrolled (defaultOpen).

   Matches Figma · screenshot do user com "Experiência 1 (collapsed) /
   Experiência 2 (expanded)". Coordenação "só um aberto" fica no pai. */
export function ItemAccordion({
  icon,
  label,
  headerActions,
  onRemove,
  removeLabel = 'Remover item',
  open: controlledOpen,
  onToggle,
  defaultOpen = true,
  children,
}: ItemAccordionProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  /* isFullyShown · true só quando expand TERMINOU · libera overflow:visible
     no .bodyInner pra focus rings e popups (DatePicker calendar) escapem
     do clipping shell. Volta pra false imediatamente quando começa o
     collapse, no mesmo render (React batches). */
  const [isFullyShown, setIsFullyShown] = useState(open);

  useEffect(() => {
    if (!open) {
      /* Closing · overflow volta a ser hidden ANTES da anim de collapse rodar. */
      // eslint-disable-next-line react-hooks/set-state-in-effect -- coordenado com a transição grid-template-rows (true volta via onTransitionEnd) · não derivável em render
      setIsFullyShown(false);
    }
    /* Opening · isFullyShown só vira true via onTransitionEnd quando o
       grid-template-rows termina · garante que overflow:hidden cobre toda
       a animação de expand. */
  }, [open]);

  function handleBodyTransitionEnd(e: TransitionEvent<HTMLDivElement>) {
    if (e.propertyName !== 'grid-template-rows') return;
    if (open) setIsFullyShown(true);
  }

  function handleToggle() {
    const next = !open;
    if (isControlled) {
      onToggle?.(next);
    } else {
      setInternalOpen(next);
    }
  }

  return (
    <section className={styles.item}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.toggle}
          onClick={handleToggle}
          aria-expanded={open}
          aria-label={typeof label === 'string' ? `${label} (expand/collapse)` : 'Expand/collapse'}
        >
          {icon && (
            <span className={styles.icon} aria-hidden="true">
              {icon}
            </span>
          )}
          <span className={styles.label}>{label}</span>
        </button>

        {headerActions && (
          <div
            className={styles.headerActions}
            /* Evita que o click nas ações (toggle "Emprego atual" etc) propague
               pro chevron/toggle e abra/feche o accordion sem querer. */
            onClick={(e) => e.stopPropagation()}
          >
            {headerActions}
          </div>
        )}

        {onRemove && (
          <button
            type="button"
            className={styles.removeBtn}
            onClick={onRemove}
            aria-label={removeLabel}
          >
            <Icon name="trash-01" size={16} />
          </button>
        )}

        <button
          type="button"
          className={styles.chevron}
          onClick={handleToggle}
          data-open={open}
          aria-hidden="true"
          tabIndex={-1}
        >
          <Icon name="chevron-down" size={20} />
        </button>
      </div>

      {/* grid-template-rows 0fr ↔ 1fr trick · 3 níveis pra fazer corretamente:
         · .bodyWrap · grid container animado (0fr↔1fr)
         · .bodyInner · clipping shell · overflow:hidden + min-height:0, SEM padding/border
         · .body · padding + border + flex (estilos visuais)
         Padding/border no clipping element fazem o grid row resolver pra
         ~padding+border em vez de 0px · conteúdo vaza. Separar resolve.

         `data-fully-shown` libera overflow:visible no bodyInner DEPOIS que
         expand termina · permite focus rings (4px) e DatePicker popup
         escaparem do clipping shell. */}
      <div
        className={styles.bodyWrap}
        data-open={open}
        aria-hidden={!open}
        onTransitionEnd={handleBodyTransitionEnd}
      >
        <div className={styles.bodyInner} data-fully-shown={isFullyShown}>
          <div className={styles.body}>{children}</div>
        </div>
      </div>
    </section>
  );
}
