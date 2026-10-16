import { useState } from 'react';
import { Badge, Icon } from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import { SETUP_NAV_GROUPS } from '../nav';
import styles from './SetupNav.module.css';

/**
 * Menu do módulo Setup · o Setup não tem item no rail, então o SideMenu do shell
 * não renderiza submenu pra ele e esta coluna faz o papel.
 *
 * O item ativo vem de `activeSubNavId` (derivado da URL, read-only) e o clique
 * navega via `navigateToSub` · nada de rota em estado local (invariante 16).
 * O único estado daqui é o aberto/fechado do grupo, que é visual.
 */
export default function SetupNav() {
  const { activeSubNavId, navigateToSub } = useNavigation();
  const [collapsedGroupIds, setCollapsedGroupIds] = useState<string[]>([]);

  function toggleGroup(groupId: string) {
    setCollapsedGroupIds((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId],
    );
  }

  return (
    <nav className={styles.root} aria-label="Configurações do Setup">
      <p className={styles.eyebrow}>Módulo Setup</p>

      {SETUP_NAV_GROUPS.map((group) => {
        const collapsed = collapsedGroupIds.includes(group.id);
        return (
          <div key={group.id} className={styles.group}>
            <button
              type="button"
              className={styles.groupHeader}
              aria-expanded={!collapsed}
              onClick={() => toggleGroup(group.id)}
            >
              <span className={styles.groupLabel}>{group.label}</span>
              <Icon
                name={collapsed ? 'chevron-down' : 'chevron-up'}
                variant="single"
                size={16}
                strokeWidth={2}
              />
            </button>

            {!collapsed && (
              <ul className={styles.leafList}>
                {group.children.map((leaf) => {
                  const active = activeSubNavId === leaf.id;
                  return (
                    <li key={leaf.id}>
                      <button
                        type="button"
                        className={`${styles.leaf} ${active ? styles.leafActive : ''}`}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => navigateToSub('setup', leaf.id)}
                      >
                        <span className={styles.leafLabel}>{leaf.label}</span>
                        {leaf.badge && (
                          <Badge type="badge-color" color="error" className={styles.badge}>
                            {leaf.badge}
                          </Badge>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
