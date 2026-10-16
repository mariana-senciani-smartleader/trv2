import { useState, type ReactNode } from 'react';
import { Icon } from '@smartleader/ui';
import styles from './SectionCard.module.css';

export interface SectionCardProps {
  title: string;
  /** Âncora pro scroll suave vindo do informe de completude. */
  id?: string;
  /** "conta" ou "opcional" · diz se o bloco entra no cálculo de completude. */
  tag?: 'counts' | 'optional';
  /** Pulso temporário no contorno · feedback de chegada ao destino. */
  pulsing?: boolean;
  /** Slot à direita do título · botão de editar, "+ Adicionar", etc. */
  actions?: ReactNode;
  /** Card recolhível · o título vira botão com chevron (padrão do legado). */
  collapsible?: boolean;
  children: ReactNode;
}

/**
 * Card de seção do perfil · superfície branca com título, slot de ações e corpo.
 *
 * Espelha a `ContentContainer` do `@smartleader/ui` mas com header próprio, que
 * o componente do pacote não oferece. Se o header virar padrão em outros
 * módulos, promover pro DS (ver `.sml-ui-pending/`).
 */
export function SectionCard({
  title,
  id,
  tag,
  pulsing = false,
  actions,
  collapsible = false,
  children,
}: SectionCardProps) {
  const [open, setOpen] = useState(true);
  const collapsed = collapsible && !open;

  return (
    <section className={`${styles.card} ${pulsing ? styles.pulsing : ''}`} id={id}>
      <header className={styles.header}>
        {collapsible ? (
          <button
            type="button"
            className={styles.collapseTrigger}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            <Icon
              name={open ? 'chevron-down' : 'chevron-right'}
              variant="single"
              size={18}
              strokeWidth={2}
              className={styles.chevron}
            />
            <h2 className={styles.title}>{title}</h2>
          </button>
        ) : (
          <h2 className={styles.title}>{title}</h2>
        )}

        <div className={styles.headerRight}>
          {tag && (
            <span className={tag === 'counts' ? styles.tagCounts : styles.tagOptional}>
              {tag === 'counts' ? 'conta' : 'opcional'}
            </span>
          )}
          {actions}
        </div>
      </header>

      {!collapsed && <div className={styles.body}>{children}</div>}
    </section>
  );
}

export default SectionCard;
