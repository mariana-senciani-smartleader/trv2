import { useEffect, useState, type ReactNode, type TransitionEvent } from 'react';
import { Icon, type IconName } from '@smartleader/ui';
import styles from './ConfigAccordion.module.css';

export interface ConfigAccordionProps {
  title: string;
  /* Ícone Lucide à esquerda do título · matches o iconName da seção
     em APLICACAO_SECTIONS pra consistência com o preview da direita. */
  iconName?: IconName;
  /* `defaultOpen` controla o estado inicial · não é controlado externamente
     pra evitar prop drilling sem necessidade. Cada accordion gerencia o seu. */
  defaultOpen?: boolean;
  children: ReactNode;
}

/* Accordion local · sml-ui não tem Collapsible/Accordion ainda. Phase A
   entrega um expand/collapse simples sem animação de height; refino em Phase D.
   Padrão · header clicável com chevron rotacionando, conteúdo escondido via
   `hidden` attribute (acessível, screen-reader aware). */
export function ConfigAccordion({
  title,
  iconName,
  defaultOpen = true,
  children,
}: ConfigAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  /* isFullyShown · libera overflow:visible no bodyInner DEPOIS que expand
     termina · permite focus rings (4px) e popups absolutos escaparem do
     clipping shell durante o estado idle aberto. */
  const [isFullyShown, setIsFullyShown] = useState(defaultOpen);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- desliga overflow:visible ANTES da anim de collapse · coordenado com a transição (true volta via onTransitionEnd)
    if (!open) setIsFullyShown(false);
  }, [open]);

  function handleBodyTransitionEnd(e: TransitionEvent<HTMLDivElement>) {
    if (e.propertyName !== 'grid-template-rows') return;
    if (open) setIsFullyShown(true);
  }

  return (
    <section className={styles.section}>
      <button
        type="button"
        className={styles.header}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className={styles.titleGroup}>
          {iconName && (
            <span className={styles.titleIcon} aria-hidden="true">
              <Icon name={iconName} size={20} />
            </span>
          )}
          <span className={styles.title}>{title}</span>
        </span>
        <span className={styles.chevron} data-open={open} aria-hidden="true">
          <Icon name="chevron-down" size={20} />
        </span>
      </button>
      {/* grid-template-rows 0fr ↔ 1fr · 3 níveis pra clipping correto:
         bodyWrap (grid animado) → bodyInner (overflow:hidden + min-height:0,
         sem padding/border) → body (padding/border/flex). Padding no
         clipping element vazaria o min-content do conteúdo.

         `data-fully-shown` libera overflow:visible no bodyInner DEPOIS que
         expand termina · permite focus rings + DatePicker calendar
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
