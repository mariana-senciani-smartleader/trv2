import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { LifeBuoy } from 'lucide-react';
import styles from './SideMenuModern.module.css';
import type { NavItemData, SubMenuItem } from '../../config/navigation/types';
import { ChevronIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from '../../config/icons/sideMenuIcons';
import { useNavigationItems } from '../../hooks/useNavigationItems';
import { useNavigation } from '../../hooks/useNavigation';
import { useSidebarVariant } from '../../hooks/useSidebarVariant';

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

/* Popover submenu shown when Modern sidebar is collapsed and user hovers
   a nav item that has a submenu. Anchored to the right of the item via
   fixed positioning + getBoundingClientRect. Portaled to document.body
   to escape any ancestor overflow clip. */
function CollapsedSubMenuPopover({
  item,
  anchorRect,
  expandedGroupIds,
  onToggleGroup,
  onMouseEnter,
  onMouseLeave,
}: {
  item: NavItemData;
  anchorRect: DOMRect;
  expandedGroupIds: Set<string>;
  onToggleGroup: (id: string) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const top = Math.max(8, anchorRect.top);
  const left = anchorRect.right + 8;

  return createPortal(
    <div
      className={styles.collapsedPopover}
      style={{ top, left }}
      role="menu"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className={styles.collapsedPopoverTitle}>{item.label}</div>
      <div className={styles.collapsedPopoverInner}>
        <SubMenuSection
          items={item.subMenu!}
          expandedIds={expandedGroupIds}
          onToggleGroup={onToggleGroup}
        />
      </div>
    </div>,
    document.body,
  );
}

function AccordionNavItem({
  item,
  active,
  expanded,
  expandedIds,
  isCollapsed,
  onToggle,
  onSelect,
  onToggleGroup,
}: {
  item: NavItemData;
  active: boolean;
  expanded: boolean;
  expandedIds: Set<string>;
  isCollapsed: boolean;
  onToggle: () => void;
  onSelect: () => void;
  onToggleGroup: (id: string) => void;
}) {
  const hasSubMenu = !!(item.subMenu && item.subMenu.length > 0);

  const [hovered, setHovered] = useState(false);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hoverTimeout = useRef<number | null>(null);

  const openPopover = useCallback(() => {
    if (hoverTimeout.current !== null) {
      window.clearTimeout(hoverTimeout.current);
      hoverTimeout.current = null;
    }
    if (buttonRef.current) {
      setAnchorRect(buttonRef.current.getBoundingClientRect());
    }
    setHovered(true);
  }, []);

  const schedulePopoverClose = useCallback(() => {
    if (hoverTimeout.current !== null) {
      window.clearTimeout(hoverTimeout.current);
    }
    hoverTimeout.current = window.setTimeout(() => {
      setHovered(false);
      hoverTimeout.current = null;
    }, 140);
  }, []);

  useEffect(() => {
    return () => {
      if (hoverTimeout.current !== null) {
        window.clearTimeout(hoverTimeout.current);
      }
    };
  }, []);

  const className = [
    styles.navItem,
    active && !hasSubMenu ? styles.navItemActive : '',
  ].filter(Boolean).join(' ');

  function handleClick() {
    if (isCollapsed) {
      /* Em collapsed: clique em item com submenu não expande accordion
         (popover cobre isso no hover). Clique em item simples navega. */
      if (!hasSubMenu) onSelect();
      return;
    }
    if (hasSubMenu) {
      onToggle();
    } else {
      onSelect();
    }
  }

  const showPopover = isCollapsed && hasSubMenu && hovered && anchorRect !== null;

  return (
    <div
      className={styles.navItemWrapper}
      onMouseEnter={isCollapsed && hasSubMenu ? openPopover : undefined}
      onMouseLeave={isCollapsed && hasSubMenu ? schedulePopoverClose : undefined}
    >
      <button
        ref={buttonRef}
        className={className}
        onClick={handleClick}
        aria-label={isCollapsed ? item.label : undefined}
        title={isCollapsed ? item.label : undefined}
      >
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
      {showPopover && (
        <CollapsedSubMenuPopover
          item={item}
          anchorRect={anchorRect}
          expandedGroupIds={expandedIds}
          onToggleGroup={onToggleGroup}
          onMouseEnter={openPopover}
          onMouseLeave={schedulePopoverClose}
        />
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
      <button className={styles.supportButton} type="button" aria-label="Abrir suporte">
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
  const { isCollapsed, toggleCollapsed } = useSidebarVariant();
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
    <aside className={styles.sidebar} data-collapsed={isCollapsed ? 'true' : 'false'}>
      {/* Toggle flutuante · fixed positioning ancorado à var --sl-sidebar-width.
         Fica na borda direita do sidebar (half-overlapping) entre o menu e o conteúdo.
         Não reserva espaço no layout do sidebar · Início volta ao topo. */}
      <button
        type="button"
        className={styles.collapseToggle}
        onClick={toggleCollapsed}
        aria-expanded={!isCollapsed}
        aria-label={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
        title={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
      >
        <span className={styles.collapseToggleIcon} aria-hidden="true">
          {isCollapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
        </span>
      </button>
      <div className={styles.navSection} ref={navSectionRef} onScroll={checkOverflow}>
        <div className={styles.navGroup}>
          {mainNavItems.map((item) => (
            <AccordionNavItem
              key={item.id}
              item={item}
              active={activeId === item.id}
              expanded={expandedMenus.has(item.id)}
              expandedIds={expandedGroups}
              isCollapsed={isCollapsed}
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
              aria-label={isCollapsed ? footerNavItems[0].label : undefined}
              title={isCollapsed ? footerNavItems[0].label : undefined}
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
