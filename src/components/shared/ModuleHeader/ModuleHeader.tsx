import { Search } from 'lucide-react';
import styles from './ModuleHeader.module.css';

interface TabItem {
  label: string;
  active?: boolean;
  badge?: number;
}

interface BadgeItem {
  label: string;
  variant?: 'gray' | 'outline';
  dot?: boolean;
}

interface ModuleHeaderProps {
  title: string;
  subtitle?: string;
  badges?: BadgeItem[];
  tabs?: TabItem[];
  onTabChange?: (label: string) => void;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export default function ModuleHeader({
  title,
  subtitle,
  badges,
  tabs,
  onTabChange,
  searchPlaceholder,
  searchValue,
  onSearchChange,
}: ModuleHeaderProps) {
  const hasSearch = onSearchChange !== undefined;
  const hasTabs = tabs && tabs.length > 0;

  return (
    <div>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{title}</h1>
            {badges?.map((badge) => (
              <span
                key={badge.label}
                className={`${styles.badge} ${badge.variant === 'outline' ? styles.outline : ''}`}
              >
                {badge.dot !== false && <span className={styles.badgeDot} />}
                {badge.label}
              </span>
            ))}
          </div>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>

      {hasTabs && (
        <div className={styles.tabsCard}>
          <div className={styles.tabsCardInner}>
            <div className={styles.tabsBar}>
              {tabs.map((tab) => (
                <button
                  key={tab.label}
                  className={`${styles.tabButton} ${tab.active ? styles.active : ''}`}
                  onClick={() => onTabChange?.(tab.label)}
                >
                  {tab.label}
                  {tab.badge !== undefined && (
                    <span className={styles.tabBadge}>{tab.badge}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {hasSearch && (
        <div className={styles.tabsCard}>
          <div className={styles.tabsCardInner}>
            <div className={styles.searchWrapper}>
              <Search className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder={searchPlaceholder ?? 'Buscar...'}
                value={searchValue ?? ''}
                onChange={(e) => onSearchChange?.(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
