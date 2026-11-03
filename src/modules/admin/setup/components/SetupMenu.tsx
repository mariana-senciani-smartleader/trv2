import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Badge, Icon } from '@smartleader/ui';
import { SETUP_MENU, groupOfSlug } from '../menu';
import styles from './SetupMenu.module.css';

interface SetupMenuProps {
  /** Slug da tela aberta (`/setup/<slug>`) · acende o item e abre o grupo dele. */
  activeSlug: string | undefined;
}

/**
 * Menu lateral fixo do Setup, como no legado. O `SideMenu` do DS só abre
 * submenu em popover de hover, então o painel sempre aberto é desta casca.
 * Grupos em acordeão, um aberto por vez, começando pelo grupo da tela atual.
 */
export function SetupMenu({ activeSlug }: SetupMenuProps) {
  const activeGroup = groupOfSlug(activeSlug);
  /* `undefined` = segue o grupo da tela atual · depois do primeiro clique num
     grupo vale a escolha do admin (`null` = todos fechados). */
  const [openOverride, setOpenOverride] = useState<string | null | undefined>(undefined);
  const openGroup = openOverride === undefined ? activeGroup : openOverride;
  const activeRef = useRef<HTMLAnchorElement>(null);

  /* A lista é mais alta que a tela · ao abrir uma tela, o painel rola até o
     item dela (só o necessário pra aparecer). */
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeSlug]);

  return (
    <nav className={styles.menu} aria-label="Módulo Setup">
      <p className={styles.heading}>Módulo Setup</p>
      {SETUP_MENU.map((group) => {
        const open = openGroup === group.id;
        const listId = `setup-menu-${group.id}`;
        return (
          <div key={group.id}>
            <button
              type="button"
              className={styles.groupButton}
              aria-expanded={open}
              aria-controls={listId}
              onClick={() => setOpenOverride(open ? null : group.id)}
            >
              <span>{group.label}</span>
              <span className={styles.chevron} aria-hidden="true">
                <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} />
              </span>
            </button>
            {open && (
              <ul id={listId} className={styles.items}>
                {group.items.map((item) => (
                  <li key={item.slug}>
                    <Link
                      ref={item.slug === activeSlug ? activeRef : undefined}
                      to={`/setup/${item.slug}`}
                      className={styles.item}
                      aria-current={item.slug === activeSlug ? 'page' : undefined}
                    >
                      <span className={styles.itemLabel}>{item.label}</span>
                      {item.isNew && (
                        <Badge type="badge-color" color="error" size="sm">
                          Novo
                        </Badge>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
