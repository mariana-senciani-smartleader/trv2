import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Badge, Icon } from '@smartleader/ui';
import { pathForSub, type SetupLeafId } from '../../../../config/navigation/routes';
import { useNavigation } from '../../../../hooks/useNavigation';
import { SETUP_MENU, SETUP_MODULE_ID, groupOfLeaf } from '../menu';
import styles from './SetupMenu.module.css';

/**
 * Menu lateral fixo do Setup, como no legado, com o visual do submenu do
 * `SideMenu` do DS. O DS não tem menu de seção (o `SideMenu` só abre submenu em
 * popover de hover, e o modern é o menu do app), então ele mora nesta casca ·
 * proposta em `.sml-ui-pending/2026-11-03-section-menu.md`. Grupos em acordeão,
 * um aberto por vez, começando pelo grupo da tela atual.
 */
export function SetupMenu() {
  const { activeSubNavId, navigateToSub } = useNavigation();
  const activeGroup = groupOfLeaf(activeSubNavId);
  /* `undefined` = segue o grupo da tela atual · depois do primeiro clique num
     grupo vale a escolha do admin (`null` = todos fechados). */
  const [openOverride, setOpenOverride] = useState<string | null | undefined>(undefined);
  const openGroup = openOverride === undefined ? activeGroup : openOverride;
  const activeRef = useRef<HTMLAnchorElement>(null);

  /* A lista é mais alta que a tela · ao abrir uma tela, o painel rola até o
     item dela (só o necessário pra aparecer). */
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeSubNavId]);

  /* O href vem do registry (abrir em nova aba funciona); o clique comum
     navega pelo `useNavigation`, como o resto do app. */
  const openLeaf = (event: MouseEvent<HTMLAnchorElement>, leafId: SetupLeafId) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateToSub(SETUP_MODULE_ID, leafId);
  };

  return (
    <nav className={styles.menu} aria-label="Módulo Setup">
      <p className={styles.heading}>Módulo Setup</p>
      <ul className={styles.list}>
        {SETUP_MENU.map((group) => {
          const open = openGroup === group.id;
          const listId = `${group.id}-items`;
          return (
            <li key={group.id}>
              <button
                type="button"
                className={styles.groupButton}
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpenOverride(open ? null : group.id)}
              >
                <span className={styles.label}>{group.label}</span>
                <span className={styles.chevron} aria-hidden="true">
                  <Icon name="chevron-down" size={20} />
                </span>
              </button>
              {open && (
                <ul id={listId} className={styles.items}>
                  {group.items.map((item) => {
                    const active = item.id === activeSubNavId;
                    return (
                      <li key={item.id}>
                        <a
                          ref={active ? activeRef : undefined}
                          href={pathForSub(SETUP_MODULE_ID, item.id)}
                          className={styles.item}
                          aria-current={active ? 'page' : undefined}
                          title={item.label}
                          onClick={(event) => openLeaf(event, item.id)}
                        >
                          <span className={styles.label}>{item.label}</span>
                          {item.isNew && (
                            <span className={styles.badge}>
                              <Badge type="pill-color" color="brand" size="sm">
                                Novo
                              </Badge>
                            </span>
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
