import { useState, useRef, useEffect, useCallback } from 'react';
import { LifeBuoy } from 'lucide-react';
import styles from './SideMenuModern.module.css';
import type { NavItemData, SubMenuItem } from '../../config/navigation/types';
import { ChevronIcon } from '../../config/icons/sideMenuIcons';
import { useNavigationItems } from '../../hooks/useNavigationItems';
import { useNavigation } from '../../hooks/useNavigation';

function SubMenuSection({
  items,
  expandedIds,
  onToggleGroup,
}: {
  items: SubMenuItem[];
  expandedIds: Set<string>;
  onToggleGroup: (id: string) => void;
}) {
  return (
    <>
      {items.map((entry) => {
        const hasChildren = entry.children && entry.children.length > 0;
        const isOpen = expandedIds.has(entry.id);

        return (
          <div key={entry.id}>
            <button
              className={styles.subMenuItem}
              onClick={() => hasChildren && onToggleGroup(entry.id)}
            >
              {entry.label}
              {entry.badge && (
                <span className={`${styles.badge} ${styles.badgeNew}`}>{entry.badge}</span>
              )}
              {hasChildren && (
                <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}>
                  <ChevronIcon />
                </span>
              )}
            </button>
            {hasChildren && (
              <div className={`${styles.subMenuWrapper} ${isOpen ? styles.subMenuWrapperOpen : ''}`}>
                <div className={styles.subMenuInner}>
                  {entry.children!.map((child) => (
                    <button
                      key={child.id}
                      className={`${styles.subMenuItem} ${styles.subMenuItemChild}`}
                    >
                      {child.label}
                      {child.badge && (
                        <span className={`${styles.badge} ${styles.badgeNew}`}>{child.badge}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

function AccordionNavItem({
  item,
  active,
  expanded,
  expandedIds,
  onToggle,
  onSelect,
  onToggleGroup,
}: {
  item: NavItemData;
  active: boolean;
  expanded: boolean;
  expandedIds: Set<string>;
  onToggle: () => void;
  onSelect: () => void;
  onToggleGroup: (id: string) => void;
}) {
  const hasSubMenu = item.subMenu && item.subMenu.length > 0;

  const className = [
    styles.navItem,
    active && !hasSubMenu ? styles.navItemActive : '',
  ].filter(Boolean).join(' ');

  function handleClick() {
    if (hasSubMenu) {
      onToggle();
    } else {
      onSelect();
    }
  }

  return (
    <div className={styles.navItemWrapper}>
      <button className={className} onClick={handleClick}>
        <span className={styles.navIcon}>{item.icon}</span>
        <span className={styles.navLabel}>{item.label}</span>
        {hasSubMenu && (
          <span className={`${styles.chevron} ${expanded ? styles.chevronOpen : ''}`}>
            <ChevronIcon />
          </span>
        )}
      </button>
      {hasSubMenu && (
        <div className={`${styles.subMenuWrapper} ${expanded ? styles.subMenuWrapperOpen : ''}`}>
          <div className={styles.subMenuInner}>
            <SubMenuSection
              items={item.subMenu!}
              expandedIds={expandedIds}
              onToggleGroup={onToggleGroup}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function SupportCard() {
  return (
    <div className={styles.supportCard}>
      <div className={styles.supportContent}>
        <div className={styles.supportBadge}>
          <span className={styles.supportDot} />
          <span className={styles.supportBadgeText}>Online</span>
        </div>
        <div className={styles.supportTextGroup}>
          <p className={styles.supportTitle}>Precisa de ajuda?</p>
          <p className={styles.supportSubtitle}>Estamos prontos para te ajudar.</p>
        </div>
      </div>
      <button className={styles.supportButton} type="button">
        <span className={styles.supportButtonIcon}>
          <LifeBuoy size={20} strokeWidth={1.67} />
        </span>
        <span className={styles.supportButtonText}>Suporte</span>
      </button>
    </div>
  );
}

export default function SideMenuModern() {
  const { mainNavItems, footerNavItems } = useNavigationItems();
  const { activeModuleId: activeId, navigateTo: setActiveId } = useNavigation();
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [hasOverflow, setHasOverflow] = useState(false);
  const navSectionRef = useRef<HTMLDivElement>(null);

  const checkOverflow = useCallback(() => {
    const el = navSectionRef.current;
    if (!el) return;
    setHasOverflow(el.scrollHeight > el.clientHeight);
  }, []);

  useEffect(() => {
    const el = navSectionRef.current;
    if (!el) return;

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(el);
    checkOverflow();

    return () => observer.disconnect();
  }, [checkOverflow]);

  function toggleMenu(id: string) {
    setExpandedMenus((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleGroup(id: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.navSection} ref={navSectionRef} onScroll={checkOverflow}>
        <div className={styles.navGroup}>
          {mainNavItems.map((item) => (
            <AccordionNavItem
              key={item.id}
              item={item}
              active={activeId === item.id}
              expanded={expandedMenus.has(item.id)}
              expandedIds={expandedGroups}
              onToggle={() => toggleMenu(item.id)}
              onSelect={() => setActiveId(item.id)}
              onToggleGroup={toggleGroup}
            />
          ))}
        </div>
      </div>
      <div className={`${styles.navFooter} ${hasOverflow ? styles.navFooterShadow : ''}`}>
        {footerNavItems.length > 0 && (
          <div className={styles.navItemWrapper}>
            <button
              className={`${styles.navItem} ${activeId === footerNavItems[0].id ? styles.navItemActive : ''}`}
              type="button"
              onClick={() => setActiveId(footerNavItems[0].id)}
            >
              <span className={`${styles.navIcon} ${styles.smartappsIcon}`}>{footerNavItems[0].icon}</span>
              <span className={styles.navLabel}>{footerNavItems[0].label}</span>
            </button>
          </div>
        )}
        <SupportCard />
      </div>
    </aside>
  );
}
