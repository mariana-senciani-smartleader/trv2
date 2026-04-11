import { Search } from 'lucide-react';
import styles from './SubHeader.module.css';

interface TabItem {
  label: string;
  active?: boolean;
}

interface SubHeaderProps {
  variant: 'tabs' | 'search' | 'none';
  tabs?: TabItem[];
  searchPlaceholder?: string;
}

export default function SubHeader({ variant, tabs = [], searchPlaceholder = 'Pesquisar...' }: SubHeaderProps) {
  if (variant === 'none') {
    return null;
  }

  return (
    <div className={styles.subHeader}>
      {variant === 'tabs' && (
        <div className={styles.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.label}
              className={`${styles.tab} ${tab.active ? styles.active : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {variant === 'search' && (
        <div className={styles.searchContainer}>
          <Search className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            type="text"
            placeholder={searchPlaceholder}
          />
        </div>
      )}
    </div>
  );
}
