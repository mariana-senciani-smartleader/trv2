import { useState, useRef, useEffect, useCallback } from 'react';
import styles from './SideMenu.module.css';
import type { NavItemData } from '../../config/navigation/types';
import { MaisIcon, ChevronIcon } from '../../config/icons/sideMenuIcons';
import { MIN_GAP_BEFORE_FOOTER } from '../../config/navigation/types';
import { useNavigationItems } from '../../hooks/useNavigationItems';
import { useNavigation } from '../../hooks/useNavigation';

function SubMenuPopover({
  item,
  anchorRect,
  closing,
  onMouseEnter,
  onMouseLeave,
  onAnimationEnd,
}: {
  item: NavItemData;
  anchorRect: DOMRect;
  closing: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onAnimationEnd: () => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const popoverRef = useRef<HTMLDivElement>(null);
  const [topPos, setTopPos] = useState<number | null>(null);

  const anchorCenter = anchorRect.top + anchorRect.height / 2;

  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;
    const popoverHeight = el.offsetHeight;
    let top = anchorCenter - popoverHeight / 2;
    // Clamp so it doesn't overflow viewport
    const margin = 8;
    top = Math.max(margin, Math.min(top, window.innerHeight - popoverHeight - margin));
    setTopPos(top);
  }, [anchorCenter, expanded]);

  function toggleGroup(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const moduleName = `Módulo ${item.label}`;

  return (
    <div
      ref={popoverRef}
      className={`${styles.subMenuPopover} ${closing ? styles.subMenuPopoverClosing : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onAnimationEnd={() => { if (closing) onAnimationEnd(); }}
      style={{
        left: 'calc(var(--sl-sidebar-width) + 5px)',
        top: topPos ?? anchorCenter,
        visibility: topPos !== null ? 'visible' : 'hidden',
      }}
    >
      <div className={styles.subMenuHeader}>
        <span className={styles.subMenuHeaderLabel}>{moduleName}</span>
      </div>
      <div className={styles.subMenuList}>
        {item.subMenu!.map((entry) => {
          const hasChildren = entry.children && entry.children.length > 0;
          const isOpen = expanded[entry.id];

          return (
            <div key={entry.id}>
              <button
                className={`${styles.subMenuItem} ${hasChildren && isOpen ? styles.subMenuItemExpanded : ''}`}
                onClick={() => hasChildren ? toggleGroup(entry.id) : undefined}
              >
                {entry.label}
                {entry.badge && (
                  <span className={styles.subMenuBadge}>{entry.badge}</span>
                )}
                {hasChildren && (
                  <span className={`${styles.subMenuChevron} ${isOpen ? styles.subMenuChevronOpen : ''}`}>
                    <ChevronIcon />
                  </span>
                )}
              </button>
              {hasChildren && isOpen && entry.children!.map((child) => (
                <button
                  key={child.id}
                  className={`${styles.subMenuItem} ${styles.subMenuItemChild}`}
                >
                  {child.label}
                  {child.badge && (
                    <span className={styles.subMenuBadge}>{child.badge}</span>
                  )}
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NavButton({
  item,
  active,
  onClick,
  onHoverStart,
  onHoverEnd,
  buttonRef,
}: {
  item: NavItemData;
  active: boolean;
  onClick: () => void;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
}) {
  const className = [styles.navItem, active ? styles.navItemActive : '']
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={buttonRef}
      className={className}
      onClick={onClick}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      <span className={styles.navIcon}>{item.icon}</span>
      <span className={styles.navLabel}>{item.label}</span>
    </button>
  );
}

function OverflowPopover({
  items,
  activeId,
  onSelect,
  anchorRect,
  closing,
  onMouseEnter,
  onMouseLeave,
  onAnimationEnd,
}: {
  items: NavItemData[];
  activeId: string;
  onSelect: (id: string) => void;
  anchorRect: DOMRect;
  closing: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onAnimationEnd: () => void;
}) {
  return (
    <div
      className={`${styles.overflowPopover} ${closing ? styles.overflowPopoverClosing : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onAnimationEnd={() => { if (closing) onAnimationEnd(); }}
      style={{
        left: 'calc(var(--sl-sidebar-width) + 5px)',
        bottom: window.innerHeight - anchorRect.bottom,
      }}
    >
      {items.map((item) => (
        <button
          key={item.id}
          className={`${styles.overflowItem} ${activeId === item.id ? styles.overflowItemActive : ''}`}
          onClick={() => onSelect(item.id)}
        >
          <span className={styles.overflowItemIcon}>{item.icon}</span>
          <span className={styles.overflowItemLabel}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function SideMenuClassic() {
  const { mainNavItems, footerNavItems } = useNavigationItems();
  const { activeModuleId: activeId, navigateTo: setActiveId } = useNavigation();
  const [visibleCount, setVisibleCount] = useState(mainNavItems.length);
  const [showMore, setShowMore] = useState(false);
  const [closingMore, setClosingMore] = useState(false);
  const [moreRect, setMoreRect] = useState<DOMRect | null>(null);
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [hoveredNavRect, setHoveredNavRect] = useState<DOMRect | null>(null);
  const [closingSubMenu, setClosingSubMenu] = useState(false);

  const sidebarRef = useRef<HTMLElement>(null);
  const navMainRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const hideTimeoutRef = useRef<number>(0);
  const subMenuTimeoutRef = useRef<number>(0);
  const navButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const calculate = useCallback(() => {
    const sidebar = sidebarRef.current;
    const navMain = navMainRef.current;
    const footer = footerRef.current;
    if (!sidebar || !navMain || !footer) return;

    const sidebarStyle = getComputedStyle(sidebar);
    const sidebarHeight = sidebar.clientHeight;
    const paddingTop = parseFloat(sidebarStyle.paddingTop);
    const paddingBottom = parseFloat(sidebarStyle.paddingBottom);
    const sidebarGap = parseFloat(sidebarStyle.gap) || 0;
    const footerHeight = footer.offsetHeight;

    const availableHeight =
      sidebarHeight - paddingTop - paddingBottom - sidebarGap - footerHeight - MIN_GAP_BEFORE_FOOTER;

    const firstItem = navMain.querySelector('button');
    if (!firstItem) return;

    const itemHeight = firstItem.offsetHeight;
    const navStyle = getComputedStyle(navMain);
    const itemGap = parseFloat(navStyle.gap) || 0;

    // Calculate how many items fit
    let count = 0;
    let height = 0;

    for (let i = 0; i < mainNavItems.length; i++) {
      const needed = i === 0 ? itemHeight : itemHeight + itemGap;
      if (height + needed <= availableHeight) {
        height += needed;
        count++;
      } else {
        break;
      }
    }

    // If not all fit, reserve space for the "Mais" button
    if (count < mainNavItems.length) {
      const maisSpace = itemHeight + itemGap;
      while (count > 1 && height + maisSpace > availableHeight) {
        count--;
        height -= itemHeight + (count > 0 ? itemGap : 0);
      }
    }

    setVisibleCount(Math.max(1, count));
  }, [mainNavItems.length]);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    const observer = new ResizeObserver(calculate);
    observer.observe(sidebar);
    /* Initial calculation · sincroniza state com o tamanho real do DOM no
       mount. Atualizações subsequentes vêm via ResizeObserver callback ·
       padrão "sync external state" que justifica o eslint-disable. */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    calculate();

    return () => observer.disconnect();
  }, [calculate]);

  const visibleItems = mainNavItems.slice(0, visibleCount);
  const overflowItems = mainNavItems.slice(visibleCount);
  const hasOverflow = overflowItems.length > 0;

  function startClosingMore() {
    setClosingMore(true);
  }

  function finishClosingMore() {
    setShowMore(false);
    setClosingMore(false);
  }

  function handleMoreEnter() {
    clearTimeout(hideTimeoutRef.current);
    setClosingMore(false);
    if (moreButtonRef.current) {
      setMoreRect(moreButtonRef.current.getBoundingClientRect());
    }
    setShowMore(true);
  }

  function handleMoreLeave() {
    hideTimeoutRef.current = window.setTimeout(startClosingMore, 150);
  }

  function handlePopoverEnter() {
    clearTimeout(hideTimeoutRef.current);
    setClosingMore(false);
  }

  function handlePopoverLeave() {
    hideTimeoutRef.current = window.setTimeout(startClosingMore, 150);
  }

  function startClosingSubMenu() {
    setClosingSubMenu(true);
  }

  function finishClosingSubMenu() {
    setHoveredNavId(null);
    setClosingSubMenu(false);
  }

  function handleNavHoverStart(item: NavItemData) {
    if (!item.subMenu) return;
    clearTimeout(subMenuTimeoutRef.current);
    setClosingSubMenu(false);
    const btn = navButtonRefs.current[item.id];
    if (btn) setHoveredNavRect(btn.getBoundingClientRect());
    setHoveredNavId(item.id);
  }

  function handleNavHoverEnd() {
    subMenuTimeoutRef.current = window.setTimeout(startClosingSubMenu, 150);
  }

  function handleSubMenuEnter() {
    clearTimeout(subMenuTimeoutRef.current);
    setClosingSubMenu(false);
  }

  function handleSubMenuLeave() {
    subMenuTimeoutRef.current = window.setTimeout(startClosingSubMenu, 150);
  }

  const hoveredItem = hoveredNavId ? mainNavItems.find((i) => i.id === hoveredNavId) : null;

  return (
    <aside className={styles.sidebar} ref={sidebarRef}>
      <nav className={styles.navMain} ref={navMainRef}>
        {visibleItems.map((item) => (
          <NavButton
            key={item.id}
            item={item}
            active={activeId === item.id}
            onClick={() => setActiveId(item.id)}
            onHoverStart={() => handleNavHoverStart(item)}
            onHoverEnd={handleNavHoverEnd}
            buttonRef={(el) => { navButtonRefs.current[item.id] = el; }}
          />
        ))}
        {hasOverflow && (
          <div className={styles.moreWrapper}>
            <button
              ref={moreButtonRef}
              className={`${styles.navItem} ${overflowItems.some((i) => i.id === activeId) ? styles.navItemActive : ''}`}
              onMouseEnter={handleMoreEnter}
              onMouseLeave={handleMoreLeave}
            >
              <span className={styles.navIcon}><MaisIcon /></span>
              <span className={styles.navLabel}>Mais</span>
            </button>
            {showMore && moreRect && (
              <OverflowPopover
                items={overflowItems}
                activeId={activeId}
                onSelect={setActiveId}
                anchorRect={moreRect}
                closing={closingMore}
                onMouseEnter={handlePopoverEnter}
                onMouseLeave={handlePopoverLeave}
                onAnimationEnd={finishClosingMore}
              />
            )}
          </div>
        )}
      </nav>
      {footerNavItems.length > 0 && (
        <div className={styles.navFooter} ref={footerRef}>
          {footerNavItems.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={activeId === item.id}
              onClick={() => setActiveId(item.id)}
            />
          ))}
        </div>
      )}
      {hoveredItem?.subMenu && hoveredNavRect && (
        <SubMenuPopover
          item={hoveredItem}
          anchorRect={hoveredNavRect}
          closing={closingSubMenu}
          onMouseEnter={handleSubMenuEnter}
          onMouseLeave={handleSubMenuLeave}
          onAnimationEnd={finishClosingSubMenu}
        />
      )}
    </aside>
  );
}
